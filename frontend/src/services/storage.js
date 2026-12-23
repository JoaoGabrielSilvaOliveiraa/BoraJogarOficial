// Keep the original local storage keys for visitors on the same origin.
export const storageKeys = {
  settings: "vasc",
  saved: "vasc-my",
  nick: "bj-lnick",
};

export function read(key, fallback) {
  try {
    const data = localStorage.getItem(key);
    if (data === null) return fallback;
    return key === storageKeys.nick ? data : (JSON.parse(data) ?? fallback);
  } catch {
    return fallback;
  }
}
export function save(key, value) {
  try {
    localStorage.setItem(
      key,
      key === storageKeys.nick ? value : JSON.stringify(value),
    );
    return true;
  } catch {
    return false;
  }
}
