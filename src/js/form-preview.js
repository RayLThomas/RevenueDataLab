for (const form of document.querySelectorAll("[data-preview-form]")) {
  form.addEventListener("submit", async event => {
    event.preventDefault();
    const button = form.querySelector("button[type=submit]");
    if (button.disabled) return;

    const status = form.querySelector("[role=status]");
    const body = new URLSearchParams(new FormData(form));
    button.disabled = true;
    status.textContent = "Checking your test submission…";

    try {
      const response = await fetch(form.action, { method: "POST", body, redirect: "error" });
      const result = await response.json();
      status.textContent = result.message;
      if (response.ok) form.reset();
    } catch {
      status.textContent = "The local form receiver is unavailable. Try again when the form preview is running.";
    } finally {
      button.disabled = false;
    }
  });
}
