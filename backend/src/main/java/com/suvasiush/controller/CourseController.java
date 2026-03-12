package com.suvasiush.controller;

import com.suvasiush.dto.SubmitAnswerRequest;
import com.suvasiush.service.CourseService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@CrossOrigin(origins = "*")
public class CourseController {

    @Autowired
    private CourseService courseService;

    @GetMapping("/courses")
    public ResponseEntity<?> getCourses() {
        return ResponseEntity.ok(courseService.getAllCourses());
    }

    @GetMapping("/course/{id}/questions")
    public ResponseEntity<?> getQuestions(@PathVariable Long id) {
        return ResponseEntity.ok(courseService.getQuestionsForCourse(id));
    }

    @PostMapping("/submit-answer")
    public ResponseEntity<?> submitAnswer(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody SubmitAnswerRequest request) {
        try {
            Map<String, Object> result = courseService.submitAnswer(userDetails.getUsername(), request);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
