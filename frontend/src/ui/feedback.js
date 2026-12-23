let timeout;
export function toast(message, duration = 2600) {
  const box = document.getElementById("toast");
  box.textContent = message;
  box.classList.add("on");
  clearTimeout(timeout);
  timeout = setTimeout(() => box.classList.remove("on"), duration);
}
