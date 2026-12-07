"use client";

import { Printer } from "lucide-react";

export function ResumePrintButton() {
  return (
    <button
      type="button"
      className="button button-primary"
      onClick={() => window.print()}
    >
      Print / Save as PDF <Printer size={15} />
    </button>
  );
}
