package com.kaithari.order.client;

import com.kaithari.order.dto.StockUpdateRequest;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

// "product-service" resolves via Eureka - no hardcoded host:port
@FeignClient(name = "product-service")
public interface ProductClient {

    @GetMapping("/api/products/{id}")
    ProductDto getProduct(@PathVariable("id") Long id);

    @PatchMapping("/api/products/{id}/reduce-stock")
    ProductDto reduceStock(@PathVariable("id") Long id, @RequestBody StockUpdateRequest request);

    @PatchMapping("/api/products/{id}/restore-stock")
    ProductDto restoreStock(@PathVariable("id") Long id, @RequestBody StockUpdateRequest request);
}
