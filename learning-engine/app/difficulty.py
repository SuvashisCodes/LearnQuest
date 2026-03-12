from typing import List


def calculate_average(scores: List[float]) -> float:
    if not scores:
        return 50.0
    return sum(scores) / len(scores)


def recommend_difficulty(recent_scores: List[float]) -> dict:
    avg = calculate_average(recent_scores)

    if avg > 80.0:
        difficulty = "hard"
        message = f"You're doing great (avg {avg:.1f}%)! Time for a harder challenge."
    elif avg < 50.0:
        difficulty = "easy"
        message = f"Keep practicing (avg {avg:.1f}%). Let's reinforce the basics."
    else:
        difficulty = "medium"
        message = f"Solid progress (avg {avg:.1f}%). Keep up with medium challenges."

    return {
        "recommended_difficulty": difficulty,
        "average_score": round(avg, 2),
        "message": message,
    }
