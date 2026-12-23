import { toast } from "../ui/feedback.js";

// Use the same sound and animation runtime on both sets of pages.
export async function setupSecrets(session) {
  window.BJ = {
    session,
    toast,
    still: matchMedia("(prefers-reduced-motion: reduce)").matches,
  };
  for (const name of ["conta", "sons", "efeitos", "segredos"]) {
    await new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "/assets/js/nucleo/" + name + ".js";
      script.onload = resolve;
      script.onerror = reject;
      document.body.append(script);
    });
  }
}
