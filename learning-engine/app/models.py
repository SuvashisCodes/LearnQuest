from pydantic import BaseModel
from typing import List, Optional


class TestCase(BaseModel):
    input: Optional[str] = None
    expected_output: str


class EvaluationRequest(BaseModel):
    code: str
    question_id: int
    language: str = "python"
    test_cases: Optional[List[TestCase]] = None
    question_type: str = "coding"
    correct_answer: Optional[str] = None


class EvaluationResponse(BaseModel):
    is_correct: bool
    score: float
    feedback: str
    hints: Optional[List[str]] = None
    stdout: Optional[str] = None
    stderr: Optional[str] = None


class HintRequest(BaseModel):
    question_id: int
    question_text: str
    user_code: Optional[str] = None
    attempt_count: int = 0
    available_hints: Optional[List[str]] = None


class HintResponse(BaseModel):
    hints: List[str]


class DifficultyRequest(BaseModel):
    user_id: int
    recent_scores: List[float]


class DifficultyResponse(BaseModel):
    recommended_difficulty: str
    average_score: float
    message: str
