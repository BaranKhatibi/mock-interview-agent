# Mock Interview Agent

A small Python application that generates a personalized mock interview using an LLM.

## Features

- Reads a resume and a job description from text files.
- Generates exactly five relevant questions using an LLM.
- Probes claimed skills and experience through practical questions.
- Displays a live three-minute countdown for each answer.
- Automatically advances after time expires and collects submitted or partial answers.

## Project structure

    mock-interview-agent/
    |-- main.py              # Entry point and interview loop
    |-- agent.py             # LLM connection and question generation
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

Resume + Job Description -> LLM -> 5 Questions -> Timed Interview -> Answers and Response Times

## Current limitations

The current terminal countdown uses Windows keyboard input and accepts single-line answers. Question difficulty is guided by the prompt, not guaranteed. The agent probes claimed experience, but does not independently verify a resume or make hiring decisions. Answers are kept in memory.

## Roadmap

- Backend API
- Web dashboard with a real countdown
- Persistent interview sessions
- Answer evaluation and candidate feedback
