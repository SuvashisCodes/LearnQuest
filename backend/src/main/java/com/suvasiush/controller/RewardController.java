package com.suvasiush.controller;

import com.suvasiush.dto.RedeemRewardRequest;
import com.suvasiush.service.RewardService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@CrossOrigin(origins = "*")
public class RewardController {

    @Autowired
    private RewardService rewardService;

    @GetMapping("/rewards")
    public ResponseEntity<?> getRewards() {
        return ResponseEntity.ok(rewardService.getAllRewards());
    }

    @PostMapping("/redeem-reward")
    public ResponseEntity<?> redeemReward(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody RedeemRewardRequest request) {
        try {
            Map<String, Object> result = rewardService.redeemReward(userDetails.getUsername(), request);
            return ResponseEntity.ok(result);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
