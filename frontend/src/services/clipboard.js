export async function copyText(text) {
  if (!text) return false;
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older browsers may still support copying the native selection.
    const previous = document.activeElement;
    const field = document.createElement("textarea");
    field.className = "clipboard-helper";
    field.value = text;
    document.body.append(field);
    try {
      field.select();
      return document.execCommand("copy") === true;
    } catch {
      return false;
    } finally {
      field.remove();
      previous?.focus({ preventScroll: true });
    }
  }
}
