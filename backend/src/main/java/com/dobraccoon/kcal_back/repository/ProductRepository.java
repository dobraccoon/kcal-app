package com.dobraccoon.kcal_back.repository;

import com.dobraccoon.kcal_back.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ProductRepository extends JpaRepository<Product, UUID> {
    List<Product> findByUserId(UUID userId);
    
    @Query("SELECT p FROM Product p WHERE p.user.id = :userId AND LOWER(p.name) LIKE LOWER(CONCAT('%', :name, '%'))")
    List<Product> findByUserIdAndNameContainingIgnoreCase(@Param("userId") UUID userId, @Param("name") String name);
    
    @Query("SELECT p FROM Product p WHERE p.user.id = :userId AND p.id = :id")
    java.util.Optional<Product> findByUserIdAndId(@Param("userId") UUID userId, @Param("id") UUID id);
}

