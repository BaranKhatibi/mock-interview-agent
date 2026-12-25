# Mock Interview Agent

A small Python application that generates a personalized mock interview using an LLM.

## Features

- Accepts a resume and a job description as text.
- Generates exactly five relevant interview questions.
- Probes claimed skills and experience with practical questions.
- Gives the candidate a three-minute target for each answer and records response times.
- Collects answers in memory for future evaluation and backend integration.

## Getting started

### 1. Install dependencies

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

### 2. Configure environment variables

Copy the example configuration:

```powershell
Copy-Item .env.example .env
```

Add your API key and preferred model in .env:

```env
OPENAI_API_KEY=your_api_key
OPENAI_MODEL=gpt-4o-mini
OPENAI_BASE_URL=
```

Leave OPENAI_BASE_URL empty for OpenAI, or use your provider's OpenAI-compatible API endpoint. Never commit your real .env file.

### 3. Run the application

```powershell
python main.py
```

Edit the resume and job_description strings in main.py to test different candidates and jobs.

## Architecture

Resume + Job Description -> LLM -> 5 Questions -> Interview Loop -> Answers and Response Times

## Current limitations

This is the initial command-line prototype. The three-minute limit is measured after each submitted answer; it does not forcibly interrupt terminal input. Question difficulty is guided by the prompt, not guaranteed. The agent probes claimed experience, but does not independently verify a resume or make hiring decisions.

## Roadmap

- Backend API
- Web dashboard with a real countdown
- Persistent interview sessions
- Answer evaluation and candidate feedback
