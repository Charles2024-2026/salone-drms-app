"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import IncidentCommentForm from "./IncidentCommentForm";

interface Comment {
  id: string;
  text: string;
  createdAt: string;
  user: {
    name: string | null;
  };
}

interface IncidentCommentsSectionProps {
  incidentId: string;
  initialComments: Comment[];
  userName: string | null | undefined;
}

export default function IncidentCommentsSection({
  incidentId,
  initialComments,
  userName,
}: IncidentCommentsSectionProps) {
  const router = useRouter();
  const [comments, setComments] = useState<Comment[]>(initialComments);

  const handleCommentSuccess = () => {
    router.refresh();
  };

  return (
    <div className="bg-white rounded-xl border border-border overflow-hidden">
      <div className="px-6 py-4 border-b border-border flex items-center justify-between">
        <h2 className="font-semibold text-foreground">Comments</h2>
        <span className="text-sm text-foreground-muted">{comments.length} comments</span>
      </div>
      <div className="p-6">
        {/* Add comment form */}
        <div className="flex gap-3 mb-6">
          <div className="h-9 w-9 rounded-full bg-primary text-white flex items-center justify-center text-sm font-semibold shrink-0">
            {userName?.charAt(0) || "U"}
          </div>
          <div className="flex-1">
            <IncidentCommentForm incidentId={incidentId} onSuccess={handleCommentSuccess} />
          </div>
        </div>

        {/* Comments list */}
        <div className="space-y-4">
          {comments.length === 0 ? (
            <p className="text-center text-foreground-muted text-sm">No comments yet</p>
          ) : (
            comments.map((comment) => (
              <div key={comment.id} className="flex gap-3">
                <div className="h-8 w-8 rounded-full bg-background-secondary text-foreground-muted flex items-center justify-center text-xs font-semibold shrink-0">
                  {comment.user.name?.charAt(0) || "?"}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-foreground text-sm">{comment.user.name || "Unknown"}</span>
                    <span className="text-xs text-foreground-muted">
                      {new Date(comment.createdAt).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                  <p className="text-sm text-foreground-muted mt-1">{comment.text}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

