/**
 * LabGuard AI – Login page
 */
document.addEventListener("DOMContentLoaded", () => {
  if (localStorage.getItem("lg_token")) {
    window.location.href = "choose.html";
    return;
  }

  document.getElementById("loginForm").addEventListener("submit", handleLogin);
});

async function handleLogin(e) {
  e.preventDefault();
  const alertBox  = document.getElementById("alertBox");
  const submitBtn = document.getElementById("submitBtn");

  const email    = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  if (!email || !password) {
    showAlert(alertBox, "Please enter your email and password.", "error");
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "Logging in…";

  try {
    const { ok, data } = await apiPost("/api/auth/login", { email, password });

    if (ok && data.success) {
      localStorage.setItem("lg_token", data.token);
      showAlert(alertBox, "Login successful! Redirecting…", "success");
      setTimeout(() => {
        window.location.href = data.profileComplete ? "choose.html" : "profile.html";
      }, 600);
    } else {
      showAlert(alertBox, data.message || "Login failed.", "error");
    }
  } catch (err) {
    showAlert(alertBox, "Cannot reach the server. Is the backend running?", "error");
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Log In";
  }
}

function showAlert(el, msg, type) {
  el.textContent = msg;
  el.className   = `alert alert-${type}`;
  el.style.display = "block";
}
