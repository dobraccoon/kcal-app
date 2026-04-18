package com.kcal.service;

import com.kcal.dto.auth.AuthResponse;
import com.kcal.dto.auth.LoginRequest;
import com.kcal.dto.auth.RegisterRequest;
import com.kcal.entity.User;
import com.kcal.entity.UserProfile;
import com.kcal.repository.UserProfileRepository;
import com.kcal.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final UserProfileRepository profileRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authManager;

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        if (userRepository.existsByEmail(req.email())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already registered");
        }
        User user = userRepository.save(User.builder()
                .email(req.email())
                .password(passwordEncoder.encode(req.password()))
                .build());
        profileRepository.save(UserProfile.builder().user(user).build());
        String token = jwtService.generateToken(user);
        return new AuthResponse(token, new AuthResponse.UserDto(user.getId(), user.getEmail()));
    }

    public AuthResponse login(LoginRequest req) {
        authManager.authenticate(new UsernamePasswordAuthenticationToken(req.email(), req.password()));
        User user = userRepository.findByEmail(req.email())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        String token = jwtService.generateToken(user);
        return new AuthResponse(token, new AuthResponse.UserDto(user.getId(), user.getEmail()));
    }
}
