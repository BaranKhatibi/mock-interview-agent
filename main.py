from pathlib import Path

from agent import generate_questions, evaluate_answers
from timer import timed_input

TIME_LIMIT = 180
PROJECT_DIR = Path(__file__).resolve().parent


def run_interview(questions):
    answers = []

    for number, question in enumerate(questions, start=1):
        print(f"\nQuestion {number}/{len(questions)}: {question}")

        answer, elapsed, within_time_limit = timed_input(TIME_LIMIT)

        answers.append({
            "question": question,
            "answer": answer,
            "time_seconds": round(elapsed, 1),
            "within_time_limit": within_time_limit,
        })

        if within_time_limit:
            print(f"Answered in {elapsed:.1f} seconds.")
        else:
            print("Time is up! Moving to the next question.")

    return answers


def main():
    resume = (PROJECT_DIR / "resume.txt").read_text(encoding="utf-8-sig")
    job_description = (PROJECT_DIR / "job_description.txt").read_text(
        encoding="utf-8-sig"
    )

    print("Mock Interview Agent")
    print("Generating your interview questions...")

    questions = generate_questions(resume, job_description)
    answers = run_interview(questions)

    completed_on_time = sum(a["within_time_limit"] for a in answers)
    print(f"\nInterview complete! {completed_on_time}/{len(answers)} answers within 3 minutes.")
    print("\nEvaluating your answers...")
    evaluations = evaluate_answers(resume, job_description, answers)

    print("\nInterview results")

    for number, evaluation in enumerate(evaluations, start=1):
        print(f"\nQuestion {number}: {evaluation['score']}/10")
        print(f"Feedback: {evaluation['feedback']}")

    overall_score = sum(e["score"] for e in evaluations) / len(evaluations)
    print(f"\nOverall score: {overall_score:.1f}/10")


if __name__ == "__main__":
    main()

