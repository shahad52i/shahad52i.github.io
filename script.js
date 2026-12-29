// ---------- Language ----------
// English lives in index.html. Arabic lives here, using the same data-i18n keys.
const arabic = {
  title: "شهد اليماني | مطورة واجهات أمامية",
  skip: "انتقل إلى المشاريع",
  name: "شهد اليماني",
  navLabel: "القائمة الرئيسية",
  navProjects: "أعمالي",
  navAbout: "عني",
  navContact: "تواصل معي",
  role: "مطورة واجهات أمامية في الرياض. أحوّل الفكرة إلى موقع واضح وسهل الاستخدام.",
  viewProjects: "تصفح أعمالي",
  cv: "تحميل السيرة الذاتية",
  projectsTitle: "المشاريع",
  coopKind: "مشروع التدريب التعاوني",
  coopTitle: "منصة التدريب التعاوني",
  coopText: "مكان واحد يجمع المتدربات والمشرفة. برمجت الواجهتين، وربطت لوحة التحكم بـ Firebase، وأضفت استيراد سجلات المتدربات من Excel.",
  liveDemo: "جرّب المنصة",
  sourceCode: "شاهد الكود",
  tabsLabel: "اختيار الشاشة",
  shotAdmin: "المشرفة",
  shotStudent: "المتدربة",
  shotHome: "الرئيسية",
  fraudKind: "مشروع التخرج",
  fraudText: "وصلك رابط متجر ولست متأكدًا منه؟ التطبيق يساعدك على فحصه. عملت على واجهته: سجل الفحص والإعدادات وتبديل المظهر.",
  viewRepo: "المشروع على GitHub",
  queueKind: "هاكاثون AgentX، مشروع جماعي",
  queueText: "انتظار الألعاب في المدن الترفيهية ممل، فحوّله فريقنا إلى تحديات قصيرة، ويتابع المنظم من خلالها الطوابير وآراء الزوار.",
  viewPrototype: "جرّب النموذج",
  vrKind: "أكاديمية طويق، برنامج 20 ساعة",
  vrTitle: "الفصل الافتراضي",
  vrText: "بنيت فصلًا دراسيًا ثلاثي الأبعاد في Unity، وكتبت سكربتاته بلغة C#\u200E.",
  aboutTitle: "نبذة عني",
  about1: "أنا شهد، خريجة برمجة وتطوير مواقع الويب. أحب بناء الجزء الذي يراه الناس ويستخدمونه، وأتعلم بالتجربة والتطبيق.",
  skWeb: "الويب",
  skMobile: "الجوال",
  skData: "البيانات",
  skTools: "الأدوات",
  contactText: "أبحث عن وظيفة لحديثي التخرج في الرياض، ويسعدني تواصلكم.",
  copy: "نسخ الإيميل",
  copied: "تم النسخ",
  linkedin: "لينكدإن"
};

const textNodes = document.querySelectorAll("[data-i18n]");
const labelNodes = document.querySelectorAll("[data-i18n-label]");
const english = { title: document.title, copied: "Copied" };
for (const node of textNodes) english[node.dataset.i18n] = node.textContent;
for (const node of labelNodes) english[node.dataset.i18nLabel] = node.getAttribute("aria-label");

const langToggle = document.querySelector("#lang-toggle");
let words = english;

function setLanguage(lang) {
  words = lang === "ar" ? arabic : english;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  document.title = words.title;
  for (const node of textNodes) node.textContent = words[node.dataset.i18n];
  for (const node of labelNodes) node.setAttribute("aria-label", words[node.dataset.i18nLabel]);
  langToggle.textContent = lang === "ar" ? "English" : "العربية";
  langToggle.lang = lang === "ar" ? "en" : "ar";
  fitName();
  nameScreen();
}

langToggle.addEventListener("click", () => {
  const next = document.documentElement.lang === "ar" ? "en" : "ar";
  setLanguage(next);
  try { localStorage.setItem("lang", next); } catch { /* storage is optional */ }
});

// ---------- Name size ----------
// The name always fills the width, in both languages.
function fitName() {
  const title = document.querySelector("#hero-title");
  title.style.fontSize = "100px";
  const room = title.parentElement.clientWidth - 2 * parseFloat(getComputedStyle(title.parentElement).paddingInlineStart);
  const size = Math.min(room / title.offsetWidth * 97, innerHeight * 0.42);
  title.style.fontSize = `${size}px`;
}
addEventListener("resize", fitName);

