/**
 * LabGuard AI – Profile page
 */
document.addEventListener("DOMContentLoaded", async () => {
  await loadProfile();
  document.getElementById("profileForm").addEventListener("submit", handleSave);
});

async function loadProfile() {
  try {
    const { ok, data } = await apiGet("/api/profile");
    if (ok && data.success) {
      const p = data.profile;
      if (p.name)         document.getElementById("name").value         = p.name;
      if (p.age)          document.getElementById("age").value          = p.age;
      if (p.gender)       document.getElementById("gender").value       = p.gender;
      if (p.blood_group)  document.getElementById("blood_group").value  = p.blood_group;
      if (p.height)       document.getElementById("height").value       = p.height;
      if (p.weight)       document.getElementById("weight").value       = p.weight;
    }
  } catch (_) {
    // silently fail – form stays empty
  }
}

async function handleSave(e) {
  e.preventDefault();
  const alertBox = document.getElementById("alertBox");
  const saveBtn  = document.getElementById("saveBtn");

  const payload = {
    name:        document.getElementById("name").value.trim(),
    age:         document.getElementById("age").value,
    gender:      document.getElementById("gender").value,
    blood_group: document.getElementById("blood_group").value,
    height:      document.getElementById("height").value,
    weight:      document.getElementById("weight").value,
  };

  // Basic client-side check
  const missing = Object.entries(payload).filter(([, v]) => !v).map(([k]) => k);
  if (missing.length) {
    showAlert(alertBox, `Please fill in: ${missing.join(", ")}`, "error");
    return;
  }

  saveBtn.disabled     = true;
  saveBtn.textContent  = "Saving…";

  try {
    const { ok, data } = await apiPut("/api/profile", payload);
    if (ok && data.success) {
      showAlert(alertBox, "Profile saved! Redirecting to dashboard…", "success");
      setTimeout(() => { window.location.href = "choose.html"; }, 900);
    } else {
      showAlert(alertBox, data.message || "Save failed.", "error");
    }
  } catch (_) {
    showAlert(alertBox, "Cannot reach the server.", "error");
  } finally {
    saveBtn.disabled    = false;
    saveBtn.textContent = "Save Profile & Continue";
  }
}

function showAlert(el, msg, type) {
  el.textContent = msg;
  el.className   = `alert alert-${type}`;
  el.style.display = "block";
}
