/* ---------- Screens ---------- */
const screens = document.querySelectorAll(".screen");

const show = (id) => {
  screens.forEach((s) => s.classList.toggle("hidden", s.id !== id));
};

setTimeout(() => show("register"), 2000);

document.addEventListener("click", (e) => {
  const id = e.target.id;
  if (id === "toLogin") show("login");
  if (id === "toRegister") show("register");
  if (id === "logout") show("login");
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