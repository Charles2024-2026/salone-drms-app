"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import AssignResponderSheet from "./AssignResponderSheet";

interface AssignResponderSheetTriggerProps {
  incidentId: string;
  existingAssignments: string[];
  onSuccess?: () => void;
}

export default function AssignResponderSheetTrigger({
  incidentId,
  existingAssignments,
  onSuccess,
}: AssignResponderSheetTriggerProps) {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  const handleSuccess = () => {
    setOpen(false);
    router.refresh(); // Refresh the page to show the new assignment
    if (onSuccess) {
      onSuccess();
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark transition-colors"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
        </svg>
        Assign Responder
      </button>
      <AssignResponderSheet
        open={open}
        onClose={() => setOpen(false)}
        incidentId={incidentId}
        existingAssignments={existingAssignments}
        onSuccess={handleSuccess}
      />
    </>
  );
}