// ---------- Training platform screens ----------
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const screen_ = document.querySelector("#screen");
const pictures = [...screen_.querySelectorAll("img")];
const tabs = [...document.querySelectorAll(".tabs button")];
let shown = 0;
function nameScreen() {
  pictures.forEach((picture, i) => {
    picture.classList.toggle("on", i === shown);
    picture.alt = i === shown ? `${words.coopTitle}: ${tabs[i].textContent}` : "";
    tabs[i].setAttribute("aria-pressed", String(i === shown));
  });
}
tabs.forEach((tab, i) => tab.addEventListener("click", () => { shown = i; nameScreen(); }));

// The screen and the classroom turn toward the pointer.
for (const [area, target] of [[screen_.parentElement, screen_], [document.querySelector(".room-scene"), document.querySelector("#room")]]) {
  if (calm) break;
  area.addEventListener("pointermove", (event) => {
    const box = area.getBoundingClientRect();
    target.style.setProperty("--x", ((event.clientX - box.left) / box.width - 0.5) * 2);
    target.style.setProperty("--y", ((event.clientY - box.top) / box.height - 0.5) * 2);
  });
  area.addEventListener("pointerleave", () => { target.style.setProperty("--x", 0); target.style.setProperty("--y", 0); });
}

// ---------- FraudEye: links under a lens ----------
// Made-up links on reserved example domains. [brackets] mark what looks suspicious.
const urls = ["store.example/summer-sale", "st[0]re.example[/free-gift]", "pay.example[.verify-now.test]", "books.example/new-arrivals", "[acc0unt-update].example/login", "travel.example/riyadh"];
const lens = document.querySelector("#lens");
const [plain, found] = lens.querySelectorAll(".urls");
for (const url of urls) {
  const a = document.createElement("span"), b = document.createElement("span");
  a.textContent = url.replace(/[\[\]]/g, "");
  for (const part of url.split(/(\[[^\]]+\])/)) {
    if (part.startsWith("[")) { const mark = document.createElement("b"); mark.textContent = part.slice(1, -1); b.append(mark); }
    else b.append(part);
  }
  plain.append(a); found.append(b);
}
let lensHeld = false;
const moveLens = (x, y) => { lens.style.setProperty("--lx", `${x}px`); lens.style.setProperty("--ly", `${y}px`); };
lens.addEventListener("pointermove", (event) => {
  const box = lens.getBoundingClientRect();
  lensHeld = true;
  moveLens(event.clientX - box.left, event.clientY - box.top);
});
lens.addEventListener("pointerleave", () => { lensHeld = false; });

