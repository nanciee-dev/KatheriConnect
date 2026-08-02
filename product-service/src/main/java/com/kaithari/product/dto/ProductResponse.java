package com.kaithari.product.dto;

import com.kaithari.product.entity.FabricCategory;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductResponse {
    private Long id;
    private Long weaverId;
    private String name;
    private String description;
    private FabricCategory category;
    private String weaveType;
    private String region;
    private BigDecimal price;
    private Integer stockQuantity;
    private String imageUrl;
    private boolean active;
}
