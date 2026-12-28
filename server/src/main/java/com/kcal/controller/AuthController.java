package com.kcal.controller;

import com.kcal.dto.auth.AuthResponse;
import com.kcal.dto.auth.LoginRequest;
import com.kcal.dto.auth.RegisterRequest;
import com.kcal.entity.User;
import com.kcal.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Tag(name = "Auth")
public class AuthController {

    private final AuthService authService;

    @Value("${app.auth.single-user-email:}")
    private String singleUserEmail;

    private void requireAuthEnabled() {
        if (!singleUserEmail.isBlank()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Register a new user")
    public AuthResponse register(@Valid @RequestBody RegisterRequest req) {
        requireAuthEnabled();
        return authService.register(req);
    }

    @PostMapping("/login")
    @Operation(summary = "Login and get JWT")
    public AuthResponse login(@Valid @RequestBody LoginRequest req) {
        requireAuthEnabled();
        return authService.login(req);
    }

    @GetMapping("/me")
    @Operation(summary = "Get current user info")
    public AuthResponse.UserDto me(@AuthenticationPrincipal User user) {
        return new AuthResponse.UserDto(user.getId(), user.getEmail());
    }
}
