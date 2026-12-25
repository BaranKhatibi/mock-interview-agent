import json
import os

from dotenv import load_dotenv
from openai import OpenAI

from prompts import (
    SYSTEM_PROMPT,
    USER_PROMPT,
    EVALUATION_PROMPT,
    EVALUATION_USER_PROMPT,
)


def request_json(system_prompt, user_prompt):
    load_dotenv()

    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise ValueError("Set OPENAI_API_KEY in your .env file.")

    client = OpenAI(
        api_key=api_key,
        base_url=os.getenv("OPENAI_BASE_URL") or None,
    )

    messages = [
        {"role": "system", "content": system_prompt},
        {"role": "user", "content": user_prompt},
    ]

    response = client.chat.completions.create(
        model=os.getenv("OPENAI_MODEL") or "gpt-4o-mini",
        messages=messages,
    )

    content = (response.choices[0].message.content or "").strip()

    if content.startswith("```") and content.endswith("```"):
        content = "\n".join(content.splitlines()[1:-1])

    return json.loads(content)


def generate_questions(resume, job_description):
    result = request_json(
        SYSTEM_PROMPT,
        USER_PROMPT.format(resume=resume, job_description=job_description),
    )

    questions = result["questions"]

    if (
        not isinstance(questions, list)
        or len(questions) != 5
        or not all(isinstance(q, str) and q.strip() for q in questions)
    ):
        raise ValueError("The agent must generate exactly five valid questions.")

    return questions


def evaluate_answers(resume, job_description, answers):
    question_answer_pairs = [
        {"question": item["question"], "answer": item["answer"]}
        for item in answers
    ]

    result = request_json(
        EVALUATION_PROMPT,
        EVALUATION_USER_PROMPT.format(
            resume=resume,
            job_description=job_description,
            answers=json.dumps(question_answer_pairs, ensure_ascii=False),
        ),
    )

    evaluations = result["evaluations"]

    if not isinstance(evaluations, list) or len(evaluations) != len(answers):
        raise ValueError("The agent must evaluate every answer.")

    for answer, evaluation in zip(answers, evaluations):
        score = evaluation.get("score")
        feedback = evaluation.get("feedback")

        if type(score) is not int or not 1 <= score <= 10:
            raise ValueError("Every score must be an integer from 1 to 10.")

        if not isinstance(feedback, str) or not feedback.strip():
            raise ValueError("Every evaluation must include feedback.")

        if not answer["answer"].strip():
            evaluation["score"] = 1
            evaluation["feedback"] = "No answer was provided."

    return evaluations
