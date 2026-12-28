const $ = id => document.getElementById(id);
const documents = { resume: null, job: null };
const state = { questions: [], answers: [], index: 0, deadline: 0, timer: null, active: false };
let documentType = "resume";
let starting = false;

async function postJSON(path, data) {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(typeof error.detail === "string" ? error.detail : `Server error (${response.status}).`);
  }
  return response.json();
}

function interviewDocuments() {
  return { resume: documents.resume.text, job_description: documents.job.text };
}

function updateDocuments() {
  for (const type of ["resume", "job"]) {
    const doc = documents[type];
    $(type + "-status").textContent = doc ? doc.name : "Add text or TXT file";
    $(type + "-btn").classList.toggle("ready", Boolean(doc));
    $(type + "-btn").querySelector("b").textContent = doc ? "✓" : "+";
  }
  if ($("start-btn")) $("start-btn").disabled = starting || !(documents.resume?.text && documents.job?.text);
}

function openDocument(type) {
  documentType = type;
  $("dialog-title").textContent = type === "resume" ? "Add resume" : "Add job description";
  $("document-text").value = documents[type]?.text || "";
  $("document-file").value = "";
  $("file-name").textContent = "";
  $("document-dialog").showModal();
}
$("resume-btn").onclick = () => openDocument("resume");
$("job-btn").onclick = () => openDocument("job");
$("close-dialog").onclick = () => $("document-dialog").close();
$("document-file").onchange = () => {
  const file = $("document-file").files[0];
  $("file-name").textContent = file?.name || "";
  if (file) $("document-text").value = "";
};
$("document-text").oninput = () => {
  if ($("document-text").value.trim()) {
    $("document-file").value = "";
    $("file-name").textContent = "";
  }
};
$("document-form").onsubmit = async event => {
  event.preventDefault();
  const text = $("document-text").value.trim();
  const file = $("document-file").files[0];
  if (!text && !file) return;
  if (text) documents[documentType] = { name: "Text added", text };
  else if (file.name.toLowerCase().endsWith(".txt")) {
    const fileText = (await file.text()).trim();
    if (!fileText) { $("file-name").textContent = "This file is empty."; return; }
    documents[documentType] = { name: file.name, text: fileText };
  } else { $("file-name").textContent = "Please choose a TXT file or paste text."; return; }
  updateDocuments();
  $("document-dialog").close();
};

function updateProgress() {
  $("steps").replaceChildren();
  for (let i = 0; i < 5; i++) {
    const step = document.createElement("div");
    step.className = "step" + (i < state.index ? " done" : state.active && i === state.index ? " current" : "");
    $("steps").append(step);
  }
  $("progress-count").textContent = state.index + "/5";
  $("progress-text").textContent = state.active ? "Question " + (state.index + 1) + " of 5" : state.index === 5 ? "Completed" : "Ready to begin";
}

function addMessage(text, user = false, title = "") {
  const row = document.createElement("div");
  row.className = "message" + (user ? " user" : "");
  if (!user) {
    const avatar = document.createElement("div");
    avatar.className = "avatar";
    avatar.textContent = "✳";
    row.append(avatar);
  }
  const bubble = document.createElement("div");
  bubble.className = "bubble";
  if (title) {
    const label = document.createElement("div");
    label.className = "message-title";
    label.textContent = title;
    bubble.append(label);
  }
  const content = document.createElement("div");
  content.textContent = text;
  bubble.append(content);
  row.append(bubble);
  $("chat").append(row);
  $("chat").scrollTop = $("chat").scrollHeight;
}

