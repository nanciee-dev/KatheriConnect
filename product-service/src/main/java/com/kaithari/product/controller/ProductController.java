package com.kaithari.product.controller;

import com.kaithari.product.dto.ProductRequest;
import com.kaithari.product.dto.ProductResponse;
import com.kaithari.product.dto.StockUpdateRequest;
import com.kaithari.product.entity.FabricCategory;
import com.kaithari.product.service.ProductService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;

    // Weaver creates a new listing. X-User-Id is injected by the Gateway from the JWT.
    @PostMapping
    public ResponseEntity<ProductResponse> createProduct(
            @RequestHeader("X-User-Id") Long weaverId,
            @Valid @RequestBody ProductRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(productService.createProduct(weaverId, request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ProductResponse> updateProduct(
            @PathVariable Long id,
            @RequestHeader("X-User-Id") Long weaverId,
            @Valid @RequestBody ProductRequest request) {
        return ResponseEntity.ok(productService.updateProduct(id, weaverId, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProduct(
            @PathVariable Long id,
            @RequestHeader("X-User-Id") Long weaverId) {
        productService.deleteProduct(id, weaverId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProductResponse> getProduct(@PathVariable Long id) {
        return ResponseEntity.ok(productService.getProduct(id));
    }

    @GetMapping
    public ResponseEntity<List<ProductResponse>> getAllProducts() {
        return ResponseEntity.ok(productService.getAllActiveProducts());
    }

    @GetMapping("/weaver/{weaverId}")
    public ResponseEntity<List<ProductResponse>> getProductsByWeaver(@PathVariable Long weaverId) {
        return ResponseEntity.ok(productService.getProductsByWeaver(weaverId));
    }

    @GetMapping("/category/{category}")
    public ResponseEntity<List<ProductResponse>> getProductsByCategory(@PathVariable FabricCategory category) {
        return ResponseEntity.ok(productService.getProductsByCategory(category));
    }

    // Internal endpoint - called by order-service via Feign during order placement
    @PatchMapping("/{id}/reduce-stock")
    public ResponseEntity<ProductResponse> reduceStock(
            @PathVariable Long id,
            @Valid @RequestBody StockUpdateRequest request) {
        return ResponseEntity.ok(productService.reduceStock(id, request.getQuantity()));
    }

    // Internal endpoint - called by order-service via Feign on cancellation/payment failure
    @PatchMapping("/{id}/restore-stock")
    public ResponseEntity<ProductResponse> restoreStock(
            @PathVariable Long id,
            @Valid @RequestBody StockUpdateRequest request) {
        return ResponseEntity.ok(productService.restoreStock(id, request.getQuantity()));
    }
}
