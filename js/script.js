// ---------- 1. Full stack: browser -> server -> database ----------
const projectsTable = [
  { id: 1, title: "Semantic HTML page", skill: "HTML" },
  { id: 2, title: "Flexbox and Grid lab", skill: "CSS" },
  { id: 3, title: "Responsive card grid", skill: "Bootstrap" },
  { id: 4, title: "Expense tracker", skill: "JavaScript" },
];
const messagesTable = [];

// The "server": checks the request, talks to the "database", returns a response
function server(req) {
  if (req.method === "GET" && req.path === "/api/projects") {
    const sql = req.skill ? "SELECT * FROM projects WHERE skill = ?" : "SELECT * FROM projects";
    const rows = req.skill ? projectsTable.filter(p => p.skill === req.skill) : projectsTable;
    return { status: 200, sql, params: req.skill ? [req.skill] : [], body: rows };
  }
  if (req.method === "POST" && req.path === "/api/messages") {
    const text = req.body.text.trim();
    if (text === "") return { status: 400, sql: null, body: { error: "Message cannot be empty" } };
    messagesTable.push({ id: messagesTable.length + 1, text });
    return { status: 201, sql: "INSERT INTO messages (text) VALUES (?)", params: [text], body: { saved: true } };
  }
  return { status: 404, sql: null, body: { error: "Route not found" } };
}

const sleep = ms => new Promise(r => setTimeout(r, ms));
const logBox = document.getElementById("fsLog");
const resultBox = document.getElementById("fsResult");

function lightUp(id) {
  document.querySelectorAll(".tiers span").forEach(s => s.classList.remove("on"));
  if (id) document.getElementById(id).classList.add("on");
}

async function runRequest(req) {
  const lines = [];
  const show = async (tier, text) => {
    lightUp(tier);
    lines.push(text);
    logBox.textContent = lines.join("\n");
    await sleep(500);
  };
  resultBox.innerHTML = "";
  await show("t-browser", `1. Browser sends: ${req.method} ${req.path}${req.skill ? "?skill=" + req.skill : ""}`);
  await show("t-server", "2. Server checks the route and the input");
  const res = server(req);
  await show("t-db", res.sql ? `3. Database runs: ${res.sql}  [${res.params}]` : "3. Database not used (request was rejected)");
  await show("t-server", `4. Server replies: status ${res.status}`);
  await show("t-browser", "5. Browser shows the JSON:\n" + JSON.stringify(res.body, null, 2));
  lightUp(null);
  if (Array.isArray(res.body)) {
    res.body.forEach(p => {
      const li = document.createElement("li");
      li.textContent = `${p.title} (${p.skill})`;
      resultBox.appendChild(li);
    });
  }
}

document.getElementById("fsGet").addEventListener("click", () => {
  runRequest({ method: "GET", path: "/api/projects", skill: document.getElementById("fsSkill").value });
});
document.getElementById("fsPost").addEventListener("click", () => {
  runRequest({ method: "POST", path: "/api/messages", body: { text: document.getElementById("fsMsg").value } });
});

// ---------- 2. HTML: form validation + page map ----------
function messageFor(el) {
  const v = el.validity;
  if (v.valid) return "";
  if (v.valueMissing) return "This field is required.";
  if (v.typeMismatch) return "Enter a valid email, like name@mail.com.";
  if (v.tooShort) return `Use at least ${el.minLength} characters.`;
  if (v.patternMismatch) return el.title;
  return "Check this value.";
}
function checkField(el) {
  const fb = el.closest(".fld").querySelector(".fb");
  const msg = messageFor(el);
  fb.textContent = msg || "Looks good.";
  fb.className = "fb " + (msg ? "bad" : "ok");
  el.classList.toggle("is-bad", !!msg);
  el.classList.toggle("is-ok", !msg);
  return !msg;
}
const hForm = document.getElementById("hForm");
const hFields = [...hForm.querySelectorAll("input, select")];
hFields.forEach(el => {
  el.addEventListener("input", () => checkField(el));
  el.addEventListener("blur", () => checkField(el));
});
document.getElementById("hPass").addEventListener("input", e => {
  const p = e.target.value;
  const score = Math.min(4, (p.length >= 8) + /[0-9]/.test(p) + /[A-Z]/.test(p) + /[^A-Za-z0-9]/.test(p));
  const bar = document.getElementById("hMeter");
  bar.style.width = score * 25 + "%";
  bar.style.background = ["#e0245e", "#e0245e", "#f0642a", "#d99a00", "#1a9d5a"][score];
});
hForm.addEventListener("submit", e => {
  e.preventDefault();
  const done = document.getElementById("hDone");
  const bad = hFields.filter(el => !checkField(el));
  bad.forEach(el => { el.classList.remove("shake"); void el.offsetWidth; el.classList.add("shake"); });
  done.classList.toggle("on", bad.length === 0);
  if (bad.length === 0) done.textContent = "Account created for " + document.getElementById("hName").value.trim() + ". (Demo only, nothing was sent.)";
});

