package com.kaithari.order.service;

import com.kaithari.order.client.PaymentClient;
import com.kaithari.order.client.ProductClient;
import com.kaithari.order.client.ProductDto;
import com.kaithari.order.dto.CreateOrderRequest;
import com.kaithari.order.dto.OrderItemRequest;
import com.kaithari.order.entity.Order;
import com.kaithari.order.entity.OrderStatus;
import com.kaithari.order.exception.ProductUnavailableException;
import com.kaithari.order.repository.OrderRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

/**
 * Unit tests for order creation and the stock-restore compensating action.
 * Note: @CircuitBreaker is a no-op here since there's no Spring AOP proxy in
 * a plain Mockito unit test - fetchProduct() calls straight through to the
 * mocked ProductClient, which is exactly what we want to verify in isolation.
 */
@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock
    private OrderRepository orderRepository;

    @Mock
    private ProductClient productClient;

    @Mock
    private PaymentClient paymentClient;

    @InjectMocks
    private OrderService orderService;

    private ProductDto sampleProductDto() {
        return ProductDto.builder()
                .id(1L).weaverId(10L).name("Cotton Saree")
                .price(new BigDecimal("1200.00")).stockQuantity(5).active(true).build();
    }

    private CreateOrderRequest sampleRequest(int quantity) {
        OrderItemRequest item = new OrderItemRequest();
        item.setProductId(1L);
        item.setQuantity(quantity);

        CreateOrderRequest request = new CreateOrderRequest();
        request.setItems(List.of(item));
        request.setShippingAddress("12 Anna Nagar, Tiruppur");
        return request;
    }

    @Test
    void createOrder_sufficientStock_reducesStockAndInitiatesPayment() {
        when(productClient.getProduct(1L)).thenReturn(sampleProductDto());
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> {
            Order o = inv.getArgument(0);
            o.setId(500L);
            return o;
        });

        var response = orderService.createOrder(7L, sampleRequest(2));

        assertThat(response.getTotalAmount()).isEqualByComparingTo("2400.00");
        assertThat(response.getBuyerId()).isEqualTo(7L);
        verify(productClient).reduceStock(eq(1L), any());
        verify(paymentClient).initiatePayment(any());
    }

    @Test
    void createOrder_insufficientStock_throwsAndDoesNotReduceStock() {
        ProductDto lowStock = sampleProductDto();
        lowStock.setStockQuantity(1);
        when(productClient.getProduct(1L)).thenReturn(lowStock);

        assertThatThrownBy(() -> orderService.createOrder(7L, sampleRequest(3)))
                .isInstanceOf(ProductUnavailableException.class);

        verify(productClient, never()).reduceStock(any(), any());
        verify(orderRepository, never()).save(any());
    }

    @Test
    void updateOrderStatus_paymentFailed_restoresStockForEveryItem() {
        Order order = Order.builder()
                .id(500L).buyerId(7L).status(OrderStatus.PAYMENT_PENDING)
                .totalAmount(new BigDecimal("2400.00")).build();

        var item = com.kaithari.order.entity.OrderItem.builder()
                .productId(1L).productName("Cotton Saree")
                .quantity(2).priceAtOrder(new BigDecimal("1200.00")).order(order).build();
        order.setItems(List.of(item));

        when(orderRepository.findById(500L)).thenReturn(Optional.of(order));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> inv.getArgument(0));

        var response = orderService.updateOrderStatus(500L, OrderStatus.PAYMENT_FAILED);

        assertThat(response.getStatus()).isEqualTo(OrderStatus.PAYMENT_FAILED);
        verify(productClient).restoreStock(eq(1L), any());
    }
}
