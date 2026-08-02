package com.kaithari.product.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class StockUpdateRequest {
    @NotNull
    private Integer quantity; // amount to deduct (used by order-service on order placement)
}