// ---------- QueueQuest: a line of people that hops near the pointer ----------
const line = document.querySelector("#queue");
const pen = line.getContext("2d");
const colors = ["#ffffff", "#c3cad6", "#ffffff", "#ffd66b", "#c3cad6"];
const finger = { x: -999, y: -999 };
line.addEventListener("pointermove", (event) => { const box = line.getBoundingClientRect(); finger.x = event.clientX - box.left; finger.y = event.clientY - box.top; });
line.addEventListener("pointerleave", () => { finger.x = finger.y = -999; });
const hops = [];
function drawQueue(ms) {
  const w = line.clientWidth, h = line.clientHeight, ratio = Math.min(devicePixelRatio, 2);
  if (line.width !== Math.round(w * ratio) || line.height !== Math.round(h * ratio)) { line.width = Math.round(w * ratio); line.height = Math.round(h * ratio); }
  pen.setTransform(ratio, 0, 0, ratio, 0, 0);
  pen.clearRect(0, 0, w, h);
  // The line snakes through three rows joined by half circles.
  const rows = 3, step = h / (rows + 0.35), bend = step / 2, left = bend + 34, right = w - bend - 34, straight = right - left, turn = Math.PI * bend;
  const top = (h - step * (rows - 1)) / 2 + 12;
  const place = (d) => {
    for (let r = 0; r < rows; r++) {
      const dir = r % 2 ? -1 : 1, y = top + r * step, reach = straight + (r === 0 || r === rows - 1 ? left + 40 : 0);
      const from = r === 0 ? -40 : dir > 0 ? left : right;
      if (d < reach || r === rows - 1) return [from + dir * d, y];
      d -= reach;
      if (d < turn) { const a = d / bend; return [(dir > 0 ? right : left) + dir * Math.sin(a) * bend, y + bend - Math.cos(a) * bend]; }
      d -= turn;
    }
  };
  const total = rows * straight + 2 * (left + 40) + (rows - 1) * turn, size = Math.min(23, h / 20), count = Math.floor(total / (size * 3.1)), space = total / count;
  const people = [];
  for (let i = 0; i < count; i++) {
    const d = (i * space + ms * 0.022) % total, [x, y] = place(d);
    const near = Math.max(0, 1 - Math.hypot(x - finger.x, y - finger.y) / 130);
    hops[i] = (hops[i] || 0) + (near - (hops[i] || 0)) * 0.16;
    people.push([x, y - hops[i] * 34 * Math.abs(Math.sin(ms * 0.006 + i)), y, colors[i % colors.length]]);
  }
  people.sort((a, b) => a[2] - b[2]);
  for (const [x, y, ground, color] of people) {
    pen.fillStyle = "rgba(8, 36, 92, 0.28)";
    pen.beginPath(); pen.ellipse(x, ground + size * 1.55, size * 0.95, size * 0.28, 0, 0, 7); pen.fill();
    pen.fillStyle = color;
    pen.beginPath(); pen.roundRect(x - size * 0.8, y - size * 0.1, size * 1.6, size * 1.65, [size * 0.8, size * 0.8, size * 0.3, size * 0.3]); pen.fill();
    pen.beginPath(); pen.arc(x, y - size * 0.85, size * 0.58, 0, 7); pen.fill();
  }
}

// ---------- VR classroom ----------
const room = document.querySelector("#room");
const box = (l, t, w, d, h) => `<div class="box" style="--l:${l}px;--t:${t}px;--w:${w}px;--d:${d}px;--h:${h}px"><i class="up"></i><i class="f"></i><i class="s"></i><i class="s s2"></i></div>`;
let furniture = `<div class="floor"></div><div class="wall"></div>${box(165, 45, 90, 34, 44)}`;
for (const t of [140, 235, 330]) for (const l of [45, 175, 305]) furniture += box(l, t, 70, 34, 34) + box(l + 20, t + 48, 30, 22, 18);
room.innerHTML = furniture;

// ---------- Movement ----------
const seen = new Set();
const watcher = new IntersectionObserver((entries) => { for (const e of entries) e.isIntersecting ? seen.add(e.target) : seen.delete(e.target); });
watcher.observe(line); watcher.observe(lens);
function drift(ms) {
  if (lensHeld) return;
  const w = lens.clientWidth, h = lens.clientHeight;
  moveLens(w * (0.42 + 0.24 * Math.sin(ms * 0.0006)), h * (0.5 + 0.28 * Math.sin(ms * 0.00041 + 1)));
}
function tick(ms) {
  if (seen.has(line)) drawQueue(ms);
  if (seen.has(lens)) drift(ms);
  requestAnimationFrame(tick);
}
if (calm) { const still = new ResizeObserver(() => { drawQueue(0); drift(0); }); still.observe(line); } else requestAnimationFrame(tick);

// ---------- Copy email ----------
const copy = document.querySelector("#copy");
copy.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText("shahad.alyamanyy@gmail.com");
    copy.textContent = words.copied;
    setTimeout(() => { copy.textContent = words.copy; }, 1800);
  } catch {
    getSelection().selectAllChildren(document.querySelector(".email a"));
  }
});

// ---------- CV buttons: appear once resume.pdf is next to index.html ----------
fetch("./resume.pdf", { method: "HEAD" })
  .then((response) => {
    const isPdf = (response.headers.get("content-type") || "").includes("pdf");
    for (const link of document.querySelectorAll(".cv")) link.hidden = !(response.ok && isPdf);
  })
  .catch(() => {});

// ---------- Start ----------
let savedLanguage = null;
try { savedLanguage = localStorage.getItem("lang"); } catch { /* storage is optional */ }
setLanguage(savedLanguage || (navigator.language.startsWith("ar") ? "ar" : "en"));
document.fonts.ready.then(fitName);
