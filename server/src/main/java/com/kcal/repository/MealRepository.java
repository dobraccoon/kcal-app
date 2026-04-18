package com.kcal.repository;

import com.kcal.entity.Meal;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface MealRepository extends JpaRepository<Meal, Long> {

    @Query("SELECT DISTINCT m FROM Meal m LEFT JOIN FETCH m.items WHERE m.user.id = :userId AND m.date = :date ORDER BY m.createdAt ASC")
    List<Meal> findByUserAndDate(@Param("userId") Long userId, @Param("date") LocalDate date);

    @Query("SELECT DISTINCT m FROM Meal m LEFT JOIN FETCH m.items WHERE m.user.id = :userId AND m.date BETWEEN :from AND :to ORDER BY m.date ASC, m.createdAt ASC")
    List<Meal> findByUserAndDateRange(@Param("userId") Long userId,
                                      @Param("from") LocalDate from,
                                      @Param("to") LocalDate to);

    @Query("SELECT DISTINCT m FROM Meal m LEFT JOIN FETCH m.items WHERE m.id = :id AND m.user.id = :userId")
    Optional<Meal> findByIdAndUserId(@Param("id") Long id, @Param("userId") Long userId);

    @Query("SELECT DISTINCT m FROM Meal m LEFT JOIN FETCH m.items WHERE m.user.id = :userId ORDER BY m.date ASC")
    List<Meal> findAllByUserId(@Param("userId") Long userId);
}
