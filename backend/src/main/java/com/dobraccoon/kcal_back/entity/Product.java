package com.dobraccoon.kcal_back.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Entity
@Table(name = "products")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Product {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private Integer weight; // вес в граммах на 100г

    @Column(nullable = false)
    private Integer calories; // калории на 100г

    @Column(nullable = false)
    private Integer proteins; // белки на 100г

    @Column(nullable = false)
    private Integer carbohydrates; // углеводы на 100г

    @Column(nullable = false)
    private Integer fats; // жиры на 100г

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
}

