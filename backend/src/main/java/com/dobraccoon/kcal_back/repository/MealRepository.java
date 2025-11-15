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
    List<Meal> findByDate(LocalDate date);

    @Query("SELECT COALESCE(SUM(m.calories), 0) FROM Meal m WHERE m.date = :date")
    Double sumCaloriesByDate(@Param("date") LocalDate date);

    @Query("SELECT " +
           "COALESCE(SUM(m.calories), 0.0), " +
           "COALESCE(SUM(m.proteins), 0.0), " +
           "COALESCE(SUM(m.carbohydrates), 0.0), " +
           "COALESCE(SUM(m.fats), 0.0) " +
           "FROM Meal m WHERE m.date = :date")
    Object[] sumCaloriesAndPFCByDate(@Param("date") LocalDate date);
}

