"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Image as ImageIcon,
  Calendar,
  Save,
  Loader2,
  AlertCircle,
  Tag,
  Link as LinkIcon,
  ExternalLink,
  CheckCircle2,
  BookOpen,
  Eye,
  EyeOff,
  Upload,
} from "lucide-react";
import MediaPickerModal from "@/components/media/MediaPickerModal";

function generateSlug(title) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export default function MagazineEditor({ siteId, magazine }) {
  const router = useRouter();
  const isEditMode = !!magazine;

  // Form States
  const [title, setTitle] = useState(magazine?.magazine_title || "");
  const [magazineId, setMagazineId] = useState(magazine?.magazine_id || "");
  const [description, setDescription] = useState(magazine?.magazine_description || "");
  const [tags, setTags] = useState(magazine?.magazine_tags || "");
  const [coverImage, setCoverImage] = useState(magazine?.magazine_cover_image || "");
  const [magazineLink, setMagazineLink] = useState(magazine?.magazine_link || "");
  const [magCloudLink, setMagCloudLink] = useState(magazine?.MagCloudLink || "");
  const [issueDate, setIssueDate] = useState(magazine?.formatted_date || "");
  const [category, setCategory] = useState(magazine?.magazine_category || "Wellness");
  const [status, setStatus] = useState(magazine?.status || "PUBLISHED");

  // SEO States
  const [seoTitle, setSeoTitle] = useState(magazine?.seo_title || "");
  const [seoDescription, setSeoDescription] = useState(magazine?.seo_description || "");
  const [canonicalUrl, setCanonicalUrl] = useState(magazine?.canonical_url || "");
  const [ogImage, setOgImage] = useState(magazine?.og_image || "");

  const [pdfUrl, setPdfUrl] = useState(magazine?.pdf_url || "");
  const [featuredArticles, setFeaturedArticles] = useState(magazine?.featured_articles || "");

  const [showMediaPicker, setShowMediaPicker] = useState(false);
  const [mediaPickerTarget, setMediaPickerTarget] = useState("coverImage");

  const openMediaPicker = (target) => {
    setMediaPickerTarget(target);
    setShowMediaPicker(true);
  };

  const handleMediaSelect = (media) => {
    if (mediaPickerTarget === "coverImage") {
      setCoverImage(media.secureUrl || media.url);
    } else if (mediaPickerTarget === "ogImage") {
      setOgImage(media.secureUrl || media.url);
    } else if (mediaPickerTarget === "pdfUrl") {
      setPdfUrl(media.secureUrl || media.url);
    }
    setShowMediaPicker(false);
  };

  const [activeTab, setActiveTab] = useState("content");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [slug, setSlug] = useState(magazine?.magazine_slug || "");

  // Auto-generate magazine ID if empty
  useEffect(() => {
    if (!isEditMode && !magazineId) {
      setMagazineId(`mag_${Date.now()}`);
    }
  }, [isEditMode, magazineId]);

  // Auto-generate slug from title
  useEffect(() => {
    if (!isEditMode && title) {
      setSlug(generateSlug(title));
    }
  }, [title, isEditMode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !issueDate) {
      toast.error("Please fill in Title and Issue Date");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    const payload = {
      magazine_id: magazineId,
      magazine_title: title,
      magazine_description: description,
      magazine_tags: tags,
      magazine_cover_image: coverImage || null,
      magazine_link: magazineLink || null,
      MagCloudLink: magCloudLink || null,
      magazine_date: issueDate,
      magazine_category: category,
      status,
      seo_title: seoTitle || null,
      seo_description: seoDescription || null,
      canonical_url: canonicalUrl || null,
      og_image: ogImage || null,
      pdf_url: pdfUrl || null,
      featured_articles: featuredArticles || null,
    };

    try {
      const url = isEditMode
        ? `/api/admin/magazines/${magazine.idMagazines}`
        : "/api/admin/magazines";
      const method = isEditMode ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to save magazine.");
      }

      toast.success(
        isEditMode
          ? "✅ Magazine updated successfully!"
          : "🎉 Magazine published! It will appear on the Publications page."
      );
      router.push("/dashboard/magazines");
      router.refresh();
    } catch (err) {
      console.error(err);
      setError(err.message);
      toast.error(err.message || "Failed to save magazine.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const categoryOptions = [
    "Wellness", "Nutrition", "Mental Health", "Cardiology",
    "Fitness", "Longevity", "Diet", "Alternative Medicine", "General"
  ];

  return (
    <>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* ── Main Content Area ── */}
      <div className="lg:col-span-2 space-y-6">
        {/* Error banner */}
        {error && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-3">
            <AlertCircle className="text-rose-500 flex-shrink-0 mt-0.5" size={16} />
            <div>
              <p className="text-sm font-bold text-rose-800">Error Saving Magazine</p>
              <p className="text-xs text-rose-600 mt-0.5">{error}</p>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex border-b border-slate-200 gap-1">
          {["content", "seo"].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`py-2.5 px-5 font-bold text-xs uppercase tracking-wider border-b-2 transition-all ${
                activeTab === tab
                  ? "border-indigo-600 text-indigo-600"
                  : "border-transparent text-slate-400 hover:text-slate-600"
              }`}
            >
              {tab === "content" ? "📄 Magazine Content" : "🔍 SEO Settings"}
            </button>
          ))}
        </div>

        {activeTab === "content" ? (
          <div className="space-y-5">
            {/* Title */}
            <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Magazine Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Youthful Vitality & Longevity Guide"
                  required
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 transition"
                />
                {slug && (
                  <p className="text-[11px] text-slate-400 mt-1.5 font-mono">
                    Slug: <span className="text-indigo-500">/publication/{slug}</span>
                    {" "}
                    <a
                      href={`/publication/${slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-0.5 text-teal-500 hover:text-teal-600 ml-1"
                    >
                      Preview <ExternalLink size={10} />
                    </a>
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                    Reference ID
                  </label>
                  <input
                    type="text"
                    value={magazineId}
                    onChange={(e) => setMagazineId(e.target.value)}
                    placeholder="mag_2026_july"
                    className="w-full rounded-xl border border-slate-200 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 text-slate-700"
                  >
                    {categoryOptions.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs space-y-3">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                Magazine Description / Summary
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={6}
                placeholder="Write a compelling description of this magazine issue. This will appear on the publication detail page..."
                className="w-full rounded-xl border border-slate-200 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 resize-y"
              />
            </div>

            {/* PDF File / Embed URL */}
            <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs space-y-4">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Embedded PDF File / Document
                </label>
                <button
                  type="button"
                  onClick={() => openMediaPicker("pdfUrl")}
                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 font-bold rounded-lg text-[10px] transition cursor-pointer"
                >
                  <Upload size={10} /> Choose PDF from Library / Upload
                </button>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                  PDF URL
                </label>
                <input
                  type="text"
                  value={pdfUrl}
                  onChange={(e) => setPdfUrl(e.target.value)}
                  placeholder="https://... or /uploads/your-file.pdf"
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 font-mono"
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  Upload a PDF document to allow readers to view it directly in the embedded preview viewer.
                </p>
              </div>
            </div>

            {/* Featured Articles */}
            <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs space-y-3">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                Featured Articles (HTML or Text list)
              </label>
              <textarea
                value={featuredArticles}
                onChange={(e) => setFeaturedArticles(e.target.value)}
                rows={6}
                placeholder="💡 Write your featured articles listing here. You can write HTML list (e.g. <ul><li>Article 1</li></ul>) or plain text..."
                className="w-full rounded-xl border border-slate-200 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 font-mono"
              />
            </div>

            {/* Tags */}
            <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                Tags <span className="text-slate-300 font-normal">(comma-separated)</span>
              </label>
              <div className="relative">
                <Tag size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder="Longevity, Heart Care, Mindfulness, Nutrition"
                  className="w-full pl-9 rounded-xl border border-slate-200 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                />
              </div>
              {tags && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {tags.split(",").filter(t => t.trim()).map((tag, i) => (
                    <span key={i} className="inline-flex items-center px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-600 text-xs font-medium">
                      {tag.trim()}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">SEO Title</label>
                <input
                  type="text"
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                  placeholder="e.g. Youthful Vitality Guide | A Health Place"
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                />
                <span className={`text-[10px] mt-1 block ${seoTitle.length > 60 ? "text-rose-400" : "text-slate-400"}`}>
                  {seoTitle.length}/60 characters (recommended max)
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">SEO Description</label>
                <textarea
                  value={seoDescription}
                  onChange={(e) => setSeoDescription(e.target.value)}
                  placeholder="Search engine snippet description..."
                  rows={3}
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                />
                <span className={`text-[10px] mt-1 block ${seoDescription.length > 160 ? "text-rose-400" : "text-slate-400"}`}>
                  {seoDescription.length}/160 characters (recommended max)
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Canonical URL</label>
                <input
                  type="text"
                  value={canonicalUrl}
                  onChange={(e) => setCanonicalUrl(e.target.value)}
                  placeholder="https://ahealthplace.com/publication/your-slug"
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 font-mono text-xs"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">OG / Social Share Image URL</label>
                  <button
                    type="button"
                    onClick={() => openMediaPicker("ogImage")}
                    className="inline-flex items-center gap-1 px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 font-bold rounded-lg text-[10px] transition cursor-pointer"
                  >
                    <Upload size={10} /> Choose from Library / Upload
                  </button>
                </div>
                <input
                  type="text"
                  value={ogImage}
                  onChange={(e) => setOgImage(e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-slate-200 p-3 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-300 font-mono"
                />
                {ogImage && (
                  <div className="relative aspect-[1.91/1] w-48 rounded-lg overflow-hidden border mt-2">
                    <img src={ogImage} alt="OG Preview" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── Sidebar ── */}
      <div className="space-y-5">
        {/* Publish Box */}
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs space-y-4">
          <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider border-b border-slate-100 pb-3">
            Publish Settings
          </h3>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
              Issue Date <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Calendar size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="date"
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
                required
                className="w-full pl-9 rounded-xl border border-slate-200 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
              Visibility
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setStatus("PUBLISHED")}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold border transition-all ${
                  status === "PUBLISHED"
                    ? "bg-green-50 border-green-300 text-green-700"
                    : "bg-white border-slate-200 text-slate-500 hover:border-slate-300"
                }`}
              >
                <Eye size={12} /> Published
              </button>
              <button
                type="button"
                onClick={() => setStatus("DRAFT")}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold border transition-all ${
                  status === "DRAFT"
                    ? "bg-amber-50 border-amber-300 text-amber-700"
                    : "bg-white border-slate-200 text-slate-500 hover:border-slate-300"
                }`}
              >
                <EyeOff size={12} /> Draft
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full flex items-center justify-center gap-2 py-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold rounded-xl text-sm transition shadow-md shadow-indigo-600/20 cursor-pointer"
          >
            {isSubmitting ? (
              <><Loader2 size={15} className="animate-spin" /> Saving...</>
            ) : (
              <><Save size={15} /> {isEditMode ? "Update Magazine" : "Publish Magazine"}</>
            )}
          </button>

          {status === "PUBLISHED" && slug && (
            <a
              href={`/publication/${slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 w-full py-2.5 border border-teal-200 bg-teal-50 text-teal-600 rounded-xl text-xs font-bold hover:bg-teal-100 transition"
            >
              <ExternalLink size={12} /> View on Publication Page
            </a>
          )}
        </div>

        {/* Cover Image */}
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs space-y-3">
          <div className="flex justify-between items-center border-b border-slate-100 pb-3">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Cover Image
            </h3>
            <button
              type="button"
              onClick={() => openMediaPicker("coverImage")}
              className="inline-flex items-center gap-1 px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 font-bold rounded-lg text-[10px] transition cursor-pointer"
            >
              <Upload size={10} /> Choose from Library / Upload
            </button>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
              Image URL
            </label>
            <input
              type="text"
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="w-full rounded-xl border border-slate-200 p-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-300 font-mono"
            />
          </div>

          {coverImage ? (
            <div className="relative aspect-[3/4] w-full rounded-xl overflow-hidden border border-slate-100 bg-slate-50">
              <img
                src={coverImage}
                alt="Cover preview"
                className="w-full h-full object-contain"
                onError={(e) => {
                  e.target.style.display = "none";
                }}
              />
            </div>
          ) : (
            <div className="aspect-[3/4] w-full rounded-xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-300 p-4">
              <ImageIcon size={32} className="mb-2" />
              <span className="text-xs font-medium text-slate-400">Paste an image URL above</span>
            </div>
          )}
        </div>

        {/* Links */}
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs space-y-4">
          <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider border-b border-slate-100 pb-3">
            External Links
          </h3>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
              PDF / Download Link
            </label>
            <div className="relative">
              <LinkIcon size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={magazineLink}
                onChange={(e) => setMagazineLink(e.target.value)}
                placeholder="https://..."
                className="w-full pl-8 rounded-xl border border-slate-200 p-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-300 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
              MagCloud Purchase Link
            </label>
            <div className="relative">
              <BookOpen size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={magCloudLink}
                onChange={(e) => setMagCloudLink(e.target.value)}
                placeholder="https://www.magcloud.com/..."
                className="w-full pl-8 rounded-xl border border-slate-200 p-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-300 font-mono"
              />
            </div>
          </div>
        </div>

        {/* Status hint */}
        {status === "PUBLISHED" && (
          <div className="flex items-start gap-2 p-3.5 bg-green-50 border border-green-100 rounded-xl">
            <CheckCircle2 size={14} className="text-green-500 flex-shrink-0 mt-0.5" />
            <p className="text-[11px] text-green-700">
              This magazine will be <strong>visible</strong> on the{" "}
              <a href="/publication" target="_blank" className="underline font-bold">Publication page</a>{" "}
              once saved.
            </p>
          </div>
        )}
        {status === "DRAFT" && (
          <div className="flex items-start gap-2 p-3.5 bg-amber-50 border border-amber-100 rounded-xl">
            <EyeOff size={14} className="text-amber-500 flex-shrink-0 mt-0.5" />
            <p className="text-[11px] text-amber-700">
              Draft magazines are <strong>hidden</strong> from the public publication page.
            </p>
          </div>
        )}
      </div>
      </form>

      {/* Media Picker Modal */}
      {showMediaPicker && (
        <MediaPickerModal
          title={
            mediaPickerTarget === "ogImage"
              ? "Select OG / Social Share Image"
              : mediaPickerTarget === "pdfUrl"
              ? "Select Magazine PDF Document"
              : "Select Magazine Cover Image"
          }
          filter={mediaPickerTarget === "pdfUrl" ? "all" : "images"}
          onSelect={handleMediaSelect}
          onClose={() => setShowMediaPicker(false)}
          siteId={siteId}
        />
      )}
    </>
  );
}
