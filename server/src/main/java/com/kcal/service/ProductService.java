package com.kcal.service;

import com.kcal.dto.product.ProductDto;
import com.kcal.dto.product.ProductRequest;
import com.kcal.entity.Product;
import com.kcal.entity.User;
import com.kcal.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.kcal.config.LocaleHolder;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;

    public List<ProductDto> getAll(User user, String search, String source) {
        String q = (search == null || search.isBlank()) ? null : search;
        List<Product> products = switch (source == null ? "all" : source) {
            case "catalog" -> productRepository.findCatalog(q);
            case "mine" -> productRepository.findByUser(user.getId(), q);
            default -> productRepository.findAllAccessible(user.getId(), q);
        };
        return products.stream().map(p -> toDto(p, user.getId())).toList();
    }

    @Transactional
    public ProductDto create(User user, ProductRequest req) {
        Product p = productRepository.save(Product.builder()
                .user(user)
                .catalog(false)
                .name(req.name())
                .kcal(req.kcal())
                .protein(req.protein())
                .fat(req.fat())
                .carbs(req.carbs())
                .build());
        return toDto(p, user.getId());
    }

    @Transactional
    public ProductDto update(User user, Long id, ProductRequest req) {
        Product p = productRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));
        p.setName(req.name());
        p.setKcal(req.kcal());
        p.setProtein(req.protein());
        p.setFat(req.fat());
        p.setCarbs(req.carbs());
        return toDto(productRepository.save(p), user.getId());
    }

    @Transactional
    public void delete(User user, Long id) {
        Product p = productRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));
        productRepository.delete(p);
    }

    public static ProductDto toDto(Product p, Long userId) {
        return new ProductDto(p.getId(), p.getLocalizedName(LocaleHolder.get()), p.getKcal(), p.getProtein(),
                p.getFat(), p.getCarbs(), p.isCatalog(),
                !p.isCatalog() && p.getUser() != null && p.getUser().getId().equals(userId));
    }
}
