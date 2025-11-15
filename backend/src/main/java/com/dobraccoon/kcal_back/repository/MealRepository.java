package com.dobraccoon.kcal_back.repository;

import com.dobraccoon.kcal_back.entity.Meal;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Repository
public interface MealRepository extends JpaRepository<Meal, UUID> {
    List<Meal> findByUserIdAndDate(UUID userId, LocalDate date);
    
    @Query("SELECT m FROM Meal m WHERE m.user.id = :userId AND m.id = :id")
    java.util.Optional<Meal> findByUserIdAndId(@Param("userId") UUID userId, @Param("id") UUID id);
}

