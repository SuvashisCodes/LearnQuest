package com.suvasiush.controller;

import com.suvasiush.service.LeaderboardService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@CrossOrigin(origins = "*")
public class LeaderboardController {

    @Autowired
    private LeaderboardService leaderboardService;

    @GetMapping("/leaderboard")
    public ResponseEntity<?> getLeaderboard(@RequestParam(defaultValue = "global") String type) {
        if ("weekly".equalsIgnoreCase(type)) {
            return ResponseEntity.ok(Map.of("type", "weekly", "entries", leaderboardService.getWeeklyLeaderboard()));
        }
        return ResponseEntity.ok(Map.of("type", "global", "entries", leaderboardService.getGlobalLeaderboard()));
    }
}
