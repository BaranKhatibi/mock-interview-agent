import json
import os

from dotenv import load_dotenv
from openai import OpenAI

from prompts import SYSTEM_PROMPT, USER_PROMPT


def generate_questions(resume, job_description):
    load_dotenv()

    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise ValueError("Set OPENAI_API_KEY in your .env file.")

    client = OpenAI(
        api_key=api_key,
        base_url=os.getenv("OPENAI_BASE_URL") or None,
    )

    messages = [
        {"role": "system", "content": SYSTEM_PROMPT},
        {
            "role": "user",
            "content": USER_PROMPT.format(
                resume=resume,
                job_description=job_description,
            ),
        },
    ]

    response = client.chat.completions.create(
        model=os.getenv("OPENAI_MODEL") or "gpt-4o-mini",
        messages=messages,
    )

    content = (response.choices[0].message.content or "").strip()

    if content.startswith("```") and content.endswith("```"):
        content = "\n".join(content.splitlines()[1:-1])

    questions = json.loads(content)["questions"]

    if (
        not isinstance(questions, list)
        or len(questions) != 5
        or not all(isinstance(q, str) and q.strip() for q in questions)
    ):
        raise ValueError("The agent must generate exactly five valid questions.")

    return questions
