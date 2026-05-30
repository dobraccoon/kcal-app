package com.kcal.dto.meal;

import java.util.List;

public record ImportResultDto(
        int rowsProcessed,
        int imported,
        int skipped,
        List<String> errors
) {}
