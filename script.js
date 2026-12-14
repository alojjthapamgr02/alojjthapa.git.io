/* ---------- Edit your CV content here ---------- */
const CV = {
  name: "Aloj Thapa",
  roles: ["Data Science student", "Python learner", "Internship seeker"],
  objective:
    "Student of The British International College studying a Bachelor of Data Science, seeking an internship to grow my skills through meaningful projects, hands-on experience and mentorship in a structured environment.",
  education: [
    { degree: "Bachelor of Data Science", school: "The British International College", years: "2025 – Present" },
  ],
  skills: [
    { cat: "Programming", name: "Python" },
    { cat: "Visualization", name: "Matplotlib" },
    { cat: "Machine Learning", name: "Machine learning concepts", note: "Basic understanding" },
    { cat: "Tools", name: "Git", note: "Version control" },
    { cat: "Tools", name: "Processing", note: "Development tool" },
    { cat: "Office", name: "Microsoft Word" },
    { cat: "Office", name: "Microsoft Excel" },
    { cat: "Office", name: "Microsoft PowerPoint" },
  ],
  activities: [
    "College presentations and seminars",
    "Group research and paper study projects",
    "Data Science training completion",
  ],
  contact: {
    Phone: "9842751607",
    Email: "alojjthapamgr02@gmail.com",
    Languages: "English, Nepali, Hindi",
    Location: "Budanilkantha, Pasikot, Nepal",
    // Add your real profile links, e.g. "https://github.com/yourname"
    GitHub: "",
    LinkedIn: "",
  },
};

/* ---------- Helpers ---------- */
const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => {
  const n = Object.assign(document.createElement(tag), props);
  kids.forEach((k) => n.append(k));
  return n;
};
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Header and hero ---------- */
$("name").textContent = CV.name;
$("objective").textContent = CV.objective;
$("year").textContent = "© " + new Date().getFullYear();

const actions = $("actions");
actions.append(el("a", { href: "mailto:" + CV.contact.Email, textContent: "Email me" }));
["GitHub", "LinkedIn"].forEach((k) => {
  if (CV.contact[k]) actions.append(el("a", { href: CV.contact[k], textContent: k, target: "_blank", rel: "noopener" }));
});

// Rotating role line
(function typeRoles() {
  const out = $("role");
  if (reduceMotion) { out.textContent = CV.roles[0]; return; }
  let r = 0, c = 0, del = false;
  (function tick() {
    const word = CV.roles[r];
    c += del ? -1 : 1;
    out.textContent = word.slice(0, c);
    let wait = del ? 35 : 80;
    if (!del && c === word.length) { del = true; wait = 1400; }
    else if (del && c === 0) { del = false; r = (r + 1) % CV.roles.length; wait = 300; }
    setTimeout(tick, wait);
  })();
})();

/* ---------- Sections ---------- */
CV.education.forEach((e) =>
  $("education-list").append(
    el("div", { className: "edu" }, el("h3", { textContent: e.degree }), el("p", { textContent: `${e.school}, ${e.years}` }))
  )
);
CV.activities.forEach((a) => $("activity-list").append(el("li", { textContent: a })));

const dl = $("contact-list");
Object.entries(CV.contact).forEach(([k, v]) => {
  if (!v) return;
  const val = el("dd");
  if (k === "Email") val.append(el("a", { href: "mailto:" + v, textContent: v }));
  else if (/^https?:/.test(v)) val.append(el("a", { href: v, textContent: v, target: "_blank", rel: "noopener" }));
  else val.textContent = v;
  dl.append(el("dt", { textContent: k }), val);
});

// Skill filter tabs
const cats = ["All", ...new Set(CV.skills.map((s) => s.cat))];
function showSkills(cat) {
  const list = $("skill-list");
  list.replaceChildren();
  CV.skills
    .filter((s) => cat === "All" || s.cat === cat)
    .forEach((s) => {
      const li = el("li", {}, s.name);
      if (s.note) li.append(el("small", { textContent: s.note }));
      list.append(li);
    });
  [...$("skill-tabs").children].forEach((b) => b.setAttribute("aria-selected", String(b.textContent === cat)));
}
cats.forEach((c) => {
  const b = el("button", { type: "button", textContent: c });
  b.setAttribute("role", "tab");
  b.addEventListener("click", () => showSkills(c));
  $("skill-tabs").append(b);
});
showSkills("All");

