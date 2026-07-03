"use client";

import { useEffect, useRef } from "react";
import { BlockNoteView } from "@blocknote/mantine";
import { useCreateBlockNote } from "@blocknote/react";
import "@blocknote/core/fonts/inter.css";
import "@blocknote/mantine/style.css";

export default function BlockEditor({
  initialContent,
  fallbackHtml,
  onChangeHtml,
  onChangeJson,
}) {
  let initialBlocks = undefined;
  if (initialContent) {
    try {
      initialBlocks = typeof initialContent === "string" ? JSON.parse(initialContent) : initialContent;
    } catch (e) {
      console.warn("Failed to parse initialContent JSON in BlockEditor:", e);
    }
  }

  const editor = useCreateBlockNote({
    initialContent: initialBlocks,
  });

  const isInitializedRef = useRef(false);

  useEffect(() => {
    if (isInitializedRef.current) return;
    isInitializedRef.current = true;

    if (!initialBlocks && fallbackHtml && typeof fallbackHtml === "string") {
      async function loadHTML() {
        try {
          const blocks = await editor.tryParseHTMLToBlocks(fallbackHtml);
          if (blocks && blocks.length > 0) {
            editor.replaceBlocks(editor.document, blocks);
          }
        } catch (err) {
          console.error("Failed to parse fallback HTML in BlockEditor:", err);
        }
      }
      loadHTML();
    }
  }, [editor, initialBlocks, fallbackHtml]);

  const handleChange = () => {
    const document = editor.document;
    if (onChangeJson) {
      onChangeJson(JSON.stringify(document));
    }
    if (onChangeHtml) {
      try {
        const res = editor.blocksToHTMLLossy(document);
        if (res instanceof Promise) {
          res.then((html) => onChangeHtml(html)).catch(console.error);
        } else {
          onChangeHtml(res);
        }
      } catch (err) {
        console.error("Failed to convert blocks to HTML in BlockEditor:", err);
      }
    }
  };

  return (
    <div className="border border-slate-200 rounded-xl min-h-[300px] bg-white overflow-hidden p-2">
      <BlockNoteView editor={editor} onChange={handleChange} theme="light" />
    </div>
  );
}
