package com.kaithari.payment.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PaymentInitiateResponse {
    private Long paymentId;
    private String status;
    private String paymentUrl; // mock gateway redirect - front-end would open this to "pay"
}
