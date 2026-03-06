/**
 * LabGuard AI – Auth utilities (shared across app pages)
 */

/** Redirect to login if no token present */
function requireAuth() {
  if (!localStorage.getItem("lg_token")) {
    window.location.href = "login.html";
  }
}

/** Clear session and go to login */
function logout() {
  localStorage.removeItem("lg_token");
  window.location.href = "login.html";
}

/** Wire up the logout button found on every app page */
document.addEventListener("DOMContentLoaded", () => {
  requireAuth();

  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", logout);
  }
});
