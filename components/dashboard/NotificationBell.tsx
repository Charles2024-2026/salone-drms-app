"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { Bell } from "lucide-react";

type NotificationItem = {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  actionUrl?: string | null;
  type: string;
};

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const unreadCount = items.filter((n) => !n.isRead).length;

  async function loadNotifications() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/notifications");
      const json = (await res.json()) as { notifications?: NotificationItem[]; error?: string };
      if (!res.ok) {
        setError(json.error || "Failed to load notifications.");
        return;
      }
      setItems(json.notifications || []);
    } catch {
      setError("Failed to load notifications.");
    } finally {
      setLoading(false);
    }
  }

  async function markAllRead() {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ all: true }),
    });
    setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
  }

  useEffect(() => {
    if (open && items.length === 0 && !loading) {
      void loadNotifications();
    }
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="relative inline-flex items-center justify-center h-9 w-9 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-100 transition-colors"
        aria-label="Notifications"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] rounded-full bg-amber-500 text-[10px] font-semibold flex items-center justify-center text-slate-900 px-1">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-slate-900 text-slate-100 rounded-xl shadow-xl shadow-black/40 border border-slate-700 z-50">
          <div className="px-4 py-3 border-b border-slate-700 flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold">Notifications</p>
              <p className="text-xs text-slate-400">
                {unreadCount > 0 ? `${unreadCount} unread` : "All caught up"}
              </p>
            </div>
            {items.length > 0 && unreadCount > 0 && (
              <button
                onClick={markAllRead}
                className="text-xs text-emerald-400 hover:text-emerald-300"
              >
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto">
            {loading && (
              <div className="px-4 py-6 text-sm text-slate-400 text-center">Loading…</div>
            )}
            {error && !loading && (
              <div className="px-4 py-3 text-xs text-red-400 text-center">{error}</div>
            )}
            {!loading && !error && items.length === 0 && (
              <div className="px-4 py-6 text-sm text-slate-400 text-center">
                No notifications yet.
              </div>
            )}
            {!loading &&
              !error &&
              items.map((n) => (
                <div
                  key={n.id}
                  className={`px-4 py-3 text-sm border-b border-slate-800 last:border-b-0 ${
                    n.isRead ? "bg-slate-900" : "bg-slate-800/60"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-1 h-2 w-2 rounded-full bg-emerald-400 flex-shrink-0 opacity-80" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{n.title}</p>
                      <p className="text-xs text-slate-300 mt-1 line-clamp-2">{n.message}</p>
                      <p className="text-[11px] text-slate-500 mt-1">
                        {new Date(n.createdAt).toLocaleString("en-GB")}
                      </p>
                      {n.actionUrl && (
                        <Link
                          href={n.actionUrl}
                          className="inline-flex mt-2 text-[11px] text-emerald-400 hover:text-emerald-300"
                          onClick={() => setOpen(false)}
                        >
                          View details
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              ))}
          </div>

          <div className="px-4 py-2 border-t border-slate-700 text-xs text-slate-400 flex justify-between">
            <Link href="/dashboard/alerts" onClick={() => setOpen(false)} className="hover:text-emerald-300">
              View alerts
            </Link>
            <Link href="/dashboard/notifications" onClick={() => setOpen(false)} className="hover:text-emerald-300">
              View all
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}


