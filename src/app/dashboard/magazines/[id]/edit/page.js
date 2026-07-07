import React from "react";
import MagazineEditor from "../../MagazineEditor";
import { requireAuth } from "@/lib/requireAuth";
import { getSiteForUser } from "@/lib/getSiteForUser";
import pool from "@/lib/db";
import { notFound } from "next/navigation";

export const metadata = {
  title: "Edit Magazine | CMS Admin",
  description: "Modify and save your monthly periodical issue details.",
};

export default async function EditMagazinePage({ params }) {
  const user = await requireAuth();
  if (!user) return null;

  const site = await getSiteForUser(user);
  if (!site) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold text-slate-900">Edit Magazine</h1>
        <p className="text-sm text-rose-600">
          No active site configured for your profile.
        </p>
      </div>
    );
  }

  const { id } = await params;

  let magazine = null;
  try {
    const [rows] = await pool.query("SELECT * FROM magazines WHERE idMagazines = ? LIMIT 1", [id]);
    if (rows && rows.length > 0) {
      magazine = rows[0];
    }
  } catch (err) {
    console.error("Failed to query magazine by id:", err);
  }

  if (!magazine) {
    notFound();
  }

  // Format date to local standard so client date input parses it
  if (magazine.magazine_date) {
    const d = new Date(magazine.magazine_date);
    const pad = (n) => String(n).padStart(2, "0");
    magazine.formatted_date = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">
          Edit Magazine
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Site: <span className="font-semibold text-slate-700">{site.name}</span>
        </p>
      </div>
      <MagazineEditor siteId={site.id} magazine={magazine} />
    </div>
  );
}
