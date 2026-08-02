package com.kaithari.product.repository;

import com.kaithari.product.entity.FabricCategory;
import com.kaithari.product.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {
    List<Product> findByWeaverId(Long weaverId);
    List<Product> findByCategoryAndActiveTrue(FabricCategory category);
    List<Product> findByActiveTrue();
}
