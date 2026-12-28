# Mock Interview Agent

An AI-powered mock interview application that turns a resume and a job description into a personalized, timed interview. It generates practical questions, collects written answers, and provides constructive feedback and scores using a large language model (LLM).

Built with Python, FastAPI, Uvicorn, the OpenAI Python SDK, and a lightweight HTML/CSS/JavaScript frontend.

## Features

- Generate five tailored questions from a resume and job description.
- Practice in a browser-based chat interface with a three-minute countdown for each question.
- Automatically advance when time expires, preserving any typed answer.
- Receive a score from 1 to 10 and feedback on each answer, plus an overall score.
- Try a sample interview without preparing documents.
- Test the backend independently through interactive Swagger documentation.
- Use OpenAI or a compatible LLM API provider.

## Getting started

### Prerequisites

- Git
- Python 3.10 or newer recommended
- A modern web browser
- An API key from OpenAI or an OpenAI-compatible provider that supports chat completions

### 1. Clone the repository

```bash
git clone https://github.com/BaranKhatibi/mock-interview-agent.git
cd mock-interview-agent
```

### 2. Create a virtual environment and install dependencies

**Windows (PowerShell)**

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

**macOS / Linux**

```bash
python3 -m venv venv
source venv/bin/activate
python -m pip install -r requirements.txt
```

### 3. Configure the LLM provider

Copy the environment variable template to a new `.env` file.

Windows (PowerShell):

```powershell
Copy-Item .env.example .env
```

macOS / Linux:

```bash
cp .env.example .env
```

Open `.env` and set your values:

```dotenv
OPENAI_API_KEY=your_api_key_here
OPENAI_MODEL=gpt-4o-mini
OPENAI_BASE_URL=
```

| Variable | Purpose |
| --- | --- |
| `OPENAI_API_KEY` | Your LLM provider's API key (required). |
| `OPENAI_MODEL` | The model to use; defaults to `gpt-4o-mini`. |
| `OPENAI_BASE_URL` | Optional base URL for an OpenAI-compatible provider. Leave blank for OpenAI. |

Use a model name that your selected provider supports. API requests may incur provider charges, including sample interviews. Never commit your real `.env` or API credentials to GitHub.

### 4. Start the server

From the project directory, with your virtual environment active:

```bash
python -m uvicorn backend:app --reload
```

Keep the terminal running. `--reload` restarts the server when the Python code changes and is intended for local development.

### 5. Open the interview application

Visit **[http://127.0.0.1:8000/interview/](http://127.0.0.1:8000/interview/)** in your browser.

1. Add your resume (paste text or upload a `.txt` file).
2. Add the job description in the same way.
3. Click **Start interview**, or use **Try a sample interview**.
4. Answer each of the five questions within three minutes.
5. Click **Reveal my score** to view the evaluation and feedback.

Do not open `frontend/index.html` directly from your file manager. The frontend is served by FastAPI and communicates with its API on the same origin.

## Architecture

```mermaid
flowchart TD
    A[Browser frontend] -->|POST /api/questions| B[Uvicorn / FastAPI]
    B --> C[Agent: generate questions]
    C --> D[LLM provider]
    D --> C
    C --> B
    B -->|Five questions| A
    A -->|POST /api/evaluate| B
    B --> E[Agent: evaluate answers]
    E --> D
    D --> E
    E --> B
    B -->|Scores and feedback| A
```

The frontend handles user interaction, document input, timers, and answer collection. FastAPI exposes the HTTP endpoints, Uvicorn runs the server, and the agent manages prompts and LLM calls. The browser does not need the API key; credentials stay on the backend.

## API reference

Interactive Swagger UI: **[http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)**

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | Check whether the backend is running. |
| `GET` | `/interview/` | Open the interview frontend. |
| `POST` | `/api/questions` | Generate five questions from a resume and job description. |
| `POST` | `/api/evaluate` | Evaluate five question-answer pairs and return scores and feedback. |

### Generate questions

Open `/api/questions` in Swagger, click **Try it out**, and submit a JSON body such as:

```json
{
  "resume": "Junior Python developer with experience in Flask and AI agents.",
  "job_description": "Seeking a Python developer with REST API and FastAPI experience."
}
```

The response contains a `questions` array with five strings.

### Evaluate answers

Send the same `resume` and `job_description` plus an `answers` array containing exactly five objects. Each object must include `question` and `answer` strings (the frontend also includes timing information). The response contains an `evaluations` array with a numeric `score` and textual `feedback` for each answer, and an `overall_score` field.

## Project structure

```text
mock-interview-agent/
├── backend.py             # FastAPI routes and frontend hosting
├── agent.py               # LLM requests and response validation
├── prompts.py             # Interview prompts and scoring rubric
├── frontend/
│   ├── index.html         # Interview interface
│   ├── styles.css         # Layout and styling
│   └── app.js             # API requests, timers and UI logic
├── main.py                # Optional terminal interview
├── timer.py               # Windows terminal countdown
├── resume.txt             # Sample resume for terminal mode
├── job_description.txt    # Sample job description for terminal mode
├── requirements.txt      # Python dependencies
├── .env.example           # Configuration template
└── README.md
```

## Optional: terminal mode (Windows only)

The original command-line interface remains available. Edit `resume.txt` and `job_description.txt`, then run:

```powershell
python main.py
```

The terminal mode uses Windows-specific keyboard input. For macOS or Linux, use the browser application instead.

## Evaluation and scoring

Each answer is assessed for technical correctness, relevance, reasoning, completeness, and specificity. The overall score is the arithmetic mean of the five individual scores. Response time is tracked separately and does not determine the answer score. An empty answer receives 1/10.

Scores are AI-generated practice feedback, not verified evidence of a candidate's experience or a hiring recommendation.

## Troubleshooting

| Problem | Solution |
| --- | --- |
| `No module named uvicorn` | Activate the virtual environment and run `python -m pip install -r requirements.txt`. |
| `Failed to fetch` | Make sure Uvicorn is running and open the frontend through `http://127.0.0.1:8000/interview/`, not a local HTML file. |
| API authentication or model error | Check your API key, model name, provider URL and account access in `.env`. |
| Server port already in use | Stop the existing server or start Uvicorn with `--port 8001`, then use that port in the browser. |

## Current limitations and roadmap

- Documents currently support pasted text and TXT files; PDF and image extraction are not implemented.
- Interviews are held in browser memory and are lost when the page is refreshed.
- LLM responses and feedback may vary; the application does not independently verify claims.
- Future improvements could include PDF/image extraction, saved interview history, richer feedback, and automated tests.

## Privacy and security

This application sends resume text, job descriptions, and interview answers to the configured LLM provider. Avoid including unnecessary personal or confidential information. The current implementation is intended for local practice and development; authentication, persistence, and production deployment hardening are not implemented.

## Contributing

Suggestions, bug reports and pull requests are welcome. Please keep API credentials and personal resume data out of commits, and test changes with sample documents.
