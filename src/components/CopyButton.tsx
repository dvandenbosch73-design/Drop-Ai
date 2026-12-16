import { useEffect, useRef, useState } from "react";

/**
 * Copy-to-clipboard button with a visible "copied" confirmation.
 *
 * Clipboard writes need a secure context; the fallback below covers the case
 * where `navigator.clipboard` is unavailable (plain-http origin, older
 * browser) by selecting a hidden textarea and using the legacy command. If both
 * fail, the button says so instead of silently doing nothing.
 */
export function CopyButton({
  text,
  label = "Copy",
  copiedLabel = "Copied",
  className = "",
}: {
  text: string;
  label?: string;
  copiedLabel?: string;
  className?: string;
}) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  function flash(next: "copied" | "failed") {
    setState(next);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2200);
  }

  async function copy() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        flash("copied");
        return;
      }
      throw new Error("no clipboard api");
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      let ok = false;
      try {
        ok = document.execCommand("copy");
      } catch {
        ok = false;
      }
      document.body.removeChild(area);
      flash(ok ? "copied" : "failed");
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className={[
        "rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors",
        state === "copied"
          ? "border-good/40 bg-good/10 text-good"
          : state === "failed"
            ? "border-bad/40 bg-bad/10 text-bad"
            : "border-line bg-white/[0.03] text-muted hover:border-line-soft hover:text-ink",
        className,
      ].join(" ")}
    >
      {state === "copied" ? copiedLabel : state === "failed" ? "Copy failed — select the text" : label}
    </button>
  );
}
