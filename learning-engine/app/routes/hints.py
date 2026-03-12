from fastapi import APIRouter
from app.models import HintRequest, HintResponse, DifficultyRequest, DifficultyResponse
from app.hint_generator import get_hints_for_attempt
from app.difficulty import recommend_difficulty

router = APIRouter()


@router.post("/hints", response_model=HintResponse)
def get_hints(request: HintRequest) -> HintResponse:
    hints = get_hints_for_attempt(
        available_hints=request.available_hints,
        attempt_count=request.attempt_count,
        error_message=None,
    )
    return HintResponse(hints=hints)


@router.get("/difficulty/{user_id}", response_model=DifficultyResponse)
def get_difficulty(user_id: int) -> DifficultyResponse:
    # Without recent_scores query param, return default
    result = recommend_difficulty([])
    return DifficultyResponse(**result)


@router.post("/difficulty", response_model=DifficultyResponse)
def post_difficulty(request: DifficultyRequest) -> DifficultyResponse:
    result = recommend_difficulty(request.recent_scores)
    return DifficultyResponse(**result)
