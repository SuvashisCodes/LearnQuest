package com.suvasiush.service;

import com.suvasiush.model.*;
import com.suvasiush.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class UserService {

    @Autowired private UserRepository userRepository;
    @Autowired private SubmissionRepository submissionRepository;
    @Autowired private UserAchievementRepository userAchievementRepository;
    @Autowired private AchievementRepository achievementRepository;

    public Map<String, Object> getProfile(String username) {
        User user = userRepository.findByUsername(username).orElseThrow();
        long totalSubmissions = submissionRepository.countByUserId(user.getId());
        long correctSubmissions = submissionRepository.countByUserIdAndIsCorrect(user.getId(), true);

        Map<String, Object> profile = new LinkedHashMap<>();
        profile.put("id", user.getId());
        profile.put("username", user.getUsername());
        profile.put("email", user.getEmail());
        profile.put("points", user.getPoints());
        profile.put("level", user.getLevel());
        profile.put("streak", user.getStreak());
        profile.put("totalSubmissions", totalSubmissions);
        profile.put("correctSubmissions", correctSubmissions);
        profile.put("createdAt", user.getCreatedAt());
        return profile;
    }

    public Map<String, Object> getUserProgress(String username) {
        User user = userRepository.findByUsername(username).orElseThrow();
        List<Submission> recentSubmissions =
                submissionRepository.findByUserIdOrderBySubmittedAtDesc(user.getId())
                        .stream().limit(10).toList();

        List<UserAchievement> earnedAchievements =
                userAchievementRepository.findByUserId(user.getId());

        Map<String, Object> progress = new LinkedHashMap<>();
        progress.put("points", user.getPoints());
        progress.put("level", user.getLevel());
        progress.put("streak", user.getStreak());
        progress.put("recentSubmissions", recentSubmissions.stream().map(s -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", s.getId());
            m.put("questionId", s.getQuestion().getId());
            m.put("isCorrect", s.getIsCorrect());
            m.put("pointsEarned", s.getPointsEarned());
            m.put("submittedAt", s.getSubmittedAt());
            return m;
        }).toList());
        progress.put("achievements", earnedAchievements.stream().map(ua -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("name", ua.getAchievement().getName());
            m.put("badgeIcon", ua.getAchievement().getBadgeIcon());
            m.put("earnedAt", ua.getEarnedAt());
            return m;
        }).toList());
        return progress;
    }
}
