"use client";

/**
 * BlockEditor.js — Jodit WYSIWYG rich text editor
 *
 * Fully replaces the previous TipTap editor with Jodit Editor, resolving
 * the user request to use Jodit for WYSIWYG editing.
 *
 * Jodit has excellent built-in premium features, tables, alignment controls,
 * image uploader support, and code view.
 *
 * PROP COMPATIBILITY
 * ──────────────────
 * Props match the expected interface of DynamicBlockEditor, LegalEditor,
 * and PostEditor:
 *   - initialContent : string | object | undefined
 *   - fallbackHtml   : string | undefined
 *   - onChangeHtml   : (html: string) => void
 *   - onChangeJson   : (json: string) => void
 */

import React, { useMemo, useRef, useEffect } from "react";
import JoditEditor from "jodit-react";
import "jodit/es2021/jodit.min.css";

// ── Content resolver ───────────────────────────────────────────────────────
function resolveInitialContent(initialContent, fallbackHtml) {
  if (initialContent) {
    if (typeof initialContent === "string") {
      const trimmed = initialContent.trim();
      // Check if it's a JSON string (e.g. BlockNote or TipTap JSON blocks)
      if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
        try {
          const parsed = JSON.parse(trimmed);
          if (parsed && typeof parsed === "object") {
            // It's block JSON, use the HTML fallback instead
            return fallbackHtml || "";
          }
        } catch {
          return initialContent;
        }
      }
      return initialContent; // Clean HTML string
    } else if (typeof initialContent === "object") {
      // It's a parsed JSON block object
      return fallbackHtml || "";
    }
  }
  return fallbackHtml || "";
}

export default function BlockEditor({
  initialContent,
  fallbackHtml,
  onChangeHtml,
  onChangeJson,
}) {
  const editorRef = useRef(null);
  const content = useMemo(
    () => resolveInitialContent(initialContent, fallbackHtml),
    [initialContent, fallbackHtml]
  );

  // Keep references to latest callbacks to prevent stale closures
  const onChangeHtmlRef = useRef(onChangeHtml);
  const onChangeJsonRef = useRef(onChangeJson);
  useEffect(() => { onChangeHtmlRef.current = onChangeHtml; }, [onChangeHtml]);
  useEffect(() => { onChangeJsonRef.current = onChangeJson; }, [onChangeJson]);

  // Jodit Editor Config Options
  const config = useMemo(
    () => ({
      readonly: false,
      placeholder: "Start typing your content here...",
      theme: "default",
      height: 450,
      minHeight: 300,
      toolbarAdaptive: false,
      showXPathInStatusbar: false,
      showCharsCounter: false,
      showWordsCounter: false,
      askBeforePasteHTML: false,
      askBeforePasteFromWord: false,
      defaultActionOnPaste: "insert_clear_html",
      beautyHTML: true,
      uploader: {
        insertImageAsBase64URI: true,
      },
      buttons: [
        "source",
        "|",
        "bold",
        "italic",
        "underline",
        "strikethrough",
        "|",
        "superscript",
        "subscript",
        "|",
        "ul",
        "ol",
        "|",
        "outdent",
        "indent",
        "|",
        "font",
        "fontsize",
        "brush",
        "paragraph",
        "|",
        "image",
        "table",
        "link",
        "hr",
        "|",
        "align",
        "undo",
        "redo",
        "|",
        "eraser",
        "copyformat",
        "|",
        "fullsize",
      ],
    }),
    []
  );

  const handleBlur = (newHtml) => {
    if (onChangeHtmlRef.current) {
      onChangeHtmlRef.current(newHtml);
    }
    if (onChangeJsonRef.current) {
      // Pass valid stringified JSON representation of the content
      // to avoid backend JSON parsing errors.
      onChangeJsonRef.current(JSON.stringify(newHtml));
    }
  };

  return (
    <div className="border border-slate-200 rounded-xl bg-white overflow-hidden jodit-premium-wrapper">
      <JoditEditor
        ref={editorRef}
        value={content}
        config={config}
        tabIndex={1}
        onBlur={handleBlur}
      />
      <style>{`
        .jodit-premium-wrapper .jodit-container {
          border: none !important;
          border-radius: 0.75rem !important;
        }
        .jodit-premium-wrapper .jodit-toolbar__box {
          border-bottom: 1px solid #f1f5f9 !important;
          background-color: #f8fafc !important;
        }
        .jodit-premium-wrapper .jodit-wysiwyg {
          font-family: ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji";
          font-size: 0.875rem !important;
          line-height: 1.6 !important;
          color: #1e293b !important;
          padding: 1.25rem !important;
        }
        .jodit-premium-wrapper .jodit-wysiwyg h1 {
          font-size: 1.875rem !important;
          font-weight: 700 !important;
          margin-top: 1.5rem !important;
          margin-bottom: 0.75rem !important;
        }
        .jodit-premium-wrapper .jodit-wysiwyg h2 {
          font-size: 1.5rem !important;
          font-weight: 600 !important;
          margin-top: 1.25rem !important;
          margin-bottom: 0.5rem !important;
        }
        .jodit-premium-wrapper .jodit-wysiwyg h3 {
          font-size: 1.25rem !important;
          font-weight: 600 !important;
          margin-top: 1rem !important;
          margin-bottom: 0.5rem !important;
        }
        .jodit-premium-wrapper .jodit-wysiwyg p {
          margin-bottom: 1rem !important;
        }
        .jodit-premium-wrapper .jodit-wysiwyg ul {
          list-style-type: disc !important;
          padding-left: 1.5rem !important;
          margin-bottom: 1rem !important;
        }
        .jodit-premium-wrapper .jodit-wysiwyg ol {
          list-style-type: decimal !important;
          padding-left: 1.5rem !important;
          margin-bottom: 1rem !important;
        }
        .jodit-premium-wrapper .jodit-status-bar {
          background-color: #f8fafc !important;
          border-top: 1px solid #f1f5f9 !important;
          font-size: 0.75rem !important;
          color: #64748b !important;
        }
      `}</style>
    </div>
  );
}
