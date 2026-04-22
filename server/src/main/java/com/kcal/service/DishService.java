package com.kcal.service;

import com.kcal.dto.dish.DishDto;
import com.kcal.dto.dish.DishRequest;
import com.kcal.dto.dish.IngredientDto;
import com.kcal.entity.Dish;
import com.kcal.entity.DishIngredient;
import com.kcal.entity.Product;
import com.kcal.entity.User;
import com.kcal.repository.DishRepository;
import com.kcal.config.LocaleHolder;
import com.kcal.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DishService {

    private final DishRepository dishRepository;
    private final ProductRepository productRepository;

    public List<DishDto> getAll(User user, String search) {
        String q = (search == null || search.isBlank()) ? null : search;
        return dishRepository.findByUser(user.getId(), q).stream()
                .map(this::toDto).toList();
    }

    public DishDto getOne(User user, Long id) {
        Dish dish = dishRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        return toDto(dish);
    }

    @Transactional
    public DishDto create(User user, DishRequest req) {
        Dish dish = Dish.builder().user(user).name(req.name()).build();
        addIngredients(dish, req, user);
        return toDto(dishRepository.save(dish));
    }

    @Transactional
    public DishDto update(User user, Long id, DishRequest req) {
        Dish dish = dishRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        dish.setName(req.name());
        dish.getIngredients().clear();
        addIngredients(dish, req, user);
        return toDto(dishRepository.save(dish));
    }

    @Transactional
    public void delete(User user, Long id) {
        Dish dish = dishRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        dishRepository.delete(dish);
    }

    private void addIngredients(Dish dish, DishRequest req, User user) {
        req.ingredients().forEach(ir -> {
            Product product = productRepository.findById(ir.productId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,
                            "Product not found: " + ir.productId()));
            // user must own or it must be catalog
            if (!product.isCatalog() && (product.getUser() == null || !product.getUser().getId().equals(user.getId()))) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cannot use this product");
            }
            DishIngredient ing = DishIngredient.builder()
                    .dish(dish).product(product).grams(ir.grams()).build();
            dish.getIngredients().add(ing);
        });
    }

    DishDto toDto(Dish dish) {
        List<IngredientDto> ingDtos = dish.getIngredients().stream().map(ing -> {
            Product p = ing.getProduct();
            BigDecimal g = ing.getGrams();
            BigDecimal factor = g.divide(BigDecimal.valueOf(100), 6, RoundingMode.HALF_UP);
            return new IngredientDto(p.getId(), p.getLocalizedName(LocaleHolder.get()), g,
                    p.getKcal().multiply(factor).setScale(2, RoundingMode.HALF_UP),
                    p.getProtein().multiply(factor).setScale(2, RoundingMode.HALF_UP),
                    p.getFat().multiply(factor).setScale(2, RoundingMode.HALF_UP),
                    p.getCarbs().multiply(factor).setScale(2, RoundingMode.HALF_UP));
        }).toList();

        BigDecimal totalGrams = dish.getIngredients().stream()
                .map(DishIngredient::getGrams)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal[] per100 = calcPer100(dish);
        return new DishDto(dish.getId(), dish.getName(), ingDtos,
                per100[0], per100[1], per100[2], per100[3], totalGrams);
    }

    static BigDecimal[] calcPer100(Dish dish) {
        BigDecimal totalG = BigDecimal.ZERO, kcal = BigDecimal.ZERO,
                prot = BigDecimal.ZERO, fat = BigDecimal.ZERO, carbs = BigDecimal.ZERO;
        for (DishIngredient ing : dish.getIngredients()) {
            Product p = ing.getProduct();
            BigDecimal g = ing.getGrams();
            BigDecimal factor = g.divide(BigDecimal.valueOf(100), 6, RoundingMode.HALF_UP);
            totalG = totalG.add(g);
            kcal = kcal.add(p.getKcal().multiply(factor));
            prot = prot.add(p.getProtein().multiply(factor));
            fat = fat.add(p.getFat().multiply(factor));
            carbs = carbs.add(p.getCarbs().multiply(factor));
        }
        if (totalG.compareTo(BigDecimal.ZERO) == 0) return new BigDecimal[]{BigDecimal.ZERO, BigDecimal.ZERO, BigDecimal.ZERO, BigDecimal.ZERO};
        BigDecimal scale = BigDecimal.valueOf(100).divide(totalG, 6, RoundingMode.HALF_UP);
        return new BigDecimal[]{
                kcal.multiply(scale).setScale(2, RoundingMode.HALF_UP),
                prot.multiply(scale).setScale(2, RoundingMode.HALF_UP),
                fat.multiply(scale).setScale(2, RoundingMode.HALF_UP),
                carbs.multiply(scale).setScale(2, RoundingMode.HALF_UP)
        };
    }
}
