from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles

from agent import generate_questions, evaluate_answers

app = FastAPI(title="Mock Interview Agent")


def home():
    return {"message": "Mock Interview API is running"}


def create_questions(request: dict):
    resume = request.get("resume", "")
    job_description = request.get("job_description", "")

    if not isinstance(resume, str) or not isinstance(job_description, str):
        raise HTTPException(status_code=400, detail="Documents must be text.")

    if not resume.strip() or not job_description.strip():
        raise HTTPException(status_code=400, detail="Both documents are required.")

    questions = generate_questions(resume, job_description)

    return {"questions": questions}


def evaluate_interview(request: dict):
    resume = request.get("resume", "")
    job_description = request.get("job_description", "")
    answers = request.get("answers", [])

    if not isinstance(resume, str) or not isinstance(job_description, str):
        raise HTTPException(status_code=400, detail="Documents must be text.")

    if not resume.strip() or not job_description.strip():
        raise HTTPException(status_code=400, detail="Both documents are required.")

    if not isinstance(answers, list) or len(answers) != 5:
        raise HTTPException(status_code=400, detail="Five answers are required.")

    for answer in answers:
        if not isinstance(answer, dict):
            raise HTTPException(status_code=400, detail="Each answer must be an object.")
        if not isinstance(answer.get("question"), str) or not isinstance(answer.get("answer"), str):
            raise HTTPException(status_code=400, detail="Each answer needs question and answer text.")

    evaluations = evaluate_answers(resume, job_description, answers)

    overall_score = sum(item["score"] for item in evaluations) / len(evaluations)

    return {
        "evaluations": evaluations,
        "overall_score": round(overall_score, 1),
    }


# Connect each URL to its Python function.
app.add_api_route("/", home, methods=["GET"])
app.add_api_route("/api/questions", create_questions, methods=["POST"])
app.add_api_route("/api/evaluate", evaluate_interview, methods=["POST"])

# Serve the frontend from the same server as the API.
app.mount("/interview", StaticFiles(directory=Path(__file__).parent / "frontend", html=True), name="frontend")
