"use client";

import { AnimatePresence, motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { PANEL_COPY } from "@/constants/auth";

export function PanelCopy() {
  const pathname = usePathname();
  const path = pathname in PANEL_COPY ? pathname : "/login";
  const { headline, description } = PANEL_COPY[path];

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={path}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -16 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="flex flex-col gap-5"
      >
        <p className="text-[clamp(2rem,min(3.34vw,5.5vh),3rem)] leading-none font-extrabold tracking-tight text-white">
          {headline.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </p>
        <p className="text-lg leading-7 text-[#f4f4f4]">{description}</p>
      </motion.div>
    </AnimatePresence>
  );
}
