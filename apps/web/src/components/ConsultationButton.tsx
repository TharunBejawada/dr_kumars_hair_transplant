"use client";

import type { ReactNode } from "react";

interface Props {
  children: ReactNode;
  className?: string;
}

/** Button that opens the global ConsultationPopup modal on click. */
export default function ConsultationButton({ children, className }: Props) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new CustomEvent("open-consultation-popup"))}
      className={`${className ?? ""} cursor-pointer`}
    >
      {children}
    </button>
  );
}
