package com.kaithari.payment.dto;

import com.kaithari.payment.entity.PaymentMethod;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class PaymentConfirmRequest {
    @NotNull
    private PaymentMethod method;

    // Simulates the gateway callback outcome. In a real integration this
    // would come from Razorpay/Stripe webhook signature verification.
    @NotNull
    private boolean success;
}
