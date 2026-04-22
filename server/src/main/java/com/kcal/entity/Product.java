package com.kcal.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "products")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @Column(name = "is_catalog", nullable = false)
    private boolean catalog;

    @Column(nullable = false)
    private String name;

    @Column(name = "name_ru")
    private String nameRu;

    @Column(nullable = false, precision = 7, scale = 2)
    private BigDecimal kcal;

    @Column(nullable = false, precision = 6, scale = 2)
    private BigDecimal protein;

    @Column(nullable = false, precision = 6, scale = 2)
    private BigDecimal fat;

    @Column(nullable = false, precision = 6, scale = 2)
    private BigDecimal carbs;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @PrePersist
    void prePersist() { createdAt = Instant.now(); }

    public String getLocalizedName(String lang) {
        if ("ru".equals(lang) && nameRu != null && !nameRu.isBlank()) return nameRu;
        return name;
    }
}
