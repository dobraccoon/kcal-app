package com.kcal.dto.auth;

public record AuthResponse(String token, UserDto user) {
    public record UserDto(Long id, String email) {}
}
