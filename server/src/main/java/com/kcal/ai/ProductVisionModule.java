package com.kcal.ai;

import com.kcal.exception.AiServiceException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * Food recognition from photo(s), optionally with a user clarification note
 * ("гречка без масла", "творог 5%") that refines the product and preparation
 * method. One stateless LLM call per request.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class ProductVisionModule {

    private static final int MAX_NOTE_LENGTH = 300;

    private final LlmClient llmClient;
    private final NutritionValidator validator;
    private final AiCallLogger aiCallLogger;

    public RecognitionOutcome identify(List<LlmClient.ImageInput> images, String userNote) {
        String note = userNote == null ? "" : userNote.trim();
        if (note.length() > MAX_NOTE_LENGTH) {
            note = note.substring(0, MAX_NOTE_LENGTH);
        }
        boolean hasNote = !note.isEmpty();

        String userText = hasNote
                ? NutritionPrompts.BASE_INSTRUCTION + "\nУточнение пользователя: " + note
                : NutritionPrompts.BASE_INSTRUCTION;

        try {
            LlmClient.LlmResult<NutritionRecognition> result = llmClient.complete(
                    NutritionPrompts.SYSTEM_PROMPT, userText, images,
                    NutritionPrompts.SCHEMA_NAME, NutritionPrompts.SCHEMA_JSON,
                    NutritionRecognition.class,
                    new LlmClient.CallOptions("product_vision", hasNote ? "image_text" : "image"));

            NutritionValidator.Result validated = validator.validate(result.value());
            String inputSummary = "[" + images.size() + " image(s)]"
                    + (hasNote ? " note=" + NutritionModule.truncate(note, 120) : "");
            aiCallLogger.logSuccess("product_vision", result.meta(),
                    inputSummary, result.rawJson(), validated.summary());
            return NutritionModule.toOutcome(validated.value());
        } catch (AiServiceException e) {
            throw e;
        } catch (Exception e) {
            log.error("Product vision error: {}", e.getMessage(), e);
            throw new AiServiceException("Failed to analyze product photo", e);
        }
    }
}
