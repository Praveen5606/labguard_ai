/**
 * LabGuard AI – Signup page
 */
document.addEventListener("DOMContentLoaded", () => {
  // If already logged in, skip to choose
  if (localStorage.getItem("lg_token")) {
    window.location.href = "choose.html";
    return;
  }

  document.getElementById("signupForm").addEventListener("submit", handleSignup);
});

async function handleSignup(e) {
  e.preventDefault();
  const alertBox  = document.getElementById("alertBox");
  const submitBtn = document.getElementById("submitBtn");

  const email    = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  const confirm  = document.getElementById("confirm_password").value;

  // Client-side validation
  if (!email || !password || !confirm) {
    showAlert(alertBox, "Please fill in all fields.", "error");
    return;
  }
  if (password.length < 8) {
    showAlert(alertBox, "Password must be at least 8 characters.", "error");
    return;
  }
  if (password !== confirm) {
    showAlert(alertBox, "Passwords do not match.", "error");
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "Creating account…";

  try {
    const { ok, data } = await apiPost("/api/auth/signup", {
      email, password, confirm_password: confirm,
    });

    if (ok && data.success) {
      localStorage.setItem("lg_token", data.token);
      showAlert(alertBox, "Account created! Redirecting…", "success");
      setTimeout(() => {
        window.location.href = data.profileComplete ? "choose.html" : "profile.html";
      }, 800);
    } else {
      showAlert(alertBox, data.message || "Signup failed.", "error");
    }
  } catch (err) {
    showAlert(alertBox, "Cannot reach the server. Is the backend running?", "error");
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Create Account";
  }
}

function showAlert(el, msg, type) {
  el.textContent = msg;
  el.className   = `alert alert-${type}`;
  el.style.display = "block";
}
