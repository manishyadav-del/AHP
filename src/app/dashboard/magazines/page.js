import React from "react";
import Link from "next/link";
import { requireAuth } from "@/lib/requireAuth";
import { getSiteForUser } from "@/lib/getSiteForUser";
import pool from "@/lib/db";
import { redirect } from "next/navigation";
import {
  BookOpen,
  Plus,
  Edit,
  Trash2,
  Calendar,
  Tag,
  Clock,
  Sparkles,
} from "lucide-react";
import DeleteMagazineButton from "./DeleteMagazineButton";
import MagazineDbSetupButton from "./MagazineDbSetupButton";

export const metadata = {
  title: "Magazine Management | CMS Admin",
  description: "Create, publish, edit and schedule monthly periodicals and magazines.",
};

export default async function MagazinesAdmin() {
  const user = await requireAuth();
  if (!user) return null;
  if (user.globalRole === "VIEWER") redirect("/admin/dashboard");

  const site = await getSiteForUser(user);
  if (!site) {
    return (
      <div className="p-8">
        <h1 className="text-2xl font-bold text-slate-900">Magazine Management</h1>
        <p className="mt-4 text-sm text-rose-600">
          No active site configured for your profile.
        </p>
      </div>
    );
  }

  // Fetch all magazines from pool
  let magazines = [];
  try {
    const [rows] = await pool.query("SELECT * FROM magazines ORDER BY magazine_date DESC");
    magazines = rows || [];
  } catch (err) {
    console.error("Failed to query magazines table:", err);
  }

  // Metrics
  const totalCount = magazines.length;
  const publishedCount = magazines.filter((m) => m.status !== "DRAFT").length;
  const draftCount = totalCount - publishedCount;

  return (
    <div className="space-y-6">
      {/* DB Setup Banner */}
      <MagazineDbSetupButton />
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">
            Magazine Management
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Site:{" "}
            <span className="font-semibold text-slate-700">{site.name}</span>
          </p>
        </div>
        <Link
          href="/dashboard/magazines/new"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md shadow-indigo-600/10 transition-all duration-200"
        >
          <Plus size={14} />
          Create New Magazine
        </Link>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600">
            <BookOpen size={18} />
          </div>
          <div>
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Total Issues
            </div>
            <div className="text-2xl font-bold text-slate-900">{totalCount}</div>
          </div>
        </div>
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-green-50 text-green-600">
            <Clock size={18} />
          </div>
          <div>
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Published
            </div>
            <div className="text-2xl font-bold text-slate-900">{publishedCount}</div>
          </div>
        </div>
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600">
            <Tag size={18} />
          </div>
          <div>
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Drafts
            </div>
            <div className="text-2xl font-bold text-slate-900">{draftCount}</div>
          </div>
        </div>
      </div>

      {/* Magazines List Table */}
      <div className="bg-white border border-slate-100 rounded-2xl shadow-xs overflow-hidden">
        {magazines.length === 0 ? (
          <div className="p-12 text-center">
            <BookOpen size={48} className="mx-auto text-slate-300 mb-4" />
            <h3 className="text-lg font-bold text-slate-800">No Magazines Found</h3>
            <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
              Create your first monthly periodical issue using the creator form.
            </p>
            <Link
              href="/dashboard/magazines/new"
              className="inline-flex items-center gap-1.5 mt-4 px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg transition"
            >
              Get Started
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="py-4 px-6">Magazine Details</th>
                  <th className="py-4 px-6">Category</th>
                  <th className="py-4 px-6">Issue Date</th>
                  <th className="py-4 px-6">Status</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {magazines.map((mag) => (
                  <tr key={mag.idMagazines} className="hover:bg-slate-50/50 transition">
                    <td className="py-4 px-6 flex items-center gap-4">
                      {mag.magazine_cover_image ? (
                        <img
                          src={mag.magazine_cover_image}
                          alt={mag.magazine_title}
                          className="w-12 h-16 object-cover rounded shadow-xs border bg-slate-50 flex-shrink-0"
                        />
                      ) : (
                        <div className="w-12 h-16 rounded bg-slate-100 flex items-center justify-center text-slate-400 font-bold border flex-shrink-0">
                          📖
                        </div>
                      )}
                      <div>
                        <h4 className="font-bold text-slate-800 hover:text-indigo-600 transition">
                          <Link href={`/dashboard/magazines/${mag.idMagazines}/edit`}>
                            {mag.magazine_title}
                          </Link>
                        </h4>
                        <span className="text-[10px] font-mono text-slate-400 block mt-0.5">
                          ID: {mag.magazine_id}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-medium">
                        {mag.magazine_category || "General"}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-sm text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Calendar size={12} className="text-slate-400" />
                        {new Date(mag.magazine_date).toLocaleDateString("en-US", {
                          month: "long",
                          year: "numeric",
                        })}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                          mag.status === "DRAFT"
                            ? "bg-amber-50 text-amber-700"
                            : "bg-green-50 text-green-700"
                        }`}
                      >
                        {mag.status || "PUBLISHED"}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right space-x-2">
                      <Link
                        href={`/dashboard/magazines/${mag.idMagazines}/edit`}
                        className="inline-flex p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-indigo-600 transition"
                        title="Edit Magazine"
                      >
                        <Edit size={16} />
                      </Link>
                      <DeleteMagazineButton id={mag.idMagazines} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
