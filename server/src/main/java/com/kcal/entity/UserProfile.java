package com.kcal.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "user_profiles")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class UserProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(name = "calorie_limit")
    private Integer calorieLimit;

    @Column(name = "lean_body_mass", precision = 6, scale = 2)
    private BigDecimal leanBodyMass;

    @Column(name = "protein_per_kg", precision = 5, scale = 2)
    private BigDecimal proteinPerKg;

    @Column(name = "fat_per_kg", precision = 5, scale = 2)
    private BigDecimal fatPerKg;

    @Column(name = "carbs_per_kg", precision = 5, scale = 2)
    private BigDecimal carbsPerKg;

    @Column(length = 5)
    @lombok.Builder.Default
    private String language = "en";

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist @PreUpdate
    void touch() { updatedAt = Instant.now(); }
}