const pageTags = {
  header: ["Top of the page: logo, title and intro.", "<header>\n  <h1>My Portfolio</h1>\n</header>"],
  nav: ["A group of links for moving around the site.", "<nav aria-label=\"Main\">\n  <a href=\"#html\">HTML</a>\n</nav>"],
  main: ["The main content. Use it once per page.", "<main>\n  <article>\n    <h2>Project</h2>\n  </article>\n</main>"],
  aside: ["Side content that is related but not essential.", "<aside>\n  <h3>Related links</h3>\n</aside>"],
  footer: ["Bottom of the page: contact and copyright.", "<footer>\n  <p>&copy; 2026 Prashant Thapa</p>\n</footer>"],
};
document.querySelectorAll(".pagemap button").forEach(btn => btn.addEventListener("click", () => {
  document.querySelectorAll(".pagemap button").forEach(b => b.classList.remove("on"));
  btn.classList.add("on");
  const [text, code] = pageTags[btn.dataset.tag];
  document.getElementById("mapCode").textContent = "// " + text + "\n" + code;
}));

// ---------- 3. CSS: Flexbox and Grid lab ----------
const cBox = document.getElementById("cBox");
const cCtl = {
  display: document.getElementById("cDisplay"),
  justify: document.getElementById("cJustify"),
  align: document.getElementById("cAlign"),
  gap: document.getElementById("cGap"),
};
function updateLab() {
  const grid = cCtl.display.value === "grid";
  cBox.style.display = cCtl.display.value;
  cBox.style.justifyContent = cCtl.justify.value;
  cBox.style.alignItems = cCtl.align.value;
  cBox.style.gap = cCtl.gap.value + "px";
  cBox.style.gridTemplateColumns = grid ? "repeat(auto-fit, minmax(90px, max-content))" : "";
  document.getElementById("cGapVal").textContent = cCtl.gap.value;
  document.getElementById("cCode").textContent =
    `.box {\n  display: ${cCtl.display.value};\n  justify-content: ${cCtl.justify.value};\n  align-items: ${cCtl.align.value};\n  gap: ${cCtl.gap.value}px;` +
    (grid ? "\n  grid-template-columns: repeat(auto-fit, minmax(90px, max-content));" : "") + "\n}";
}
Object.values(cCtl).forEach(el => el.addEventListener("input", updateLab));
document.getElementById("cAnim").addEventListener("change", e => {
  document.getElementById("cPulse").classList.toggle("off", !e.target.checked);
});
updateLab();

// ---------- 4. Bootstrap: grid columns ----------
const bsRow = document.getElementById("bsRow");
for (let i = 1; i <= 4; i++) {
  const col = document.createElement("div");
  col.className = "col";
  col.innerHTML = `<div class="card-lite">Card ${i}</div>`;
  bsRow.appendChild(col);
}
function setCols(n) {
  bsRow.className = `row g-2 row-cols-1 row-cols-md-${n}`;
  document.getElementById("bsCode").textContent = `<div class="row g-2 row-cols-1 row-cols-md-${n}">\n  <div class="col">Card 1</div>\n  ...\n</div>`;
  document.querySelectorAll(".bs-cols").forEach(b => {
    const on = b.dataset.n === String(n);
    b.classList.toggle("btn-ink", on);
    b.classList.toggle("btn-outline-ink", !on);
  });
}
document.querySelectorAll(".bs-cols").forEach(b => b.addEventListener("click", () => setCols(b.dataset.n)));
setCols(2);

