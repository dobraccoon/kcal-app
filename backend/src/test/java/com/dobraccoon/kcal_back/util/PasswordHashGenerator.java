package com.dobraccoon.kcal_back.util;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

public class PasswordHashGenerator {
    public static void main(String[] args) {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        System.out.println("user1password: " + encoder.encode("user1password"));
        System.out.println("user2password: " + encoder.encode("user2password"));
    }
}

