const $ = id => document.getElementById(id);
const documents = { resume: null, job: null };
const sampleQuestions = [
  "Tell me about a project where you used Python. What was your role, and how did you approach a difficult problem?",
  "How would you explain the difference between a REST API endpoint and a function in your code?",
  "Describe how you would debug a failed API request. What would you check first?",
  "How would you safely store an API key in a Python application?",
  "When working with an LLM, how would you check whether the response meets your application's requirements?"
];
const state = { questions: [], answers: [], index: 0, deadline: 0, timer: null, active: false };
let documentType = "resume";

function updateDocuments() {
  for (const type of ["resume", "job"]) {
    const doc = documents[type];
    $(type + "-status").textContent = doc ? doc.name : "Add text, PDF or image";
    $(type + "-btn").classList.toggle("ready", Boolean(doc));
    $(type + "-btn").querySelector("b").textContent = doc ? "✓" : "+";
  }
  $("start-btn").disabled = !(documents.resume && documents.job);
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
    documents[documentType] = { name: file.name, text: await file.text() };
  } else documents[documentType] = { name: file.name, file };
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
function startInterview() {
  if (state.active || state.index === 5) return;
  state.questions = [...sampleQuestions];
  $("welcome").remove();
  $("resume-btn").disabled = true;
  $("job-btn").disabled = true;
  $("reset-btn").hidden = false;
  $("session-status").textContent = "Frontend preview";
  addMessage("This is a frontend preview with sample questions. Tailored question generation will be connected to the Python backend.");
  showQuestion();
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
$("demo-btn").onclick = startInterview;
$("send-btn").onclick = () => submitAnswer();
$("answer-input").onkeydown = event => {
  if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); submitAnswer(); }
};
$("score-btn").onclick = () => {
  $("results-action").hidden = true;
  const card = document.createElement("div");
  card.className = "score-card";
  const label = document.createElement("p");
  label.textContent = "Overall interview score";
  const heading = document.createElement("strong");
  heading.textContent = "— / 10";
  const description = document.createElement("p");
  description.textContent = "Your five answers are collected. Actual scores and feedback will appear here when the evaluation API is connected.";
  card.append(label, heading, description);
  $("chat").append(card);
  $("chat").scrollTop = $("chat").scrollHeight;
};
$("reset-btn").onclick = () => location.reload();
updateDocuments();
updateProgress();
