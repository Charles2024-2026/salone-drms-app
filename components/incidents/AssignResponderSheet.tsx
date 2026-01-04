"use client";

import { useState } from "react";
import AssignResponderForm from "./AssignResponderForm";

interface AssignResponderSheetProps {
  open: boolean;
  onClose: () => void;
  incidentId: string;
  existingAssignments: string[];
  onSuccess?: () => void;
}

export default function AssignResponderSheet({
  open,
  onClose,
  incidentId,
  existingAssignments,
  onSuccess,
}: AssignResponderSheetProps) {
  if (!open) return null;

  const handleSuccess = () => {
    if (onSuccess) {
      onSuccess();
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div className="flex-1 bg-black/40" onClick={onClose} aria-hidden="true" />

      {/* Sheet - 70% width, slides from right */}
      <div className="w-full max-w-[70%] bg-white h-full shadow-2xl border-l border-border overflow-y-auto animate-[slideInRight_0.25s_ease-out]">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between sticky top-0 bg-white z-10">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Assign Responder</h2>
            <p className="text-xs text-foreground-muted">Assign a responder to this incident with a specific role</p>
          </div>
          <button
            onClick={onClose}
            className="text-sm text-foreground-muted hover:text-foreground px-2 py-1 rounded-lg hover:bg-background-secondary"
          >
            Close
          </button>
        </div>

        <div className="px-6 py-4">
          <AssignResponderForm
            incidentId={incidentId}
            existingAssignments={existingAssignments}
            onSuccess={handleSuccess}
            onCancel={onClose}
          />
        </div>
      </div>
    </div>
  );
}

