const countdown = document.querySelector("[data-home-countdown]");
const timeLabel = countdown.querySelector("span");
const deadline = performance.now() + 5000;
countdown.hidden = false;

function updateCountdown() {
  const remaining = deadline - performance.now();
  if (remaining <= 0) {
    window.location.replace("/");
    return;
  }

  const seconds = Math.ceil(remaining / 1000);
  timeLabel.textContent = seconds + (seconds === 1 ? " second" : " seconds");
  window.setTimeout(updateCountdown, remaining - (seconds - 1) * 1000);
}

updateCountdown();
