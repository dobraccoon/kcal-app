package com.kcal.controller;

import com.kcal.dto.meal.ProfileDto;
import com.kcal.dto.meal.ProfileRequest;
import com.kcal.entity.User;
import com.kcal.service.ProfileService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/profile")
@RequiredArgsConstructor
@Tag(name = "Profile")
public class ProfileController {

    private final ProfileService profileService;

    @GetMapping
    @Operation(summary = "Get user profile")
    public ProfileDto get(@AuthenticationPrincipal User user) {
        return profileService.get(user);
    }

    @PutMapping
    @Operation(summary = "Update user profile")
    public ProfileDto update(@AuthenticationPrincipal User user,
                              @Valid @RequestBody ProfileRequest req) {
        return profileService.update(user, req);
    }
}
