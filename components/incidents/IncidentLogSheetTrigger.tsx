"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import IncidentLogSheet from "./IncidentLogSheet";

export default function IncidentLogSheetTrigger() {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  const handleSuccess = () => {
    setOpen(false);
    router.refresh();
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark transition-colors"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
        Log New Incident
      </button>
      <IncidentLogSheet open={open} onClose={() => setOpen(false)} onSuccess={handleSuccess} />
    </>
  );
}