// ---------- 5. JavaScript: expense tracker ----------
let expenses = [];
try { expenses = JSON.parse(localStorage.getItem("cet138_expenses")) || []; } catch (e) { expenses = []; }
const exList = document.getElementById("exList");

function save() {
  try { localStorage.setItem("cet138_expenses", JSON.stringify(expenses)); } catch (e) { /* storage blocked */ }
}

function render() {
  const cat = document.getElementById("exFilter").value;
  const shown = expenses.filter(x => cat === "" || x.cat === cat);
  exList.innerHTML = "";
  if (shown.length === 0) {
    const li = document.createElement("li");
    li.textContent = "No expenses yet. Add one above.";
    exList.appendChild(li);
  }
  shown.forEach(x => {
    const li = document.createElement("li");
    const label = document.createElement("span");
    label.textContent = `${x.name} (${x.cat}): ${x.amt.toFixed(2)}`;
    const del = document.createElement("button");
    del.textContent = "Delete";
    del.setAttribute("aria-label", "Delete " + x.name);
    del.addEventListener("click", () => { expenses = expenses.filter(e => e.id !== x.id); save(); render(); });
    li.append(label, del);
    exList.appendChild(li);
  });
  document.getElementById("exTotal").textContent = shown.reduce((sum, x) => sum + x.amt, 0).toFixed(2);
}

document.getElementById("exForm").addEventListener("submit", e => {
  e.preventDefault();
  const name = document.getElementById("exName").value.trim();
  const amt = parseFloat(document.getElementById("exAmt").value);
  const msg = document.getElementById("exMsg");
  if (name === "" || !(amt > 0)) { msg.textContent = "Enter an item name and an amount above 0."; return; }
  msg.textContent = "";
  expenses.push({ id: Date.now(), name, amt, cat: document.getElementById("exCat").value });
  save();
  e.target.reset();
  render();
});
document.getElementById("exFilter").addEventListener("change", render);
render();

// ---------- Page effects: progress bar, theme, typing, reveal ----------
window.addEventListener("scroll", () => {
  const h = document.documentElement;
  document.getElementById("progress").style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100 + "%";
});

const themeBtn = document.getElementById("themeBtn");
function setTheme(t) {
  document.documentElement.setAttribute("data-bs-theme", t);
  themeBtn.textContent = t === "dark" ? "Light" : "Dark";
  try { localStorage.setItem("cet138_theme", t); } catch (e) { /* storage blocked */ }
}
let savedTheme = "light";
try { savedTheme = localStorage.getItem("cet138_theme") || "light"; } catch (e) { /* storage blocked */ }
setTheme(savedTheme);
themeBtn.addEventListener("click", () => setTheme(document.documentElement.getAttribute("data-bs-theme") === "dark" ? "light" : "dark"));

const phrases = ["Junior full stack developer", "I build pages with HTML and CSS", "I make them responsive with Bootstrap", "I add logic with JavaScript"];
let pi = 0, ci = 0, deleting = false;
function type() {
  const word = phrases[pi];
  ci += deleting ? -1 : 1;
  document.getElementById("typing").textContent = word.slice(0, ci);
  let delay = deleting ? 35 : 70;
  if (!deleting && ci === word.length) { deleting = true; delay = 1400; }
  else if (deleting && ci === 0) { deleting = false; pi = (pi + 1) % phrases.length; delay = 400; }
  setTimeout(type, delay);
}
type();

const reveals = document.querySelectorAll("section h2, section .lead-text, section .row, section .how");
reveals.forEach(el => el.classList.add("reveal"));
const seen = new IntersectionObserver(entries => entries.forEach(en => {
  if (en.isIntersecting) { en.target.classList.add("show"); seen.unobserve(en.target); }
}), { threshold: 0.12 });
reveals.forEach(el => seen.observe(el));
