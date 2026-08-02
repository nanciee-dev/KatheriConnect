package com.kaithari.payment.service;

import com.kaithari.payment.client.OrderClient;
import com.kaithari.payment.client.OrderStatusUpdateRequest;
import com.kaithari.payment.dto.PaymentConfirmRequest;
import com.kaithari.payment.dto.PaymentInitiateRequest;
import com.kaithari.payment.entity.Payment;
import com.kaithari.payment.entity.PaymentMethod;
import com.kaithari.payment.entity.PaymentStatus;
import com.kaithari.payment.repository.PaymentRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/**
 * Unit tests for the payment confirmation flow - specifically that a
 * success/failure outcome results in the correct callback to Order Service.
 */
@ExtendWith(MockitoExtension.class)
class PaymentServiceTest {

    @Mock
    private PaymentRepository paymentRepository;

    @Mock
    private OrderClient orderClient;

    @InjectMocks
    private PaymentService paymentService;

    @Test
    void initiatePayment_createsPendingPaymentRecord() {
        var request = new PaymentInitiateRequest();
        request.setOrderId(100L);
        request.setBuyerId(5L);
        request.setAmount(new BigDecimal("2500.00"));

        when(paymentRepository.save(any(Payment.class))).thenAnswer(inv -> {
            Payment p = inv.getArgument(0);
            p.setId(1L);
            return p;
        });

        var response = paymentService.initiatePayment(request);

        assertThat(response.getPaymentId()).isEqualTo(1L);
        assertThat(response.getStatus()).isEqualTo("PENDING");
        assertThat(response.getPaymentUrl()).contains("mock-gateway");
    }

    @Test
    void confirmPayment_success_updatesStatusAndNotifiesOrderServiceAsPaid() {
        Payment payment = Payment.builder()
                .id(1L).orderId(100L).buyerId(5L)
                .amount(new BigDecimal("2500.00")).status(PaymentStatus.PENDING).build();

        when(paymentRepository.findById(1L)).thenReturn(Optional.of(payment));
        when(paymentRepository.save(any(Payment.class))).thenAnswer(inv -> inv.getArgument(0));

        var confirmRequest = new PaymentConfirmRequest();
        confirmRequest.setMethod(PaymentMethod.UPI);
        confirmRequest.setSuccess(true);

        var response = paymentService.confirmPayment(1L, confirmRequest);

        assertThat(response.getStatus()).isEqualTo(PaymentStatus.SUCCESS);
        assertThat(response.getTransactionId()).startsWith("TXN-");

        ArgumentCaptor<OrderStatusUpdateRequest> captor = ArgumentCaptor.forClass(OrderStatusUpdateRequest.class);
        verify(orderClient).updateOrderStatus(eq(100L), captor.capture());
        assertThat(captor.getValue().getStatus()).isEqualTo("PAID");
    }

    @Test
    void confirmPayment_failure_updatesStatusAndNotifiesOrderServiceAsFailed() {
        Payment payment = Payment.builder()
                .id(1L).orderId(100L).buyerId(5L)
                .amount(new BigDecimal("2500.00")).status(PaymentStatus.PENDING).build();

        when(paymentRepository.findById(1L)).thenReturn(Optional.of(payment));
        when(paymentRepository.save(any(Payment.class))).thenAnswer(inv -> inv.getArgument(0));

        var confirmRequest = new PaymentConfirmRequest();
        confirmRequest.setMethod(PaymentMethod.UPI);
        confirmRequest.setSuccess(false);

        var response = paymentService.confirmPayment(1L, confirmRequest);

        assertThat(response.getStatus()).isEqualTo(PaymentStatus.FAILED);
        assertThat(response.getTransactionId()).isNull();

        ArgumentCaptor<OrderStatusUpdateRequest> captor = ArgumentCaptor.forClass(OrderStatusUpdateRequest.class);
        verify(orderClient).updateOrderStatus(eq(100L), captor.capture());
        assertThat(captor.getValue().getStatus()).isEqualTo("PAYMENT_FAILED");
    }
}
