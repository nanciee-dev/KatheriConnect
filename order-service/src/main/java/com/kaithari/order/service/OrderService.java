package com.kaithari.order.service;

import com.kaithari.order.client.*;
import com.kaithari.order.dto.*;
import com.kaithari.order.entity.Order;
import com.kaithari.order.entity.OrderItem;
import com.kaithari.order.entity.OrderStatus;
import com.kaithari.order.exception.OrderNotFoundException;
import com.kaithari.order.exception.ProductUnavailableException;
import com.kaithari.order.repository.OrderRepository;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final ProductClient productClient;
    private final PaymentClient paymentClient;

    @Transactional
    public OrderResponse createOrder(Long buyerId, CreateOrderRequest request) {
        List<OrderItem> orderItems = new ArrayList<>();
        BigDecimal total = BigDecimal.ZERO;

        // 1. Validate each product + reduce stock via Product Service (Feign)
        for (OrderItemRequest itemReq : request.getItems()) {
            ProductDto product = fetchProduct(itemReq.getProductId());

            if (!product.isActive() || product.getStockQuantity() < itemReq.getQuantity()) {
                throw new ProductUnavailableException(
                        "Product '" + product.getName() + "' does not have enough stock");
            }

            productClient.reduceStock(product.getId(), new StockUpdateRequest(itemReq.getQuantity()));

            BigDecimal lineTotal = product.getPrice().multiply(BigDecimal.valueOf(itemReq.getQuantity()));
            total = total.add(lineTotal);

            orderItems.add(OrderItem.builder()
                    .productId(product.getId())
                    .productName(product.getName())
                    .quantity(itemReq.getQuantity())
                    .priceAtOrder(product.getPrice())
                    .build());
        }

        // 2. Persist the order
        Order order = Order.builder()
                .buyerId(buyerId)
                .totalAmount(total)
                .status(OrderStatus.CREATED)
                .shippingAddress(request.getShippingAddress())
                .build();

        orderItems.forEach(item -> item.setOrder(order));
        order.setItems(orderItems);

        Order saved = orderRepository.save(order);

        // 3. Kick off payment via Payment Service (Feign)
        try {
            paymentClient.initiatePayment(new PaymentInitiateRequest(saved.getId(), buyerId, total));
            saved.setStatus(OrderStatus.PAYMENT_PENDING);
        } catch (Exception ex) {
            // Payment service unreachable - order stays CREATED, can be retried
            saved.setStatus(OrderStatus.CREATED);
        }
        saved.setUpdatedAt(LocalDateTime.now());

        return toResponse(orderRepository.save(saved));
    }

    @CircuitBreaker(name = "productService", fallbackMethod = "productFallback")
    public ProductDto fetchProduct(Long productId) {
        return productClient.getProduct(productId);
    }

    // Fallback if product-service is down/slow - fails the order attempt gracefully
    private ProductDto productFallback(Long productId, Throwable t) {
        throw new ProductUnavailableException(
                "Product service is currently unavailable, please try again shortly");
    }

    public OrderResponse getOrder(Long id) {
        return toResponse(getOrderOrThrow(id));
    }

    public List<OrderResponse> getOrdersByBuyer(Long buyerId) {
        return orderRepository.findByBuyerId(buyerId)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    // Called internally by payment-service (via Feign) when payment succeeds/fails
    @Transactional
    public OrderResponse updateOrderStatus(Long orderId, OrderStatus status) {
        Order order = getOrderOrThrow(orderId);

        // If payment failed or order cancelled, restore stock for each item
        if (status == OrderStatus.PAYMENT_FAILED || status == OrderStatus.CANCELLED) {
            order.getItems().forEach(item ->
                    productClient.restoreStock(item.getProductId(), new StockUpdateRequest(item.getQuantity())));
        }

        order.setStatus(status);
        order.setUpdatedAt(LocalDateTime.now());
        return toResponse(orderRepository.save(order));
    }

    private Order getOrderOrThrow(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new OrderNotFoundException("Order not found with id: " + id));
    }

    private OrderResponse toResponse(Order order) {
        List<OrderItemResponse> items = order.getItems().stream()
                .map(i -> OrderItemResponse.builder()
                        .productId(i.getProductId())
                        .productName(i.getProductName())
                        .quantity(i.getQuantity())
                        .priceAtOrder(i.getPriceAtOrder())
                        .build())
                .collect(Collectors.toList());

        return OrderResponse.builder()
                .id(order.getId())
                .buyerId(order.getBuyerId())
                .items(items)
                .totalAmount(order.getTotalAmount())
                .status(order.getStatus())
                .shippingAddress(order.getShippingAddress())
                .createdAt(order.getCreatedAt())
                .build();
    }
}
