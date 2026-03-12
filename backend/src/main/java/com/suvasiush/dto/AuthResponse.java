package com.suvasiush.dto;

import lombok.*;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class AuthResponse {
    private String token;
    private String username;
    private Long userId;
    private Integer points;
    private Integer level;
}