// Nav built from sections, highlights the one in view
const secs = ["education", "skills", "activities", "contact"];
secs.forEach((id) => $("nav").append(el("a", { href: "#" + id, textContent: id[0].toUpperCase() + id.slice(1) })));
const io = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      if (e.isIntersecting)
        [...$("nav").children].forEach((a) => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id));
    }),
  { rootMargin: "-40% 0px -55% 0px" }
);
secs.forEach((id) => io.observe($(id)));

/* ---------- Theme ---------- */
const root = document.documentElement;
try { root.dataset.theme = localStorage.getItem("theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"); }
catch { root.dataset.theme = "light"; }
$("theme").addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  try { localStorage.setItem("theme", root.dataset.theme); } catch {}
  draw();
});

/* ---------- Regression plot: a line learns to fit the points ---------- */
const cv = $("plot"), ctx = cv.getContext("2d");
let pts = [], m = 0, b = 0.5, target = { m: 0, b: 0 }, raf;

function newData() {
  const slope = 0.35 + Math.random() * 0.5, icpt = 0.1 + Math.random() * 0.2;
  pts = Array.from({ length: 36 }, () => {
    const x = Math.random();
    return { x, y: Math.min(0.97, Math.max(0.03, slope * x + icpt + (Math.random() - 0.5) * 0.3)) };
  });
  const n = pts.length, mx = pts.reduce((s, p) => s + p.x, 0) / n, my = pts.reduce((s, p) => s + p.y, 0) / n;
  target.m = pts.reduce((s, p) => s + (p.x - mx) * (p.y - my), 0) / pts.reduce((s, p) => s + (p.x - mx) ** 2, 0);
  target.b = my - target.m * mx;
  m = 0; b = 0.5;
  if (reduceMotion) { m = target.m; b = target.b; draw(); return; }
  cancelAnimationFrame(raf);
  step();
}
function step() {
  m += (target.m - m) * 0.05;
  b += (target.b - b) * 0.05;
  draw();
  if (Math.abs(target.m - m) > 0.001 || Math.abs(target.b - b) > 0.001) raf = requestAnimationFrame(step);
  else { m = target.m; b = target.b; draw(); }
}
function draw() {
  const css = getComputedStyle(root), W = cv.width, H = cv.height, pad = 40;
  const X = (x) => pad + x * (W - pad * 2), Y = (y) => H - pad - y * (H - pad * 2);
  ctx.clearRect(0, 0, W, H);
  ctx.strokeStyle = css.getPropertyValue("--muted"); ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(pad, pad - 10); ctx.lineTo(pad, H - pad); ctx.lineTo(W - pad + 10, H - pad); ctx.stroke();
  // residuals
  ctx.strokeStyle = css.getPropertyValue("--grid"); ctx.lineWidth = 2;
  pts.forEach((p) => { ctx.beginPath(); ctx.moveTo(X(p.x), Y(p.y)); ctx.lineTo(X(p.x), Y(m * p.x + b)); ctx.stroke(); });
  // points
  ctx.fillStyle = css.getPropertyValue("--gold");
  pts.forEach((p) => { ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), 6, 0, 7); ctx.fill(); });
  // line
  ctx.strokeStyle = css.getPropertyValue("--teal"); ctx.lineWidth = 4; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(X(0), Y(b)); ctx.lineTo(X(1), Y(m + b)); ctx.stroke();
  const mse = pts.reduce((s, p) => s + (p.y - (m * p.x + b)) ** 2, 0) / pts.length;
  $("fit-readout").textContent = `y = ${m.toFixed(2)}x + ${b.toFixed(2)}   error ${mse.toFixed(4)}`;
}
$("refit").addEventListener("click", newData);
newData();
