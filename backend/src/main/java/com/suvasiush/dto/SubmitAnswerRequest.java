package com.suvasiush.dto;

import lombok.Data;

@Data
public class SubmitAnswerRequest {
    private Long questionId;
    private String answer;
    private String language;
}
