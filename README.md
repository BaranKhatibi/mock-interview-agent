# Mock Interview Agent

A small Python application that generates a personalized mock interview using an LLM.

## Features

- Reads a resume and a job description from text files.
- Generates exactly five relevant questions using an LLM.
- Probes claimed skills and experience through practical questions.
- Displays a live three-minute countdown for each answer.
- Automatically advances after time expires and collects submitted or partial answers.
- Scores every answer from 1 to 10 and provides constructive feedback.

## Project structure

    mock-interview-agent/
    |-- main.py              # Entry point and interview loop
    |-- agent.py             # LLM question generation and evaluation
    |-- prompts.py           # System and user prompts
    |-- timer.py             # Timed terminal input
    |-- resume.txt           # Sample resume
    |-- job_description.txt  # Sample job description
    |-- requirements.txt
    |-- .env.example

## Getting started

### 1. Create a virtual environment and install dependencies

On Windows (PowerShell):

```powershell
python -m venv venv
.\venv\Scripts\python.exe -m pip install -r requirements.txt
```

### 2. Configure environment variables

```powershell
Copy-Item .env.example .env
```

Edit .env:

```env
OPENAI_API_KEY=your_api_key
OPENAI_MODEL=gpt-4o-mini
OPENAI_BASE_URL=
```

Leave OPENAI_BASE_URL empty for OpenAI, or use your provider's OpenAI-compatible API endpoint. Never commit your real .env file.

### 3. Run the application

```powershell
.\venv\Scripts\python.exe main.py
```

Edit resume.txt and job_description.txt to test different candidates and jobs. Do not commit real resumes containing personal information.

## Architecture

Resume + Job Description -> LLM -> 5 Questions -> Timed Interview -> Answers and Response Times -> LLM Evaluation -> Scores and Feedback

## Scoring rubric (1-10)

The agent evaluates each answer on technical correctness, relevance, reasoning,
completeness, and specificity. The overall interview score is the arithmetic
mean of all five answer scores. Answer quality and timing are reported separately.

| Score | Meaning |
| --- | --- |
| 1 | No relevant answer, or fundamentally incorrect. |
| 2 | Very limited understanding with serious errors. |
| 3 | Some relevant knowledge, but major gaps in understanding. |
| 4 | Partially correct, with important concepts or details missing. |
| 5 | Adequate basic answer, but limited explanation or specificity. |
| 6 | Mostly correct and relevant, with some meaningful omissions. |
| 7 | Solid answer showing practical understanding and clear reasoning. |
| 8 | Strong, accurate and specific answer with only minor gaps. |
| 9 | Excellent answer with precise reasoning and relevant concrete examples. |
| 10 | Exceptional answer: accurate, concise, complete for the question, and well supported. |

Scores provide practice feedback, not proof of resume authenticity or a hiring recommendation.
The model is instructed to assess each answer within the scope of its question.
## Current limitations

The current terminal countdown uses Windows keyboard input and accepts single-line answers. Question difficulty is guided by the prompt, not guaranteed. The agent probes claimed experience, but does not independently verify a resume or make hiring decisions. Answers are kept in memory.

## Roadmap

- Backend API
- Web dashboard with a real countdown
- Persistent interview sessions
- More detailed feedback and practice recommendations


## Backend API

Install dependencies using the project's virtual environment:

```powershell
.\venv\Scripts\python.exe -m pip install -r requirements.txt
```

Start the local FastAPI server:

```powershell
.\venv\Scripts\python.exe -m uvicorn backend:app --reload
```

Open http://127.0.0.1:8000/docs to test the API interactively.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | / | Check that the backend is running |
| POST | /api/questions | Accept resume and job description text and generate five questions |
| POST | /api/evaluate | Accept the documents and five question-answer pairs and return scores and feedback |

Open http://127.0.0.1:8000/interview/ to use the connected frontend. It calls both API endpoints from the same server. Add resume and job description text or TXT files, or try a sample interview with the LLM.
PDF and image extraction are not implemented yet.
