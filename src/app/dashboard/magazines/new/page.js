import React from "react";
import MagazineEditor from "../MagazineEditor";
import { requireAuth } from "@/lib/requireAuth";
import { getSiteForUser } from "@/lib/getSiteForUser";

export const metadata = {
  title: "Create New Magazine | CMS Admin",
  description: "Publish a new monthly periodical or magazine.",
};

export default async function NewMagazinePage() {
  const user = await requireAuth();
  if (!user) return null;

  const site = await getSiteForUser(user);
  if (!site) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold text-slate-900">Create New Magazine</h1>
        <p className="text-sm text-rose-600">
          No active site configured for your profile.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">
          Create New Magazine
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Site: <span className="font-semibold text-slate-700">{site.name}</span>
        </p>
      </div>
      <MagazineEditor siteId={site.id} />
    </div>
  );
}
