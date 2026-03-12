from typing import List, Optional


GENERAL_HINTS = {
    "SyntaxError": "Check your syntax carefully — missing colons, parentheses, or incorrect indentation.",
    "NameError": "Make sure all variables and functions are defined before you use them.",
    "TypeError": "Check that you are passing the correct data types to functions.",
    "IndexError": "Ensure your list indices are within the valid range (0 to len-1).",
    "timeout": "Your code may have an infinite loop. Check loop termination conditions.",
}


def get_hints_for_attempt(
    available_hints: Optional[List[str]],
    attempt_count: int,
    error_message: Optional[str] = None,
) -> List[str]:
    hints_to_return: List[str] = []

    # Provide a contextual hint based on the error
    if error_message:
        for error_type, hint in GENERAL_HINTS.items():
            if error_type.lower() in error_message.lower():
                hints_to_return.append(hint)
                break

    if not available_hints:
        if not hints_to_return:
            hints_to_return.append("Re-read the problem statement carefully and think about edge cases.")
        return hints_to_return

    # Progressive hint reveal: reveal one more hint per attempt
    reveal_count = min(attempt_count + 1, len(available_hints))
    hints_to_return.extend(available_hints[:reveal_count])

    return hints_to_return


def get_all_hints(available_hints: Optional[List[str]]) -> List[str]:
    if not available_hints:
        return ["Try breaking the problem into smaller steps."]
    return available_hints
