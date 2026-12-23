// Calculations use the .NET API. Keep the offline preview usable when the API is unavailable.
// Only the most recent edit may update a field, even when responses arrive out of order.
(() => {
  const pending = new Map();
  BJ.calculate = async (tool, values, apply, post = false) => {
    pending.get(tool)?.abort();
    const controller = new AbortController();
    pending.set(tool, controller);
    if (!values) return;
    const body = post ? JSON.stringify(values) : undefined;
    const query = post ? "" : "?" + new URLSearchParams(values);
    setTimeout(async () => {
      if (controller.signal.aborted) return;
      try {
        await BJ.conta;
        if (!BJ.online) return;
        const res = await BJ.fetch("/api/tools/" + tool + query, {
          method: post ? "POST" : "GET",
          body,
          signal: controller.signal,
          headers: post ? { "Content-Type": "application/json" } : {},
        });
        if (!res.ok) return;
        const result = await res.json();
        if (!controller.signal.aborted) apply(result);
      } catch {
        /* Immediate local preview remains available. */
      }
    }, 110);
  };
})();
