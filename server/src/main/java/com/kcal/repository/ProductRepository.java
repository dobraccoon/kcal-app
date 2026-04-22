package com.kcal.repository;

import com.kcal.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long> {

    @Query("""
        SELECT p FROM Product p
        WHERE (p.catalog = TRUE OR p.user.id = :userId)
          AND (:search IS NULL OR LOWER(p.name) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(p.nameRu) LIKE LOWER(CONCAT('%', :search, '%')))
        ORDER BY p.catalog DESC, p.name ASC
        """)
    List<Product> findAllAccessible(@Param("userId") Long userId,
                                    @Param("search") String search);

    @Query("SELECT p FROM Product p WHERE p.catalog = TRUE AND (:search IS NULL OR LOWER(p.name) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(p.nameRu) LIKE LOWER(CONCAT('%', :search, '%'))) ORDER BY p.name ASC")
    List<Product> findCatalog(@Param("search") String search);

    @Query("SELECT p FROM Product p WHERE p.user.id = :userId AND (:search IS NULL OR LOWER(p.name) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(p.nameRu) LIKE LOWER(CONCAT('%', :search, '%'))) ORDER BY p.name ASC")
    List<Product> findByUser(@Param("userId") Long userId, @Param("search") String search);

    Optional<Product> findByIdAndCatalogTrue(Long id);
    Optional<Product> findByIdAndUserId(Long id, Long userId);
}
