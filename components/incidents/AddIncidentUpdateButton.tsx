"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import AddIncidentUpdateSheet from "./AddIncidentUpdateSheet";
import { Plus } from "lucide-react";

interface AddIncidentUpdateButtonProps {
  incidentId: string;
  currentStatus: string;
}

export default function AddIncidentUpdateButton({
  incidentId,
  currentStatus,
}: AddIncidentUpdateButtonProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);

  const handleSuccess = () => {
    router.refresh();
    setIsOpen(false);
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark transition-colors"
      >
        <Plus className="h-4 w-4" />
        Add Update
      </button>
      <AddIncidentUpdateSheet
        incidentId={incidentId}
        currentStatus={currentStatus}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        onSuccess={handleSuccess}
      />
    </>
  );
}

