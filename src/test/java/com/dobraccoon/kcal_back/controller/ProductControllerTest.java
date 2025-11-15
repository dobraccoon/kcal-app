package com.dobraccoon.kcal_back.controller;

import com.dobraccoon.kcal_back.dto.ProductDto;
import com.dobraccoon.kcal_back.dto.ProductRequestDto;
import com.dobraccoon.kcal_back.service.ProductService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Arrays;
import java.util.List;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(ProductController.class)
class ProductControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private ProductService productService;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void testGetAllProducts() throws Exception {
        ProductDto product1 = ProductDto.builder()
                .id(UUID.randomUUID())
                .name("Яблоко")
                .weight(100)
                .calories(52.0)
                .proteins(0.3)
                .carbohydrates(13.8)
                .fats(0.2)
                .build();

        ProductDto product2 = ProductDto.builder()
                .id(UUID.randomUUID())
                .name("Банан")
                .weight(100)
                .calories(89.0)
                .proteins(1.1)
                .carbohydrates(22.8)
                .fats(0.3)
                .build();

        List<ProductDto> products = Arrays.asList(product1, product2);

        when(productService.getAllProducts()).thenReturn(products);

        mockMvc.perform(get("/api/products"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$[0].name").value("Яблоко"))
                .andExpect(jsonPath("$[1].name").value("Банан"));

        verify(productService, times(1)).getAllProducts();
    }

    @Test
    void testGetProductById() throws Exception {
        UUID productId = UUID.randomUUID();
        ProductDto product = ProductDto.builder()
                .id(productId)
                .name("Яблоко")
                .weight(100)
                .calories(52.0)
                .proteins(0.3)
                .carbohydrates(13.8)
                .fats(0.2)
                .build();

        when(productService.getProductById(productId)).thenReturn(product);

        mockMvc.perform(get("/api/products/{id}", productId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(productId.toString()))
                .andExpect(jsonPath("$.name").value("Яблоко"));

        verify(productService, times(1)).getProductById(productId);
    }

    @Test
    void testSearchProductsByName() throws Exception {
        ProductDto product = ProductDto.builder()
                .id(UUID.randomUUID())
                .name("Яблоко")
                .weight(100)
                .calories(52.0)
                .proteins(0.3)
                .carbohydrates(13.8)
                .fats(0.2)
                .build();

        when(productService.searchProductsByName("яблок")).thenReturn(List.of(product));

        mockMvc.perform(get("/api/products/search/{name}", "яблок"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$[0].name").value("Яблоко"));

        verify(productService, times(1)).searchProductsByName("яблок");
    }

    @Test
    void testCreateProduct() throws Exception {
        ProductRequestDto requestDto = ProductRequestDto.builder()
                .name("Новый продукт")
                .weight(100)
                .calories(100.0)
                .proteins(10.0)
                .carbohydrates(20.0)
                .fats(5.0)
                .build();

        UUID productId = UUID.randomUUID();
        ProductDto responseDto = ProductDto.builder()
                .id(productId)
                .name("Новый продукт")
                .weight(100)
                .calories(100.0)
                .proteins(10.0)
                .carbohydrates(20.0)
                .fats(5.0)
                .build();

        when(productService.createProduct(any(ProductRequestDto.class))).thenReturn(responseDto);

        mockMvc.perform(post("/api/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(requestDto)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Новый продукт"));

        verify(productService, times(1)).createProduct(any(ProductRequestDto.class));
    }

    @Test
    void testUpdateProduct() throws Exception {
        UUID productId = UUID.randomUUID();
        ProductRequestDto requestDto = ProductRequestDto.builder()
                .name("Обновленный продукт")
                .weight(100)
                .calories(100.0)
                .proteins(10.0)
                .carbohydrates(20.0)
                .fats(5.0)
                .build();

        ProductDto responseDto = ProductDto.builder()
                .id(productId)
                .name("Обновленный продукт")
                .weight(100)
                .calories(100.0)
                .proteins(10.0)
                .carbohydrates(20.0)
                .fats(5.0)
                .build();

        when(productService.updateProduct(eq(productId), any(ProductRequestDto.class))).thenReturn(responseDto);

        mockMvc.perform(put("/api/products/{id}", productId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(requestDto)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Обновленный продукт"));

        verify(productService, times(1)).updateProduct(eq(productId), any(ProductRequestDto.class));
    }

    @Test
    void testDeleteProduct() throws Exception {
        UUID productId = UUID.randomUUID();
        doNothing().when(productService).deleteProduct(productId);

        mockMvc.perform(delete("/api/products/{id}", productId))
                .andExpect(status().isNoContent());

        verify(productService, times(1)).deleteProduct(productId);
    }
}

