package com.kaithari.payment.controller;

import com.kaithari.payment.dto.*;
import com.kaithari.payment.service.PaymentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    // Called by order-service via Feign right after order creation
    @PostMapping("/initiate")
    public ResponseEntity<PaymentInitiateResponse> initiate(@Valid @RequestBody PaymentInitiateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(paymentService.initiatePayment(request));
    }

    // Called by the buyer's client after completing the mock gateway flow
    @PostMapping("/{id}/confirm")
    public ResponseEntity<PaymentResponse> confirm(
            @PathVariable Long id,
            @Valid @RequestBody PaymentConfirmRequest request) {
        return ResponseEntity.ok(paymentService.confirmPayment(id, request));
    }

    @GetMapping("/{id}")
    public ResponseEntity<PaymentResponse> getPayment(@PathVariable Long id) {
        return ResponseEntity.ok(paymentService.getPayment(id));
    }

    @GetMapping("/order/{orderId}")
    public ResponseEntity<PaymentResponse> getPaymentByOrder(@PathVariable Long orderId) {
        return ResponseEntity.ok(paymentService.getPaymentByOrder(orderId));
    }

    @GetMapping("/buyer/{buyerId}")
    public ResponseEntity<List<PaymentResponse>> getPaymentsByBuyer(@PathVariable Long buyerId) {
        return ResponseEntity.ok(paymentService.getPaymentsByBuyer(buyerId));
    }
}
