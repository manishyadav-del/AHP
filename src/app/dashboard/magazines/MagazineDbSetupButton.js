"use client";

import { useState, useEffect } from "react";
import { Wrench, CheckCircle2, Loader2, AlertCircle, X } from "lucide-react";
import { toast } from "sonner";

export default function MagazineDbSetupButton() {
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState(null);
  const [dismissed, setDismissed] = useState(false);
  const [needsSetup, setNeedsSetup] = useState(null); // null = checking, true = needed, false = done

  // Check if migration is needed by attempting a quick GET
  useEffect(() => {
    fetch("/api/admin/magazines/setup")
      .then((r) => r.json())
      .then((data) => {
        if (data.ok) {
          const allExist = data.results?.every((r) => r.includes("already exists"));
          setNeedsSetup(!allExist);
          setResults(data.results);
        }
      })
      .catch(() => setNeedsSetup(false));
  }, []);

  const runSetup = async () => {
    setRunning(true);
    try {
      const res = await fetch("/api/admin/magazines/setup");
      const data = await res.json();
      if (res.ok && data.ok) {
        setResults(data.results || []);
        setNeedsSetup(false);
        toast.success("Database columns verified successfully!");
      } else {
        toast.error(data.error || "Setup failed");
      }
    } catch {
      toast.error("Failed to run DB setup");
    } finally {
      setRunning(false);
    }
  };

  // Don't show if dismissed or setup not needed
  if (dismissed || needsSetup === false) return null;
  // Show loading state
  if (needsSetup === null) return null;

  return (
    <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start justify-between gap-4">
      <div className="flex items-start gap-3 flex-1">
        <AlertCircle size={16} className="text-amber-600 flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <p className="text-xs font-bold text-amber-800">One-Time DB Migration Required</p>
          <p className="text-[11px] text-amber-600 mt-0.5 mb-3">
            New columns (status, SEO fields) need to be added to your magazine table.
          </p>
          <button
            onClick={runSetup}
            disabled={running}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-600 hover:bg-amber-700 disabled:bg-amber-400 text-white text-xs font-bold rounded-lg transition cursor-pointer"
          >
            {running ? (
              <><Loader2 size={11} className="animate-spin" /> Running...</>
            ) : (
              <><Wrench size={11} /> Run Migration</>
            )}
          </button>
          {results && (
            <div className="mt-2 space-y-0.5">
              {results.map((r, i) => (
                <div key={i} className="flex items-center gap-1.5 text-[10px] text-slate-600">
                  <CheckCircle2 size={10} className="text-green-500 flex-shrink-0" />
                  {r}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <button
        onClick={() => setDismissed(true)}
        className="text-amber-400 hover:text-amber-600 transition flex-shrink-0"
      >
        <X size={14} />
      </button>
    </div>
  );
}
