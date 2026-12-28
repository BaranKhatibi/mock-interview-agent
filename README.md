# Mock Interview Agent

An AI-powered mock interview app that generates personalized interview questions based on your resume and a job description, then evaluates your answers.

## Features

- Five tailored interview questions
- Three-minute timer per question
- AI-generated scores and feedback
- Browser-based chat interface
- FastAPI backend with Swagger documentation

## Tech Stack

Python · FastAPI · Uvicorn · OpenAI SDK · HTML · CSS · JavaScript

## Getting Started

Clone the repository:

```bash
git clone https://github.com/BaranKhatibi/mock-interview-agent.git
cd mock-interview-agent
```

Create a virtual environment and activate it (Windows PowerShell):

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
```

On macOS/Linux, use `python3 -m venv venv` and `source venv/bin/activate` instead.

Install dependencies:

```bash
python -m pip install -r requirements.txt
```

Copy `.env.example` to `.env` and configure your API credentials:

```dotenv
OPENAI_API_KEY=your_api_key
OPENAI_MODEL=gpt-4o-mini
OPENAI_BASE_URL=
```

Leave `OPENAI_BASE_URL` empty for OpenAI, or use your compatible provider's endpoint. Never commit your `.env` file.

Start the server:

```bash
python -m uvicorn backend:app --reload
```

- **Interview:** http://127.0.0.1:8000/interview/
- **API documentation:** http://127.0.0.1:8000/docs

## How It Works

```mermaid
flowchart LR
    A[Frontend] --> B[FastAPI]
    B --> C[Interview Agent]
    C --> D[LLM]
```

Add your resume and job description, answer five questions, and receive personalized feedback.

Currently supports pasted text and TXT files. Documents and answers are sent to your configured LLM provider; API charges may apply.
