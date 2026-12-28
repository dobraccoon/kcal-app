package com.kcal.ai;

import com.kcal.entity.Product;
import com.kcal.repository.AiLogRepository;
import com.kcal.repository.ProductRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

class NutritionModuleTest {

    private LlmClient llmClient;
    private ProductRepository productRepository;
    private NutritionModule module;

    @BeforeEach
    void setUp() {
        llmClient = mock(LlmClient.class);
        productRepository = mock(ProductRepository.class);
        module = new NutritionModule(llmClient, new NutritionValidator(),
                new AiCallLogger(mock(AiLogRepository.class)), productRepository);
    }

    private static Product product(String name, String nameRu, boolean catalog) {
        Product p = new Product();
        p.setName(name);
        p.setNameRu(nameRu);
        p.setCatalog(catalog);
        p.setKcal(new BigDecimal("92.00"));
        p.setProtein(new BigDecimal("3.40"));
        p.setFat(new BigDecimal("0.60"));
        p.setCarbs(new BigDecimal("20.00"));
        return p;
    }

    @SuppressWarnings("unchecked")
    private void mockLlmResponse(NutritionRecognition recognition) {
        var usage = new LlmClient.LlmUsage(170, 40, 210, 0);
        var meta = new LlmClient.LlmMeta("google/gemma-4-26b-a4b-it", "text", 100,
                usage, 0, 200, new BigDecimal("0.00222720"));
        when(llmClient.complete(anyString(), anyString(), any(), anyString(), anyString(),
                any(Class.class), any()))
                .thenReturn(new LlmClient.LlmResult<>(recognition, "{}", meta));
    }

    @Test
    void exactCatalogMatchIsReusedWithoutLlmCall() {
        when(productRepository.findAllAccessible(anyLong(), anyString()))
                .thenReturn(List.of(product("Buckwheat, cooked", "Гречка, варёная", true)));

        var outcome = module.lookup(1L, "Гречка, варёная");

        assertThat(outcome.source()).isEqualTo(RecognitionOutcome.SOURCE_CATALOG);
        assertThat(outcome.kcal()).isEqualByComparingTo("92.00");
        verifyNoInteractions(llmClient);
    }

    @Test
    void partialMatchIsNotReusedDryVsCookedStaySeparate() {
        // "гречка" must not match the stored "Гречка, варёная" — different products
        when(productRepository.findAllAccessible(anyLong(), anyString()))
                .thenReturn(List.of(product("Buckwheat, cooked", "Гречка, варёная", true)));
        var recognition = new NutritionRecognition();
        recognition.name = "Гречневая крупа вареная";
        recognition.calories = 110.0;
        recognition.protein = 3.0;
        recognition.fat = 1.0;
        recognition.carbs = 21.0;
        recognition.source = "ESTIMATED";
        mockLlmResponse(recognition);

        var outcome = module.lookup(1L, "гречка");

        assertThat(outcome.source()).isEqualTo("ESTIMATED");
        verify(llmClient).complete(anyString(), anyString(), any(), anyString(), anyString(),
                any(), any());
    }

    @Test
    void llmResultIsValidatedAndMapped() {
        when(productRepository.findAllAccessible(anyLong(), anyString())).thenReturn(List.of());
        var recognition = new NutritionRecognition();
        recognition.name = "Нечто";
        recognition.calories = 5000.0; // out of range → nulled by validator
        recognition.protein = 3.0;
        recognition.fat = 1.0;
        recognition.carbs = 21.0;
        recognition.source = "ESTIMATED";
        mockLlmResponse(recognition);

        var outcome = module.lookup(1L, "нечто странное");

        assertThat(outcome.kcal()).isNull();
        assertThat(outcome.protein()).isEqualByComparingTo("3.00");
    }

    @Test
    void unknownProductKeepsNullsAndName() {
        when(productRepository.findAllAccessible(anyLong(), anyString())).thenReturn(List.of());
        var recognition = new NutritionRecognition();
        recognition.name = "";
        recognition.source = "UNKNOWN";
        mockLlmResponse(recognition);

        var outcome = module.lookup(1L, "беспонятный запрос");

        assertThat(outcome.source()).isEqualTo("UNKNOWN");
        assertThat(outcome.kcal()).isNull();
        assertThat(outcome.protein()).isNull();
        assertThat(outcome.fat()).isNull();
        assertThat(outcome.carbs()).isNull();
    }

    @Test
    void clarificationIsPropagated() {
        when(productRepository.findAllAccessible(anyLong(), anyString())).thenReturn(List.of());
        var recognition = new NutritionRecognition();
        recognition.name = "Творог";
        recognition.source = "ESTIMATED";
        recognition.requiresClarification = true;
        recognition.clarificationQuestion = "Какая жирность творога?";
        mockLlmResponse(recognition);

        var outcome = module.lookup(1L, "творог");

        assertThat(outcome.requiresClarification()).isTrue();
        assertThat(outcome.clarificationQuestion()).isEqualTo("Какая жирность творога?");
    }
}
