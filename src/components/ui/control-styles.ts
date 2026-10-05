const controlBase =
  "w-full border bg-white outline-hidden transition placeholder:text-slate-400 focus:border-brand focus:ring-3 focus:ring-brand/15";

export const controlSizes = {
  md: "h-[42px] rounded-lg border-slate-200 text-sm leading-5",
  lg: "h-12 rounded-xl border-slate-200 text-sm",
  xl: "h-13 rounded-xl border-slate-300 text-[15px]",
};

export type ControlSize = keyof typeof controlSizes;

export function controlStyles(size: ControlSize = "md") {
  return `${controlBase} ${controlSizes[size]}`;
}
