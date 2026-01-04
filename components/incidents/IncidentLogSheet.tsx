"use client";

import { useState } from "react";
import IncidentLogForm from "./IncidentLogForm";

interface IncidentLogSheetProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function IncidentLogSheet({ open, onClose, onSuccess }: IncidentLogSheetProps) {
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
      <div
        className="flex-1 bg-black/40"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Sheet - 70% width, slides from right */}
      <div className="w-full max-w-[70%] bg-white h-full shadow-2xl border-l border-border overflow-y-auto animate-[slideInRight_0.25s_ease-out]">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between sticky top-0 bg-white z-10">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Log New Incident</h2>
            <p className="text-xs text-foreground-muted">
              Report a new incident that requires immediate attention
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-sm text-foreground-muted hover:text-foreground px-2 py-1 rounded-lg hover:bg-background-secondary"
          >
            Close
          </button>
        </div>

        <div className="px-6 py-4">
          <IncidentLogForm onSuccess={handleSuccess} onCancel={onClose} />
        </div>
      </div>
    </div>
  );
}

