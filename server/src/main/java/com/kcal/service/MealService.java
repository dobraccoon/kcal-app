package com.kcal.service;

import com.kcal.dto.meal.MealDto;
import com.kcal.dto.meal.MealItemDto;
import com.kcal.dto.meal.MealRequest;
import com.kcal.config.LocaleHolder;
import com.kcal.entity.*;
import com.kcal.repository.DishRepository;
import com.kcal.repository.MealRepository;
import com.kcal.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class MealService {

    private final MealRepository mealRepository;
    private final ProductRepository productRepository;
    private final DishRepository dishRepository;

    public List<MealDto> getByDate(User user, LocalDate date) {
        return mealRepository.findByUserAndDate(user.getId(), date).stream()
                .map(this::toDto).toList();
    }

    @Transactional
    public MealDto create(User user, MealRequest req) {
        Meal meal = Meal.builder().user(user).date(req.date()).type(req.type()).build();
        buildItems(meal, req, user);
        return toDto(mealRepository.save(meal));
    }

    @Transactional
    public MealDto update(User user, Long id, MealRequest req) {
        Meal meal = mealRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        meal.setType(req.type());
        meal.setDate(req.date());
        meal.getItems().clear();
        buildItems(meal, req, user);
        return toDto(mealRepository.save(meal));
    }

    @Transactional
    public void delete(User user, Long id) {
        Meal meal = mealRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        mealRepository.delete(meal);
    }

    private void buildItems(Meal meal, MealRequest req, User user) {
        req.items().forEach(ir -> {
            MealItem item = new MealItem();
            item.setMeal(meal);
            item.setKind(ir.kind());
            item.setReferenceId(ir.referenceId());
            item.setGrams(ir.grams());
            if ("product".equals(ir.kind())) {
                Product p = productRepository.findById(ir.referenceId())
                        .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Product not found"));
                item.setName(p.getLocalizedName(LocaleHolder.get()));
                item.setKcalPer100(p.getKcal());
                item.setProteinPer100(p.getProtein());
                item.setFatPer100(p.getFat());
                item.setCarbsPer100(p.getCarbs());
            } else {
                Dish d = dishRepository.findByIdAndUserId(ir.referenceId(), user.getId())
                        .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Dish not found"));
                BigDecimal[] per100 = DishService.calcPer100(d);
                item.setName(d.getName());
                item.setKcalPer100(per100[0]);
                item.setProteinPer100(per100[1]);
                item.setFatPer100(per100[2]);
                item.setCarbsPer100(per100[3]);
            }
            meal.getItems().add(item);
        });
    }

    MealDto toDto(Meal meal) {
        List<MealItemDto> items = meal.getItems().stream().map(this::itemToDto).toList();
        BigDecimal totalKcal = items.stream().map(MealItemDto::kcal).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal totalProt = items.stream().map(MealItemDto::protein).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal totalFat = items.stream().map(MealItemDto::fat).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal totalCarbs = items.stream().map(MealItemDto::carbs).reduce(BigDecimal.ZERO, BigDecimal::add);
        return new MealDto(meal.getId(), meal.getDate(), meal.getType(), items,
                totalKcal.setScale(1, RoundingMode.HALF_UP),
                totalProt.setScale(1, RoundingMode.HALF_UP),
                totalFat.setScale(1, RoundingMode.HALF_UP),
                totalCarbs.setScale(1, RoundingMode.HALF_UP));
    }

    private MealItemDto itemToDto(MealItem item) {
        BigDecimal factor = item.getGrams().divide(BigDecimal.valueOf(100), 6, RoundingMode.HALF_UP);
        BigDecimal kcal = item.getKcalPer100().multiply(factor).setScale(1, RoundingMode.HALF_UP);
        BigDecimal prot = item.getProteinPer100().multiply(factor).setScale(1, RoundingMode.HALF_UP);
        BigDecimal fat  = item.getFatPer100().multiply(factor).setScale(1, RoundingMode.HALF_UP);
        BigDecimal carbs = item.getCarbsPer100().multiply(factor).setScale(1, RoundingMode.HALF_UP);
        return new MealItemDto(item.getId(), item.getKind(), item.getReferenceId(), item.getName(),
                item.getGrams(), item.getKcalPer100(), item.getProteinPer100(),
                item.getFatPer100(), item.getCarbsPer100(), kcal, prot, fat, carbs);
    }
}
