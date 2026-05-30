package com.kcal.service;

import com.kcal.dto.meal.ProfileDto;
import com.kcal.dto.meal.ProfileRequest;
import com.kcal.entity.User;
import com.kcal.entity.UserProfile;
import com.kcal.repository.UserProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Service
@RequiredArgsConstructor
public class ProfileService {

    private final UserProfileRepository profileRepository;

    public ProfileDto get(User user) {
        UserProfile profile = profileRepository.findByUserId(user.getId())
                .orElse(UserProfile.builder().user(user).build());
        return toDto(user, profile);
    }

    @Transactional
    public ProfileDto update(User user, ProfileRequest req) {
        UserProfile profile = profileRepository.findByUserId(user.getId())
                .orElse(UserProfile.builder().user(user).build());
        profile.setCalorieLimit(req.calorieLimit());
        profile.setLeanBodyMass(req.leanBodyMass());
        profile.setProteinPerKg(req.proteinPerKg());
        profile.setFatPerKg(req.fatPerKg());
        profile.setCarbsPerKg(req.carbsPerKg());
        if (req.language() != null) profile.setLanguage(req.language());
        return toDto(user, profileRepository.save(profile));
    }

    private ProfileDto toDto(User user, UserProfile p) {
        BigDecimal w = p.getLeanBodyMass();
        BigDecimal proteinGoal = calc(w, p.getProteinPerKg());
        BigDecimal fatGoal = calc(w, p.getFatPerKg());
        BigDecimal carbsGoal = calc(w, p.getCarbsPerKg());
        return new ProfileDto(user.getId(), user.getEmail(), p.getCalorieLimit(),
                w, p.getProteinPerKg(), p.getFatPerKg(), p.getCarbsPerKg(),
                proteinGoal, fatGoal, carbsGoal, p.getLanguage());
    }

    private BigDecimal calc(BigDecimal weight, BigDecimal perKg) {
        if (weight == null || perKg == null) return null;
        return weight.multiply(perKg).setScale(1, RoundingMode.HALF_UP);
    }
}
