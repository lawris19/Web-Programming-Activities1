/* ---------- Screens ----------
   splash -> site -> (Log in link) -> login -> welcome */
const screens = document.querySelectorAll("[data-screen]");

const show = (id) => {
  screens.forEach((s) => s.classList.toggle("hidden", s.id !== id));
  window.scrollTo(0, 0);
};

// loading screen for 2 seconds, then the website appears
setTimeout(() => show("site"), 2000);

// any link/button with data-goto="screenId" switches to that screen
document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-goto]");
  if (!el) return;
  e.preventDefault();
  show(el.dataset.goto);
});

/* ---------- Storage helper ---------- */
const getUsers = () => {
  try {
    return JSON.parse(localStorage.getItem("users")) ?? [];
  } catch {
    return [];
  }
};

/* ---------- Register ---------- */
const regForm = document.querySelector("#regForm");
const regMsg = document.querySelector("#regMsg");

regForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const f = regForm.elements;
  try {
    if (f.password.value.length < 8)
      throw new Error("Password too short");
    if (f.password.value !== f.confirm.value)
      throw new Error("Passwords do not match");

    const email = f.email.value.trim().toLowerCase();
    if (getUsers().some((u) => u.email === email))
      throw new Error("Email already used");

    const users = [
      ...getUsers(),
      { name: f.name.value, email, password: f.password.value },
    ];
    localStorage.setItem("users", JSON.stringify(users));

    regMsg.textContent = "";
    regForm.reset();
    show("login");
  } catch (error) {
    regMsg.textContent = error.message;
  }
});

/* ---------- Login ---------- */
const logForm = document.querySelector("#logForm");
const logMsg = document.querySelector("#logMsg");
const hello = document.querySelector("#welcomeText");

logForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const f = logForm.elements;
  const mail = f.email.value.trim().toLowerCase();
  const user = getUsers().find((u) => u.email === mail);

  if (user?.password === f.password.value) {
    hello.textContent = `Welcome, ${user.name}!`;
    logMsg.textContent = "";
    logForm.reset();
    show("welcome");
  } else {
    logMsg.textContent = "Wrong email or password";
  }
});

/* ---------- Theme (single source of truth) ---------- */
const root = document.documentElement;
const toggle = document.querySelector("#themeToggle");

const setTheme = (name) => {
  root.dataset.theme = name;
  toggle.textContent = name === "dark" ? "Light" : "Dark"; // label = what you'll switch to
  try { localStorage.setItem("theme", name); } catch {}
};

const systemDark = matchMedia("(prefers-color-scheme: dark)").matches;
let saved = null;
try { saved = localStorage.getItem("theme"); } catch {}
setTheme(saved ?? (systemDark ? "dark" : "light"));

toggle.addEventListener("click", () => {
  setTheme(root.dataset.theme === "dark" ? "light" : "dark");
});

/* ---------- Notices: render + search ---------- */
const list = document.querySelector("#notices");
const search = document.querySelector("#search");
const noResults = document.querySelector("#noResults");

const formatDate = (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", {
    day: "2-digit", month: "long", year: "numeric",
  });

const renderNotices = (items) => {
  list.innerHTML = ""; // clear the old list first
  items.forEach((n) => {
    const article = document.createElement("article");
    article.className = "notice";

    const meta = document.createElement("p");
    meta.className = "meta";
    const time = document.createElement("time");
    time.dateTime = n.date;
    time.textContent = formatDate(n.date);
    const tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = n.category;
    meta.append(time, " · ", tag);

    const msg = document.createElement("p");
    msg.textContent = n.message;

    article.append(meta, msg);
    list.appendChild(article);
  });
  noResults.classList.toggle("hidden", items.length > 0);
};

renderNotices(notices);

search.addEventListener("input", () => {
  const text = search.value.trim().toLowerCase();
  const matches = notices.filter((n) =>
    [n.message, n.category, formatDate(n.date)].some((field) =>
      field.toLowerCase().includes(text)
    )
  );
  renderNotices(matches);
});
