/**
 * LabGuard AI – Choose page
 * Checks profile completeness; redirects to profile page if incomplete.
 */
document.addEventListener("DOMContentLoaded", async () => {
  try {
    const { ok, data } = await apiGet("/api/profile/status");
    if (ok && data.success && !data.complete) {
      window.location.href = "profile.html";
    }
  } catch (_) {
    // silently ignore – user can still navigate
  }
});
