"use client";

import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";
import { cn } from "@/lib/utils";

interface LatexRendererProps {
  content: string;
  className?: string;
}

/** Renders question text with inline/block KaTeX ($...$ / $$...$$). */
export function LatexRenderer({ content, className }: LatexRendererProps) {
  return (
    <div className={cn("min-w-0 [&_p]:m-0 [&_p+p]:mt-2", className)}>
      <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
        {content}
      </ReactMarkdown>
    </div>
  );
}

export default LatexRenderer;
