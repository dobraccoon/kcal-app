package com.kcal.repository;

import com.kcal.entity.Dish;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface DishRepository extends JpaRepository<Dish, Long> {

    @Query("""
        SELECT DISTINCT d FROM Dish d
        LEFT JOIN FETCH d.ingredients i
        LEFT JOIN FETCH i.product
        WHERE d.user.id = :userId
          AND (:search IS NULL OR LOWER(d.name) LIKE LOWER(CONCAT('%', :search, '%')))
        ORDER BY d.name ASC
        """)
    List<Dish> findByUser(@Param("userId") Long userId, @Param("search") String search);

    @Query("SELECT DISTINCT d FROM Dish d LEFT JOIN FETCH d.ingredients i LEFT JOIN FETCH i.product WHERE d.id = :id AND d.user.id = :userId")
    Optional<Dish> findByIdAndUserId(@Param("id") Long id, @Param("userId") Long userId);
}
