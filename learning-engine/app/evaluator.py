import subprocess
import tempfile
import os
import re
from typing import List, Optional
from app.models import TestCase


def _normalize(text: str) -> str:
    return text.strip().lower()


def evaluate_multiple_choice(user_answer: str, correct_answer: str) -> dict:
    correct = _normalize(user_answer) == _normalize(correct_answer)
    return {
        "is_correct": correct,
        "score": 100.0 if correct else 0.0,
        "feedback": "Correct answer!" if correct else f"Incorrect. The correct answer is: {correct_answer}",
        "stdout": None,
        "stderr": None,
    }


def evaluate_fill_blank(user_answer: str, correct_answer: str) -> dict:
    correct = _normalize(user_answer) == _normalize(correct_answer)
    return {
        "is_correct": correct,
        "score": 100.0 if correct else 0.0,
        "feedback": "Correct!" if correct else f"Not quite. Expected: {correct_answer}",
        "stdout": None,
        "stderr": None,
    }


def run_python_code(code: str, stdin_input: Optional[str] = None, timeout: int = 5) -> dict:
    with tempfile.NamedTemporaryFile(suffix=".py", mode="w", delete=False) as f:
        f.write(code)
        fname = f.name
    try:
        result = subprocess.run(
            ["python3", fname],
            input=stdin_input or "",
            capture_output=True,
            text=True,
            timeout=timeout,
        )
        return {
            "stdout": result.stdout,
            "stderr": result.stderr,
            "returncode": result.returncode,
        }
    except subprocess.TimeoutExpired:
        return {"stdout": "", "stderr": "Execution timed out (5s limit).", "returncode": -1}
    except Exception as e:
        return {"stdout": "", "stderr": str(e), "returncode": -1}
    finally:
        os.unlink(fname)


def run_java_code(code: str, stdin_input: Optional[str] = None, timeout: int = 10) -> dict:
    # Extract class name from code
    match = re.search(r'public\s+class\s+(\w+)', code)
    class_name = match.group(1) if match else "Solution"

    with tempfile.TemporaryDirectory() as tmpdir:
        src_file = os.path.join(tmpdir, f"{class_name}.java")
        with open(src_file, "w") as f:
            f.write(code)

        compile_result = subprocess.run(
            ["javac", src_file],
            capture_output=True,
            text=True,
            timeout=30,
        )
        if compile_result.returncode != 0:
            return {"stdout": "", "stderr": compile_result.stderr, "returncode": compile_result.returncode}

        try:
            run_result = subprocess.run(
                ["java", "-cp", tmpdir, class_name],
                input=stdin_input or "",
                capture_output=True,
                text=True,
                timeout=timeout,
            )
            return {
                "stdout": run_result.stdout,
                "stderr": run_result.stderr,
                "returncode": run_result.returncode,
            }
        except subprocess.TimeoutExpired:
            return {"stdout": "", "stderr": "Execution timed out (10s limit).", "returncode": -1}
        except FileNotFoundError:
            return {"stdout": "", "stderr": "Java runtime not found on server.", "returncode": -1}


def evaluate_coding(
    code: str,
    language: str,
    test_cases: Optional[List[TestCase]],
    correct_answer: Optional[str],
) -> dict:
    if not test_cases:
        # Fall back to direct answer comparison or simple execution
        if correct_answer:
            run_fn = run_python_code if language == "python" else run_java_code
            result = run_fn(code)
            output = result["stdout"].strip()
            correct_stripped = correct_answer.strip()
            is_correct = output == correct_stripped or _normalize(output) == _normalize(correct_stripped)
            return {
                "is_correct": is_correct,
                "score": 100.0 if is_correct else 0.0,
                "feedback": "All tests passed!" if is_correct else f"Output did not match. Got: {output!r}",
                "stdout": result["stdout"],
                "stderr": result["stderr"],
            }
        # No test cases and no correct_answer: just check it runs without error
        run_fn = run_python_code if language == "python" else run_java_code
        result = run_fn(code)
        has_error = bool(result["stderr"]) or result["returncode"] != 0
        return {
            "is_correct": not has_error,
            "score": 0.0 if has_error else 80.0,
            "feedback": result["stderr"] if has_error else "Code ran successfully.",
            "stdout": result["stdout"],
            "stderr": result["stderr"],
        }

    run_fn = run_python_code if language == "python" else run_java_code
    passed = 0
    feedback_lines = []
    last_stdout = ""
    last_stderr = ""

    for i, tc in enumerate(test_cases, 1):
        result = run_fn(code, stdin_input=tc.input)
        last_stdout = result["stdout"]
        last_stderr = result["stderr"]

        if result["returncode"] != 0 or result["stderr"]:
            feedback_lines.append(f"Test {i}: Runtime error - {result['stderr'][:200]}")
            continue

        actual = result["stdout"].strip()
        expected = tc.expected_output.strip()
        if actual == expected:
            passed += 1
            feedback_lines.append(f"Test {i}: Passed ✓")
        else:
            feedback_lines.append(f"Test {i}: Failed ✗ (expected {expected!r}, got {actual!r})")

    total = len(test_cases)
    score = (passed / total) * 100 if total > 0 else 0.0
    is_correct = passed == total

    return {
        "is_correct": is_correct,
        "score": round(score, 2),
        "feedback": "\n".join(feedback_lines),
        "stdout": last_stdout,
        "stderr": last_stderr,
    }
