package com.dobraccoon.kcal_back.service;

import com.dobraccoon.kcal_back.dto.AuthResponseDto;
import com.dobraccoon.kcal_back.dto.LoginRequestDto;
import com.dobraccoon.kcal_back.dto.RegisterRequestDto;
import com.dobraccoon.kcal_back.entity.User;
import com.dobraccoon.kcal_back.exception.ResourceNotFoundException;
import com.dobraccoon.kcal_back.repository.UserRepository;
import com.dobraccoon.kcal_back.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final UserInitializationService userInitializationService;

    @Transactional
    public AuthResponseDto register(RegisterRequestDto request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new IllegalArgumentException("Пользователь с таким именем уже существует");
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Пользователь с таким email уже существует");
        }

        User user = User.builder()
                .username(request.getUsername())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .build();

        User savedUser = userRepository.save(user);
        
        // Инициализация данных для нового пользователя: продукты и приемы пищи
        userInitializationService.initializeUserData(savedUser);
        
        String token = jwtUtil.generateToken(savedUser.getId(), savedUser.getUsername());

        return AuthResponseDto.builder()
                .token(token)
                .userId(savedUser.getId())
                .username(savedUser.getUsername())
                .build();
    }

    public AuthResponseDto login(LoginRequestDto request) {
        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new ResourceNotFoundException("Неверное имя пользователя или пароль"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new IllegalArgumentException("Неверное имя пользователя или пароль");
        }

        String token = jwtUtil.generateToken(user.getId(), user.getUsername());

        return AuthResponseDto.builder()
                .token(token)
                .userId(user.getId())
                .username(user.getUsername())
                .build();
    }
}

