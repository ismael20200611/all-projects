
const form = document.getElementById("loginForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const feedback = document.getElementById("feedback");
const button = document.getElementById("loginButton");
const toggle = document.getElementById("togglePassword");

toggle.addEventListener("click", () => {
  const reveal = passwordInput.type === "password";
  passwordInput.type = reveal ? "text" : "password";
  toggle.textContent = reveal ? "◎" : "◉";
});

function showError(message) {
  feedback.textContent = message;
  feedback.classList.remove("show");
  void feedback.offsetWidth;
  feedback.classList.add("show");
}

[emailInput, passwordInput].forEach(input => {
  input.addEventListener("input", () => {
    feedback.classList.remove("show");
  });
});

form.addEventListener("submit", async event => {
  event.preventDefault();
  feedback.classList.remove("show");

  if (!emailInput.value.trim() || !passwordInput.value) {
    showError("Please enter your email and password.");
    return;
  }

  button.disabled = true;
  button.querySelector(".button-label").textContent = "Checking access…";

  try {
    const response = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: emailInput.value.trim(),
        password: passwordInput.value
      })
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      showError(
        result.message || "Incorrect email or password. Try again."
      );
      passwordInput.value = "";
      passwordInput.focus();
      return;
    }

    window.location.replace("/home.html");

  } catch (error) {
    showError("Connection error. Please try again.");
  } finally {
    button.disabled = false;
    button.querySelector(".button-label").textContent = "Enter my space";
  }
});
