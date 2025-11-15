package com.dobraccoon.kcal_back.controller;

import com.dobraccoon.kcal_back.dto.*;
import com.dobraccoon.kcal_back.service.MealService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(MealController.class)
class MealControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private MealService mealService;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void testAddMealFromProduct() throws Exception {
        UUID productId = UUID.randomUUID();
        Integer weight = 150;
        LocalDate date = LocalDate.now();

        MealDto mealDto = MealDto.builder()
                .id(UUID.randomUUID())
                .name("Яблоко")
                .weight(150)
                .calories(78.0)
                .proteins(0.45)
                .carbohydrates(20.7)
                .fats(0.3)
                .date(date)
                .build();

        when(mealService.addMealFromProduct(eq(productId), eq(weight), eq(date))).thenReturn(mealDto);

        mockMvc.perform(post("/api/meals/{productId}/{weight}/{date}", productId, weight, date))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Яблоко"))
                .andExpect(jsonPath("$.weight").value(150));

        verify(mealService, times(1)).addMealFromProduct(eq(productId), eq(weight), eq(date));
    }

    @Test
    void testCreateMeal() throws Exception {
        LocalDate date = LocalDate.now();
        MealRequestDto requestDto = MealRequestDto.builder()
                .name("Завтрак")
                .weight(200)
                .calories(300.0)
                .proteins(20.0)
                .carbohydrates(40.0)
                .fats(10.0)
                .date(date)
                .build();

        MealDto responseDto = MealDto.builder()
                .id(UUID.randomUUID())
                .name("Завтрак")
                .weight(200)
                .calories(300.0)
                .proteins(20.0)
                .carbohydrates(40.0)
                .fats(10.0)
                .date(date)
                .build();

        when(mealService.createMeal(any(MealRequestDto.class), eq(date))).thenReturn(responseDto);

        mockMvc.perform(post("/api/meals/{date}", date)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(requestDto)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Завтрак"));

        verify(mealService, times(1)).createMeal(any(MealRequestDto.class), eq(date));
    }

    @Test
    void testGetMealsByDate() throws Exception {
        LocalDate date = LocalDate.now();
        MealDto meal1 = MealDto.builder()
                .id(UUID.randomUUID())
                .name("Яблоко")
                .weight(150)
                .calories(78.0)
                .proteins(0.45)
                .carbohydrates(20.7)
                .fats(0.3)
                .date(date)
                .build();

        MealDto meal2 = MealDto.builder()
                .id(UUID.randomUUID())
                .name("Банан")
                .weight(120)
                .calories(106.8)
                .proteins(1.32)
                .carbohydrates(27.36)
                .fats(0.36)
                .date(date)
                .build();

        List<MealDto> meals = Arrays.asList(meal1, meal2);

        when(mealService.getMealsByDate(date)).thenReturn(meals);

        mockMvc.perform(get("/api/meals/{date}", date))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$[0].name").value("Яблоко"))
                .andExpect(jsonPath("$[1].name").value("Банан"));

        verify(mealService, times(1)).getMealsByDate(date);
    }

    @Test
    void testGetCaloriesByDate() throws Exception {
        LocalDate date = LocalDate.now();
        CaloriesResponseDto responseDto = CaloriesResponseDto.builder()
                .caloriesSum(2500.0)
                .date(date)
                .build();

        when(mealService.getCaloriesByDate(date)).thenReturn(responseDto);

        mockMvc.perform(get("/api/meals/calories/{date}", date))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.caloriesSum").value(2500.0))
                .andExpect(jsonPath("$.date").value(date.toString()));

        verify(mealService, times(1)).getCaloriesByDate(date);
    }

    @Test
    void testGetCaloriesAndPfcByDate() throws Exception {
        LocalDate date = LocalDate.now();
        CaloriesPfcResponseDto responseDto = CaloriesPfcResponseDto.builder()
                .caloriesSum(2500.0)
                .proteinsSum(150.0)
                .carbohydratesSum(300.0)
                .fatsSum(80.0)
                .date(date)
                .build();

        when(mealService.getCaloriesAndPfcByDate(date)).thenReturn(responseDto);

        mockMvc.perform(get("/api/meals/calories/{date}/pfc", date))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.caloriesSum").value(2500.0))
                .andExpect(jsonPath("$.proteinsSum").value(150.0))
                .andExpect(jsonPath("$.carbohydratesSum").value(300.0))
                .andExpect(jsonPath("$.fatsSum").value(80.0));

        verify(mealService, times(1)).getCaloriesAndPfcByDate(date);
    }

    @Test
    void testUpdateMeal() throws Exception {
        UUID mealId = UUID.randomUUID();
        MealRequestDto requestDto = MealRequestDto.builder()
                .name("Обновленный завтрак")
                .weight(250)
                .calories(400.0)
                .proteins(25.0)
                .carbohydrates(50.0)
                .fats(15.0)
                .date(LocalDate.now())
                .build();

        MealDto responseDto = MealDto.builder()
                .id(mealId)
                .name("Обновленный завтрак")
                .weight(250)
                .calories(400.0)
                .proteins(25.0)
                .carbohydrates(50.0)
                .fats(15.0)
                .date(LocalDate.now())
                .build();

        when(mealService.updateMeal(eq(mealId), any(MealRequestDto.class))).thenReturn(responseDto);

        mockMvc.perform(put("/api/meals/{id}", mealId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(requestDto)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Обновленный завтрак"));

        verify(mealService, times(1)).updateMeal(eq(mealId), any(MealRequestDto.class));
    }

    @Test
    void testDeleteMeal() throws Exception {
        UUID mealId = UUID.randomUUID();
        doNothing().when(mealService).deleteMeal(mealId);

        mockMvc.perform(delete("/api/meals/{id}", mealId))
                .andExpect(status().isNoContent());

        verify(mealService, times(1)).deleteMeal(mealId);
    }
}

