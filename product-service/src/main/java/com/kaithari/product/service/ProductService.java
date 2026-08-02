package com.kaithari.product.service;

import com.kaithari.product.dto.ProductRequest;
import com.kaithari.product.dto.ProductResponse;
import com.kaithari.product.entity.FabricCategory;
import com.kaithari.product.entity.Product;
import com.kaithari.product.exception.InsufficientStockException;
import com.kaithari.product.exception.ProductNotFoundException;
import com.kaithari.product.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;

    public ProductResponse createProduct(Long weaverId, ProductRequest request) {
        Product product = Product.builder()
                .weaverId(weaverId)
                .name(request.getName())
                .description(request.getDescription())
                .category(request.getCategory())
                .weaveType(request.getWeaveType())
                .region(request.getRegion())
                .price(request.getPrice())
                .stockQuantity(request.getStockQuantity())
                .imageUrl(request.getImageUrl())
                .build();

        return toResponse(productRepository.save(product));
    }

    public ProductResponse updateProduct(Long id, Long weaverId, ProductRequest request) {
        Product product = getProductOrThrow(id);

        if (!product.getWeaverId().equals(weaverId)) {
            throw new IllegalStateException("You are not authorized to update this product");
        }

        product.setName(request.getName());
        product.setDescription(request.getDescription());
        product.setCategory(request.getCategory());
        product.setWeaveType(request.getWeaveType());
        product.setRegion(request.getRegion());
        product.setPrice(request.getPrice());
        product.setStockQuantity(request.getStockQuantity());
        product.setImageUrl(request.getImageUrl());

        return toResponse(productRepository.save(product));
    }

    public void deleteProduct(Long id, Long weaverId) {
        Product product = getProductOrThrow(id);
        if (!product.getWeaverId().equals(weaverId)) {
            throw new IllegalStateException("You are not authorized to delete this product");
        }
        product.setActive(false);
        productRepository.save(product);
    }

    public ProductResponse getProduct(Long id) {
        return toResponse(getProductOrThrow(id));
    }

    public List<ProductResponse> getAllActiveProducts() {
        return productRepository.findByActiveTrue()
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    public List<ProductResponse> getProductsByWeaver(Long weaverId) {
        return productRepository.findByWeaverId(weaverId)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    public List<ProductResponse> getProductsByCategory(FabricCategory category) {
        return productRepository.findByCategoryAndActiveTrue(category)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    // Called by order-service (via Feign) when an order is placed
    @Transactional
    public ProductResponse reduceStock(Long productId, Integer quantity) {
        Product product = getProductOrThrow(productId);

        if (product.getStockQuantity() < quantity) {
            throw new InsufficientStockException(
                    "Insufficient stock for product: " + product.getName() +
                    " (available: " + product.getStockQuantity() + ", requested: " + quantity + ")");
        }

        product.setStockQuantity(product.getStockQuantity() - quantity);
        return toResponse(productRepository.save(product));
    }

    // Called by order-service if payment fails / order is cancelled
    @Transactional
    public ProductResponse restoreStock(Long productId, Integer quantity) {
        Product product = getProductOrThrow(productId);
        product.setStockQuantity(product.getStockQuantity() + quantity);
        return toResponse(productRepository.save(product));
    }

    private Product getProductOrThrow(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ProductNotFoundException("Product not found with id: " + id));
    }

    private ProductResponse toResponse(Product product) {
        return ProductResponse.builder()
                .id(product.getId())
                .weaverId(product.getWeaverId())
                .name(product.getName())
                .description(product.getDescription())
                .category(product.getCategory())
                .weaveType(product.getWeaveType())
                .region(product.getRegion())
                .price(product.getPrice())
                .stockQuantity(product.getStockQuantity())
                .imageUrl(product.getImageUrl())
                .active(product.isActive())
                .build();
    }
}
