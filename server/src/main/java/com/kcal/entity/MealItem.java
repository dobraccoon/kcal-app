package com.kcal.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "meal_items")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class MealItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "meal_id", nullable = false)
    private Meal meal;

    @Column(name = "item_kind", nullable = false)
    private String kind; // "product" or "dish"

    @Column(name = "reference_id")
    private Long referenceId;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, precision = 7, scale = 2)
    private BigDecimal grams;

    @Column(name = "kcal_per100", nullable = false, precision = 7, scale = 2)
    private BigDecimal kcalPer100;

    @Column(name = "protein_per100", nullable = false, precision = 6, scale = 2)
    private BigDecimal proteinPer100;

    @Column(name = "fat_per100", nullable = false, precision = 6, scale = 2)
    private BigDecimal fatPer100;

    @Column(name = "carbs_per100", nullable = false, precision = 6, scale = 2)
    private BigDecimal carbsPer100;
}
