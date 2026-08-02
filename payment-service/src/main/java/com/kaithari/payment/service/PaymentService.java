package com.kaithari.payment.service;

import com.kaithari.payment.client.OrderClient;
import com.kaithari.payment.client.OrderStatusUpdateRequest;
import com.kaithari.payment.dto.*;
import com.kaithari.payment.entity.Payment;
import com.kaithari.payment.entity.PaymentStatus;
import com.kaithari.payment.exception.PaymentNotFoundException;
import com.kaithari.payment.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final OrderClient orderClient;

    // Step 1: order-service calls this right after an order is created.
    // In a real integration this would call out to Razorpay/Stripe to create
    // a payment session; here we simulate it and return a mock redirect URL.
    @Transactional
    public PaymentInitiateResponse initiatePayment(PaymentInitiateRequest request) {
        Payment payment = Payment.builder()
                .orderId(request.getOrderId())
                .buyerId(request.getBuyerId())
                .amount(request.getAmount())
                .status(PaymentStatus.PENDING)
                .build();

        Payment saved = paymentRepository.save(payment);

        String mockPaymentUrl = "https://mock-gateway.kaithariconnect.com/pay/" + saved.getId();

        return PaymentInitiateResponse.builder()
                .paymentId(saved.getId())
                .status(saved.getStatus().name())
                .paymentUrl(mockPaymentUrl)
                .build();
    }

    // Step 2: the buyer "completes" payment on the mock gateway; the front-end
    // calls this to confirm the outcome. Updates the order status accordingly
    // via Feign - this is the cross-service part of the order lifecycle.
    @Transactional
    public PaymentResponse confirmPayment(Long paymentId, PaymentConfirmRequest request) {
        Payment payment = getPaymentOrThrow(paymentId);

        payment.setMethod(request.getMethod());
        payment.setCompletedAt(LocalDateTime.now());

        if (request.isSuccess()) {
            payment.setStatus(PaymentStatus.SUCCESS);
            payment.setTransactionId("TXN-" + UUID.randomUUID().toString().substring(0, 12).toUpperCase());
            orderClient.updateOrderStatus(payment.getOrderId(), new OrderStatusUpdateRequest("PAID"));
        } else {
            payment.setStatus(PaymentStatus.FAILED);
            orderClient.updateOrderStatus(payment.getOrderId(), new OrderStatusUpdateRequest("PAYMENT_FAILED"));
        }

        return toResponse(paymentRepository.save(payment));
    }

    public PaymentResponse getPayment(Long id) {
        return toResponse(getPaymentOrThrow(id));
    }

    public PaymentResponse getPaymentByOrder(Long orderId) {
        return paymentRepository.findByOrderId(orderId)
                .map(this::toResponse)
                .orElseThrow(() -> new PaymentNotFoundException("No payment found for order: " + orderId));
    }

    public List<PaymentResponse> getPaymentsByBuyer(Long buyerId) {
        return paymentRepository.findByBuyerId(buyerId)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    private Payment getPaymentOrThrow(Long id) {
        return paymentRepository.findById(id)
                .orElseThrow(() -> new PaymentNotFoundException("Payment not found with id: " + id));
    }

    private PaymentResponse toResponse(Payment payment) {
        return PaymentResponse.builder()
                .id(payment.getId())
                .orderId(payment.getOrderId())
                .buyerId(payment.getBuyerId())
                .amount(payment.getAmount())
                .status(payment.getStatus())
                .method(payment.getMethod())
                .transactionId(payment.getTransactionId())
                .createdAt(payment.getCreatedAt())
                .completedAt(payment.getCompletedAt())
                .build();
    }
}