function displayTimer(seconds) {
  const minutes = Math.floor(seconds / 60);
  $("timer").textContent = String(minutes).padStart(2, "0") + ":" + String(seconds % 60).padStart(2, "0");
  $("timer-bar").style.width = (seconds / 180 * 100) + "%";
  document.querySelector(".timer-card").classList.toggle("urgent", seconds <= 30);
}
function tick() {
  const remaining = Math.max(0, Math.ceil((state.deadline - Date.now()) / 1000));
  displayTimer(remaining);
  if (!remaining) submitAnswer(true);
}
function showQuestion() {
  state.active = true;
  updateProgress();
  addMessage(state.questions[state.index], false, "QUESTION " + (state.index + 1) + " OF 5");
  $("composer").hidden = false;
  $("answer-input").value = "";
  $("answer-input").focus();
  state.deadline = Date.now() + 180000;
  displayTimer(180);
  $("timer-status").textContent = "Time to answer";
  state.timer = setInterval(tick, 250);
}
async function startInterview() {
  if (starting || state.active || state.index === 5 || !documents.resume?.text || !documents.job?.text) return;
  starting = true;
  $("resume-btn").disabled = true;
  $("job-btn").disabled = true;
  $("demo-btn").disabled = true;
  $("start-btn").disabled = true;
  $("session-status").textContent = "Generating questions...";
  try {
    const result = await postJSON("/api/questions", interviewDocuments());
    if (!Array.isArray(result.questions) || result.questions.length !== 5) throw new Error("Expected five questions.");
    state.questions = result.questions;
    $("welcome").remove();
    $("reset-btn").hidden = false;
    $("session-status").textContent = "Interview in progress";
    addMessage("Your interview is ready. You have three minutes for each answer.");
    showQuestion();
  } catch (error) {
    $("session-status").textContent = "Request failed";
    addMessage("Could not generate questions: " + error.message + " Please try again.");
    $("resume-btn").disabled = false;
    $("job-btn").disabled = false;
    $("demo-btn").disabled = false;
  } finally {
    starting = false;
    updateDocuments();
  }
}
function submitAnswer(expired = false) {
  if (!state.active) return;
  const answer = $("answer-input").value.trim();
  if (!answer && !expired) return;
  state.active = false;
  clearInterval(state.timer);
  const elapsed = Math.min(180, Math.max(0, (180000 - (state.deadline - Date.now())) / 1000));
  state.answers.push({ question: state.questions[state.index], answer, time_seconds: elapsed, within_time_limit: !expired });
  addMessage(answer || "No answer submitted.", true);
  if (expired) addMessage("Time is up.");
  state.index++;
  if (state.index < state.questions.length) showQuestion();
  else {
    $("composer").hidden = true;
    $("results-action").hidden = false;
    $("timer-status").textContent = "Interview complete";
    $("session-status").textContent = "Completed";
    addMessage("You've completed all five questions. Reveal your results when you're ready.");
    updateProgress();
  }
}
$("start-btn").onclick = startInterview;
$("demo-btn").onclick = () => {
  documents.resume = { name: "Sample resume", text: "Junior Python developer with experience in Flask, REST APIs and AI agents." };
  documents.job = { name: "Sample job description", text: "Seeking a Python developer with experience building REST APIs, FastAPI applications and LLM integrations." };
  updateDocuments();
  startInterview();
};
$("send-btn").onclick = () => submitAnswer();
$("answer-input").onkeydown = event => {
  if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); submitAnswer(); }
};
$("score-btn").onclick = async () => {
  $("score-btn").disabled = true;
  $("session-status").textContent = "Evaluating answers...";
  try {
  const result = await postJSON("/api/evaluate", { ...interviewDocuments(), answers: state.answers });
  const card = document.createElement("div");
  card.className = "score-card";
  const label = document.createElement("p");
  label.textContent = "Overall interview score";
  const heading = document.createElement("strong");
  heading.textContent = result.overall_score + " / 10";
  card.append(label, heading);
  $("chat").append(card);
  result.evaluations.forEach((evaluation, index) => {
    addMessage(evaluation.feedback, false, `QUESTION ${index + 1} — ${evaluation.score}/10`);
  });
  $("results-action").hidden = true;
  $("session-status").textContent = "Completed";
  $("chat").scrollTop = $("chat").scrollHeight;
  } catch (error) {
    addMessage("Could not evaluate answers: " + error.message + " Please try again.");
    $("session-status").textContent = "Evaluation failed";
  } finally {
    $("score-btn").disabled = false;
  }
};
$("reset-btn").onclick = () => location.reload();
updateDocuments();
updateProgress();
