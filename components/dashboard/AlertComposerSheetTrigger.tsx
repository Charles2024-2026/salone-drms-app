"use client";

import { useState } from "react";
import AlertComposerSheet from "@/components/dashboard/AlertComposerSheet";

export default function AlertComposerSheetTrigger() {
  const [open, setOpen] = useState(false);
  
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark transition-colors"
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
        Send Alert
      </button>
      <AlertComposerSheet open={open} onClose={() => setOpen(false)} />
    </>
  );
}

