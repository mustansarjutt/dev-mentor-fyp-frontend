const GH_DEFAULT_BUTTON =
  "border border-gh-border bg-gh-subtle text-gh-fg not-disabled:hover:border-gh-neutral not-disabled:hover:bg-gh-canvas";

export const variants = {
  primary:
    "border border-gh-fg/10 bg-gh-success-emphasis text-white not-disabled:hover:brightness-110",
  outline: GH_DEFAULT_BUTTON,
  secondary: GH_DEFAULT_BUTTON,
  danger:
    "border border-gh-border bg-gh-subtle text-gh-danger not-disabled:hover:border-gh-danger-emphasis not-disabled:hover:bg-gh-danger-emphasis not-disabled:hover:text-white focus-visible:ring-gh-danger/30",
};

const GH_BUTTON_BASE =
  "group inline-flex h-12 items-center justify-center gap-2 rounded-lg px-6 text-[15px] font-semibold transition outline-hidden focus-visible:ring-4 focus-visible:ring-gh-accent/30";

export const GH_BUTTON_STYLES = {
  primary: `${GH_BUTTON_BASE} bg-gh-success-emphasis text-white shadow-[inset_0_0_0_1px_rgb(31_35_40/0.15),0_8px_24px_-12px_rgb(31_136_61/0.6)] hover:brightness-110`,
  secondary: `${GH_BUTTON_BASE} border border-gh-border bg-gh-subtle text-gh-fg hover:border-gh-neutral hover:bg-gh-canvas`,
};

export const GH_ICON_BUTTON =
  "size-9 rounded-md border border-gh-border text-gh-muted hover:bg-gh-subtle hover:text-gh-fg focus-visible:ring-gh-accent/30";

export const GH_LABEL =
  "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap";

export const GH_TONES = {
  neutral: "border-gh-border text-gh-muted",
  accent: "border-gh-accent/40 bg-gh-accent/10 text-gh-accent",
  success: "border-gh-success/40 bg-gh-success/10 text-gh-success",
  attention: "border-gh-attention/40 bg-gh-attention/10 text-gh-attention",
  danger: "border-gh-danger/40 bg-gh-danger/10 text-gh-danger",
  done: "border-gh-done/40 bg-gh-done/10 text-gh-done",
};

export const GH_COUNTER =
  "rounded-full bg-gh-neutral/20 px-1.5 py-0.5 text-xs leading-none font-medium text-gh-fg";
