"use client";

import { useState, useEffect } from "react";
import IncidentUpdateForm from "./IncidentUpdateForm";

interface AddIncidentUpdateSheetProps {
  incidentId: string;
  currentStatus: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function AddIncidentUpdateSheet({
  incidentId,
  currentStatus,
  isOpen,
  onClose,
  onSuccess,
}: AddIncidentUpdateSheetProps) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSuccess = () => {
    onSuccess?.();
    onClose();
  };

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/50 z-40 transition-opacity"
        onClick={onClose}
      />

      {/* Sheet */}
      <div className="fixed right-0 top-0 bottom-0 w-full max-w-2xl bg-white shadow-2xl z-50 transform transition-transform overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-foreground">Add Incident Update</h2>
            <button
              onClick={onClose}
              className="rounded-lg p-2 hover:bg-background-secondary transition-colors"
              aria-label="Close"
            >
              <svg className="w-5 h-5 text-foreground-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Form */}
          <IncidentUpdateForm
            incidentId={incidentId}
            currentStatus={currentStatus}
            onSuccess={handleSuccess}
            onCancel={onClose}
          />
        </div>
      </div>
    </>
  );
}

