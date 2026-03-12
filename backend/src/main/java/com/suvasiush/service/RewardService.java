package com.suvasiush.service;

import com.suvasiush.dto.RedeemRewardRequest;
import com.suvasiush.model.*;
import com.suvasiush.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
public class RewardService {

    @Autowired private RewardRepository rewardRepository;
    @Autowired private RedemptionRepository redemptionRepository;
    @Autowired private UserRepository userRepository;

    public List<Reward> getAllRewards() {
        return rewardRepository.findAll();
    }

    @Transactional
    public Map<String, Object> redeemReward(String username, RedeemRewardRequest req) {
        User user = userRepository.findByUsername(username).orElseThrow();
        Reward reward = rewardRepository.findById(req.getRewardId())
                .orElseThrow(() -> new RuntimeException("Reward not found"));

        if (reward.getStock() <= 0) {
            throw new RuntimeException("This reward is out of stock");
        }
        if (user.getPoints() < reward.getPointsRequired()) {
            throw new RuntimeException("Not enough points. You need " +
                    reward.getPointsRequired() + " but have " + user.getPoints());
        }

        user.setPoints(user.getPoints() - reward.getPointsRequired());
        userRepository.save(user);

        reward.setStock(reward.getStock() - 1);
        rewardRepository.save(reward);

        Redemption redemption = Redemption.builder().user(user).reward(reward).build();
        redemptionRepository.save(redemption);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("message", "Successfully redeemed: " + reward.getName());
        result.put("remainingPoints", user.getPoints());
        result.put("rewardName", reward.getName());
        return result;
    }
}
