package com.suvasiush.service;

import com.suvasiush.model.Leaderboard;
import com.suvasiush.repository.LeaderboardRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class LeaderboardService {

    @Autowired private LeaderboardRepository leaderboardRepository;

    public List<Map<String, Object>> getGlobalLeaderboard() {
        return leaderboardRepository.findTop20ByOrderByScoreDesc()
                .stream().map(this::toMap).toList();
    }

    public List<Map<String, Object>> getWeeklyLeaderboard() {
        return leaderboardRepository.findTop20ByOrderByWeeklyScoreDesc()
                .stream().map(lb -> {
                    Map<String, Object> m = toMap(lb);
                    m.put("score", lb.getWeeklyScore());
                    return m;
                }).toList();
    }

    private Map<String, Object> toMap(Leaderboard lb) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("userId", lb.getUser().getId());
        m.put("username", lb.getUser().getUsername());
        m.put("score", lb.getScore());
        m.put("weeklyScore", lb.getWeeklyScore());
        m.put("level", lb.getUser().getLevel());
        return m;
    }
}
