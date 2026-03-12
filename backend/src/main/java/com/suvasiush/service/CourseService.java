package com.suvasiush.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.suvasiush.dto.SubmitAnswerRequest;
import com.suvasiush.model.*;
import com.suvasiush.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDate;
import java.util.*;

@Service
public class CourseService {

    @Autowired private CourseRepository courseRepository;
    @Autowired private QuestionRepository questionRepository;
    @Autowired private SubmissionRepository submissionRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private LeaderboardRepository leaderboardRepository;
    @Autowired private AchievementRepository achievementRepository;
    @Autowired private UserAchievementRepository userAchievementRepository;

    @Value("${learning.engine.url}")
    private String learningEngineUrl;

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    public List<Course> getAllCourses() {
        return courseRepository.findAll();
    }

    public List<Map<String, Object>> getQuestionsForCourse(Long courseId) {
        List<Question> questions = questionRepository.findByCourseId(courseId);
        return questions.stream().map(q -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", q.getId());
            m.put("courseId", q.getCourse().getId());
            m.put("difficulty", q.getDifficulty());
            m.put("questionText", q.getQuestionText());
            m.put("type", q.getType());
            m.put("options", parseJson(q.getOptions()));
            m.put("hints", parseJson(q.getHints()));
            return m;
        }).toList();
    }

    @Transactional
    public Map<String, Object> submitAnswer(String username, SubmitAnswerRequest req) {
        User user = userRepository.findByUsername(username).orElseThrow();
        Question question = questionRepository.findById(req.getQuestionId())
                .orElseThrow(() -> new RuntimeException("Question not found"));

        boolean isCorrect = evaluateAnswer(req, question);
        int pointsEarned = isCorrect ? pointsForDifficulty(question.getDifficulty()) : 0;

        Submission submission = Submission.builder()
                .user(user)
                .question(question)
                .answer(req.getAnswer())
                .isCorrect(isCorrect)
                .pointsEarned(pointsEarned)
                .build();
        submissionRepository.save(submission);

        if (isCorrect) {
            user.setPoints(user.getPoints() + pointsEarned);
            user.setLevel(calculateLevel(user.getPoints()));

            // Streak logic
            LocalDate today = LocalDate.now();
            if (user.getLastActivityDate() == null || user.getLastActivityDate().isBefore(today.minusDays(1))) {
                user.setStreak(1);
            } else if (user.getLastActivityDate().isBefore(today)) {
                user.setStreak(user.getStreak() + 1);
            }
            user.setLastActivityDate(today);
            userRepository.save(user);

            // Update leaderboard
            leaderboardRepository.findByUserId(user.getId()).ifPresent(lb -> {
                lb.setScore(lb.getScore() + pointsEarned);
                lb.setWeeklyScore(lb.getWeeklyScore() + pointsEarned);
                leaderboardRepository.save(lb);
            });

            // Check achievements
            checkAndAwardAchievements(user);
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("isCorrect", isCorrect);
        result.put("pointsEarned", pointsEarned);
        result.put("totalPoints", user.getPoints());
        result.put("level", user.getLevel());
        result.put("streak", user.getStreak());
        result.put("feedback", isCorrect ? "Correct! Well done!" : "Not quite. Try again!");
        return result;
    }

    private boolean evaluateAnswer(SubmitAnswerRequest req, Question question) {
        if (question.getType() == Question.QuestionType.multiple_choice
                || question.getType() == Question.QuestionType.fill_blank) {
            return req.getAnswer().trim().equalsIgnoreCase(question.getCorrectAnswer().trim());
        }

        // Call learning engine for code evaluation
        try {
            Map<String, Object> payload = new HashMap<>();
            payload.put("code", req.getAnswer());
            payload.put("question_id", question.getId());
            payload.put("language", req.getLanguage() != null ? req.getLanguage() : "python");
            payload.put("question_type", question.getType().name());
            payload.put("correct_answer", question.getCorrectAnswer());

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(payload, headers);

            ResponseEntity<Map> response = restTemplate.postForEntity(
                    learningEngineUrl + "/evaluate", entity, Map.class);

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                Object isCorrect = response.getBody().get("is_correct");
                return Boolean.TRUE.equals(isCorrect);
            }
        } catch (Exception e) {
            // Fallback: direct string comparison
            return req.getAnswer().trim().equals(question.getCorrectAnswer().trim());
        }
        return false;
    }

    private int pointsForDifficulty(Question.Difficulty difficulty) {
        return switch (difficulty) {
            case easy -> 10;
            case medium -> 20;
            case hard -> 50;
        };
    }

    private int calculateLevel(int points) {
        if (points < 100) return 1;
        if (points < 300) return 2;
        if (points < 600) return 3;
        if (points < 1000) return 4;
        if (points < 1500) return 5;
        return 6 + (points - 1500) / 500;
    }

    private void checkAndAwardAchievements(User user) {
        List<Achievement> all = achievementRepository.findAll();
        long correctCount = submissionRepository.countByUserIdAndIsCorrect(user.getId(), true);

        for (Achievement a : all) {
            if (userAchievementRepository.existsByUserIdAndAchievementId(user.getId(), a.getId())) {
                continue;
            }
            boolean earned = switch (a.getConditionType()) {
                case "first_correct" -> correctCount >= 1;
                case "total_points" -> user.getPoints() >= a.getPointsRequired();
                case "streak_7" -> user.getStreak() >= 7;
                case "questions_10" -> correctCount >= 10;
                default -> false;
            };
            if (earned) {
                UserAchievement ua = UserAchievement.builder()
                        .user(user).achievement(a).build();
                userAchievementRepository.save(ua);
            }
        }
    }

    private Object parseJson(String json) {
        if (json == null) return null;
        try {
            return objectMapper.readValue(json, new TypeReference<Object>() {});
        } catch (Exception e) {
            return json;
        }
    }
}
