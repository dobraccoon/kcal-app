package com.kcal.controller;

import com.kcal.dto.meal.ImportResultDto;
import com.kcal.entity.User;
import com.kcal.service.CsvService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@Tag(name = "Export / Import")
public class ExportImportController {

    private final CsvService csvService;

    @GetMapping("/export/csv")
    @Operation(summary = "Export meals as CSV. Optional ?from=&to= (YYYY-MM-DD)")
    public ResponseEntity<String> exportCsv(
            @AuthenticationPrincipal User user,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        String csv = csvService.exportCsv(user, from, to);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"kcal-export.csv\"")
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(csv);
    }

    @PostMapping(value = "/import/csv", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Import meals from CSV file")
    public ImportResultDto importCsv(@AuthenticationPrincipal User user,
                                      @RequestPart("file") MultipartFile file) {
        return csvService.importCsv(user, file);
    }
}
