from fastapi import APIRouter
from app.models import EvaluationRequest, EvaluationResponse
from app.evaluator import (
    evaluate_multiple_choice,
    evaluate_fill_blank,
    evaluate_coding,
)

router = APIRouter()


@router.post("", response_model=EvaluationResponse)
def evaluate_answer(request: EvaluationRequest) -> EvaluationResponse:
    if request.question_type in ("multiple_choice",):
        result = evaluate_multiple_choice(request.code, request.correct_answer or "")
    elif request.question_type == "fill_blank":
        result = evaluate_fill_blank(request.code, request.correct_answer or "")
    else:
        result = evaluate_coding(
            code=request.code,
            language=request.language,
            test_cases=request.test_cases,
            correct_answer=request.correct_answer,
        )

    return EvaluationResponse(
        is_correct=result["is_correct"],
        score=result["score"],
        feedback=result["feedback"],
        hints=None,
        stdout=result.get("stdout"),
        stderr=result.get("stderr"),
    )
