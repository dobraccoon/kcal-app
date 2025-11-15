package com.dobraccoon.kcal_back.service;

import com.dobraccoon.kcal_back.dto.ProductDto;
import com.dobraccoon.kcal_back.dto.ProductRequestDto;
import com.dobraccoon.kcal_back.entity.Product;
import com.dobraccoon.kcal_back.entity.User;
import com.dobraccoon.kcal_back.exception.ResourceNotFoundException;
import com.dobraccoon.kcal_back.mapper.ProductMapper;
import com.dobraccoon.kcal_back.repository.ProductRepository;
import com.dobraccoon.kcal_back.repository.UserRepository;
import com.dobraccoon.kcal_back.util.SecurityUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProductService {
    private final ProductRepository productRepository;
    private final ProductMapper productMapper;
    private final UserRepository userRepository;

    public List<ProductDto> getAllProducts() {
        UUID userId = SecurityUtil.getCurrentUserId();
        return productRepository.findByUserId(userId).stream()
                .map(productMapper::toDto)
                .collect(Collectors.toList());
    }

    public ProductDto getProductById(UUID id) {
        UUID userId = SecurityUtil.getCurrentUserId();
        Product product = productRepository.findByUserIdAndId(userId, id)
                .orElseThrow(() -> new ResourceNotFoundException("Продукт с id " + id + " не найден"));
        return productMapper.toDto(product);
    }

    public List<ProductDto> searchProductsByName(String name) {
        UUID userId = SecurityUtil.getCurrentUserId();
        return productRepository.findByUserIdAndNameContainingIgnoreCase(userId, name).stream()
                .map(productMapper::toDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public ProductDto createProduct(ProductRequestDto requestDto) {
        UUID userId = SecurityUtil.getCurrentUserId();
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Пользователь не найден"));
        
        Product product = productMapper.toEntity(requestDto);
        product.setUser(user);
        Product savedProduct = productRepository.save(product);
        return productMapper.toDto(savedProduct);
    }

    @Transactional
    public ProductDto updateProduct(UUID id, ProductRequestDto requestDto) {
        UUID userId = SecurityUtil.getCurrentUserId();
        Product product = productRepository.findByUserIdAndId(userId, id)
                .orElseThrow(() -> new ResourceNotFoundException("Продукт с id " + id + " не найден"));
        productMapper.updateEntityFromDto(requestDto, product);
        Product updatedProduct = productRepository.save(product);
        return productMapper.toDto(updatedProduct);
    }

    @Transactional
    public void deleteProduct(UUID id) {
        UUID userId = SecurityUtil.getCurrentUserId();
        Product product = productRepository.findByUserIdAndId(userId, id)
                .orElseThrow(() -> new ResourceNotFoundException("Продукт с id " + id + " не найден"));
        productRepository.delete(product);
    }

    public Product getProductEntityById(UUID id) {
        UUID userId = SecurityUtil.getCurrentUserId();
        return productRepository.findByUserIdAndId(userId, id)
                .orElseThrow(() -> new ResourceNotFoundException("Продукт с id " + id + " не найден"));
    }
}

