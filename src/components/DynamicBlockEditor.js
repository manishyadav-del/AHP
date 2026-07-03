"use client";

import dynamic from "next/dynamic";

const BlockEditor = dynamic(() => import("./BlockEditor"), {
  ssr: false,
  loading: () => (
    <div className="border border-slate-200 rounded-xl min-h-[300px] bg-slate-50/50 flex items-center justify-center text-xs text-slate-400">
      Loading Editor...
    </div>
  ),
});

export default BlockEditor;
