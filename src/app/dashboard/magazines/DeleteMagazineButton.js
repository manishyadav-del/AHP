"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function DeleteMagazineButton({ id }) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this magazine issue? This action cannot be undone.")) {
      return;
    }

    setIsDeleting(true);
    try {
      const res = await fetch(`/api/admin/magazines/${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        toast.success("Magazine deleted successfully");
        router.refresh();
      } else {
        const data = await res.json();
        toast.error(data.error || "Failed to delete magazine");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete magazine");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <button
      onClick={handleDelete}
      disabled={isDeleting}
      className="inline-flex p-1.5 hover:bg-rose-50 rounded-lg text-slate-500 hover:text-rose-600 transition disabled:opacity-50"
      title="Delete Magazine"
    >
      {isDeleting ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
    </button>
  );
}
