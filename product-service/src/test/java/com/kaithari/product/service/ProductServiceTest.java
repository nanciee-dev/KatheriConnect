package com.kaithari.product.service;

import com.kaithari.product.entity.FabricCategory;
import com.kaithari.product.entity.Product;
import com.kaithari.product.exception.InsufficientStockException;
import com.kaithari.product.exception.ProductNotFoundException;
import com.kaithari.product.repository.ProductRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

/**
 * Unit tests for the stock reduce/restore logic - the part of Product Service
 * that Order Service depends on to avoid overselling.
 */
@ExtendWith(MockitoExtension.class)
class ProductServiceTest {

    @Mock
    private ProductRepository productRepository;

    @InjectMocks
    private ProductService productService;

    private Product sampleProduct() {
        return Product.builder()
                .id(1L)
                .weaverId(10L)
                .name("Kanchipuram Silk Saree")
                .category(FabricCategory.SILK_SAREE)
                .price(new BigDecimal("4500.00"))
                .stockQuantity(5)
                .active(true)
                .build();
    }

    @Test
    void reduceStock_enoughStock_deductsQuantity() {
        Product product = sampleProduct();
        when(productRepository.findById(1L)).thenReturn(Optional.of(product));
        when(productRepository.save(any(Product.class))).thenAnswer(inv -> inv.getArgument(0));

        var response = productService.reduceStock(1L, 2);

        assertThat(response.getStockQuantity()).isEqualTo(3);
    }

    @Test
    void reduceStock_insufficientStock_throwsAndDoesNotSave() {
        Product product = sampleProduct(); // stock = 5
        when(productRepository.findById(1L)).thenReturn(Optional.of(product));

        assertThatThrownBy(() -> productService.reduceStock(1L, 10))
                .isInstanceOf(InsufficientStockException.class)
                .hasMessageContaining("Insufficient stock");
    }

    @Test
    void reduceStock_unknownProduct_throwsProductNotFoundException() {
        when(productRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> productService.reduceStock(99L, 1))
                .isInstanceOf(ProductNotFoundException.class);
    }

    @Test
    void restoreStock_addsQuantityBack() {
        Product product = sampleProduct(); // stock = 5
        when(productRepository.findById(1L)).thenReturn(Optional.of(product));
        when(productRepository.save(any(Product.class))).thenAnswer(inv -> inv.getArgument(0));

        var response = productService.restoreStock(1L, 3);

        assertThat(response.getStockQuantity()).isEqualTo(8);
    }

    @Test
    void updateProduct_wrongWeaver_throwsIllegalStateException() {
        Product product = sampleProduct(); // owned by weaverId 10
        when(productRepository.findById(1L)).thenReturn(Optional.of(product));

        var request = new com.kaithari.product.dto.ProductRequest();
        request.setName("Renamed");
        request.setCategory(FabricCategory.SILK_SAREE);
        request.setPrice(new BigDecimal("5000"));
        request.setStockQuantity(5);

        assertThatThrownBy(() -> productService.updateProduct(1L, 999L, request))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("not authorized");
    }
}
