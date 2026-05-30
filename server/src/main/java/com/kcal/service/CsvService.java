package com.kcal.service;

import com.kcal.dto.meal.ImportResultDto;
import com.kcal.dto.meal.MealItemRequest;
import com.kcal.dto.meal.MealRequest;
import com.kcal.config.LocaleHolder;
import com.kcal.entity.Meal;
import com.kcal.entity.User;
import com.kcal.repository.MealRepository;
import com.kcal.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CsvService {

    private final MealRepository mealRepository;
    private final ProductRepository productRepository;
    private final MealService mealService;

    /**
     * Export meals to CSV.
     * Columns: type,date,name,grams,kcal,protein,fat,carbs
     */
    public String exportCsv(User user, LocalDate from, LocalDate to) {
        List<Meal> meals = (from != null && to != null)
                ? mealRepository.findByUserAndDateRange(user.getId(), from, to)
                : mealRepository.findAllByUserId(user.getId());

        StringBuilder sb = new StringBuilder("type,date,name,grams,kcal,protein,fat,carbs\n");
        meals.forEach(meal -> meal.getItems().forEach(item -> {
            BigDecimal factor = item.getGrams()
                    .divide(java.math.BigDecimal.valueOf(100), 6, java.math.RoundingMode.HALF_UP);
            sb.append(escape(meal.getType())).append(',')
                    .append(meal.getDate()).append(',')
                    .append(escape(item.getName())).append(',')
                    .append(item.getGrams()).append(',')
                    .append(item.getKcalPer100().multiply(factor).setScale(1, java.math.RoundingMode.HALF_UP)).append(',')
                    .append(item.getProteinPer100().multiply(factor).setScale(1, java.math.RoundingMode.HALF_UP)).append(',')
                    .append(item.getFatPer100().multiply(factor).setScale(1, java.math.RoundingMode.HALF_UP)).append(',')
                    .append(item.getCarbsPer100().multiply(factor).setScale(1, java.math.RoundingMode.HALF_UP)).append('\n');
        }));
        return sb.toString();
    }

    /**
     * Import CSV – product-kind only (matches by name from catalog/user's products).
     * Duplicate detection: same type+date+name+grams combo already exists.
     */
    @Transactional
    public ImportResultDto importCsv(User user, MultipartFile file) {
        if (file.isEmpty()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "File is empty");
        List<String> errors = new ArrayList<>();
        int processed = 0, imported = 0, skipped = 0;

        try (BufferedReader reader = new BufferedReader(new InputStreamReader(file.getInputStream()))) {
            String header = reader.readLine(); // skip header
            if (header == null) return new ImportResultDto(0, 0, 0, List.of("Empty file"));

            String line;
            int lineNum = 1;
            while ((line = reader.readLine()) != null) {
                lineNum++;
                processed++;
                try {
                    String[] cols = parseLine(line);
                    if (cols.length < 4) { errors.add("Line " + lineNum + ": too few columns"); continue; }
                    String type = cols[0].trim();
                    LocalDate date = LocalDate.parse(cols[1].trim());
                    String name = cols[2].trim();
                    BigDecimal grams = new BigDecimal(cols[3].trim());

                    if (!List.of("breakfast", "lunch", "dinner", "snack").contains(type)) {
                        errors.add("Line " + lineNum + ": invalid type " + type); continue;
                    }

                    // Find product by name (catalog first, then user's)
                    var products = productRepository.findAllAccessible(user.getId(), name);
                    var matchOpt = products.stream()
                            .filter(p -> p.getName().equalsIgnoreCase(name)
                                    || (p.getNameRu() != null && p.getNameRu().equalsIgnoreCase(name)))
                            .findFirst();
                    if (matchOpt.isEmpty()) { errors.add("Line " + lineNum + ": product not found: " + name); continue; }

                    var product = matchOpt.get();

                    // Duplicate check
                    List<Meal> existing = mealRepository.findByUserAndDate(user.getId(), date);
                    boolean dup = existing.stream().anyMatch(m -> m.getType().equals(type) &&
                            m.getItems().stream().anyMatch(it ->
                                    it.getName().equalsIgnoreCase(name) &&
                                    it.getGrams().compareTo(grams) == 0));
                    if (dup) { skipped++; continue; }

                    // Find or create meal
                    Meal targetMeal = existing.stream()
                            .filter(m -> m.getType().equals(type))
                            .findFirst().orElse(null);
                    if (targetMeal == null) {
                        mealService.create(user, new MealRequest(date, type,
                                List.of(new MealItemRequest("product", product.getId(), grams))));
                    } else {
                        MealRequest patch = new MealRequest(date, type,
                                List.of(new MealItemRequest("product", product.getId(), grams)));
                        // add item to existing meal
                        com.kcal.entity.MealItem item = new com.kcal.entity.MealItem();
                        item.setMeal(targetMeal);
                        item.setKind("product");
                        item.setReferenceId(product.getId());
                        item.setName(product.getLocalizedName(LocaleHolder.get()));
                        item.setGrams(grams);
                        item.setKcalPer100(product.getKcal());
                        item.setProteinPer100(product.getProtein());
                        item.setFatPer100(product.getFat());
                        item.setCarbsPer100(product.getCarbs());
                        targetMeal.getItems().add(item);
                        mealRepository.save(targetMeal);
                    }
                    imported++;
                } catch (Exception e) {
                    errors.add("Line " + lineNum + ": " + e.getMessage());
                }
            }
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cannot read file: " + e.getMessage());
        }
        return new ImportResultDto(processed, imported, skipped, errors);
    }

    private String escape(String s) {
        if (s.contains(",") || s.contains("\"")) return "\"" + s.replace("\"", "\"\"") + "\"";
        return s;
    }

    private String[] parseLine(String line) {
        List<String> tokens = new ArrayList<>();
        boolean inQuotes = false;
        StringBuilder cur = new StringBuilder();
        for (char c : line.toCharArray()) {
            if (c == '"') { inQuotes = !inQuotes; }
            else if (c == ',' && !inQuotes) { tokens.add(cur.toString()); cur = new StringBuilder(); }
            else { cur.append(c); }
        }
        tokens.add(cur.toString());
        return tokens.toArray(new String[0]);
    }
}
