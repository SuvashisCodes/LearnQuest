package com.suvasiush.repository;

import com.suvasiush.model.Leaderboard;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface LeaderboardRepository extends JpaRepository<Leaderboard, Long> {
    Optional<Leaderboard> findByUserId(Long userId);
    List<Leaderboard> findTop20ByOrderByScoreDesc();
    List<Leaderboard> findTop20ByOrderByWeeklyScoreDesc();
}
