"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface MarkdownPaperProps {
  content: string;
  compact?: boolean;
}

export function MarkdownPaper({ content, compact = false }: MarkdownPaperProps) {
  return (
    <div className={compact ? "text-[13.5px] leading-[21px]" : "text-[15px] leading-[24px]"}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h1
              className={`font-serif text-[#191714] tracking-[-0.25px] ${
                compact ? "text-[26px] leading-[30px] mb-3" : "text-[30px] leading-[36px] mb-4"
              }`}
            >
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#C2450E] mt-5 mb-2">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="font-serif text-[21px] leading-[26px] text-[#191714] mt-4 mb-2">
              {children}
            </h3>
          ),
          p: ({ children }) => (
            <p className="font-sans text-[#57534E] mb-3.5 last:mb-0">{children}</p>
          ),
          strong: ({ children }) => (
            <strong className="font-semibold text-[#191714]">{children}</strong>
          ),
          em: ({ children }) => (
            <em className="italic text-[#191714]">{children}</em>
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noreferrer"
              className="text-[#C2450E] underline underline-offset-2 hover:text-[#191714] transition-colors"
            >
              {children}
            </a>
          ),
          ul: ({ children }) => (
            <ul className="list-disc pl-5 mb-3.5 space-y-1 text-[#57534E]">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal pl-5 mb-3.5 space-y-1 text-[#57534E]">{children}</ol>
          ),
          blockquote: ({ children }) => (
            <blockquote className="border-l-2 border-[#C2450E] bg-[#EFECE2] px-4 py-2.5 my-4 text-[#191714]">
              {children}
            </blockquote>
          ),
          hr: () => <hr className="border-t border-[#DFDBD0] my-5" />,
          code: ({ className, children, ...props }) => {
            const isBlock = Boolean(className?.includes("language-"));
            if (isBlock) {
              return (
                <code className="font-mono text-[12px] leading-[19px] text-[#F2EFE9]" {...props}>
                  {children}
                </code>
              );
            }
            return (
              <code
                className="font-mono text-[12px] bg-[#EFECE2] text-[#191714] px-1.5 py-0.5 border border-[#DFDBD0]"
                {...props}
              >
                {children}
              </code>
            );
          },
          pre: ({ children }) => (
            <pre className="bg-[#191714] text-[#F2EFE9] border-l-[3px] border-[#C2450E] px-4 py-3 my-4 overflow-x-auto font-mono text-[12px] leading-[19px]">
              {children}
            </pre>
          ),
          img: ({ src, alt }) => {
            if (!src || typeof src !== "string") return null;
            return (
              <figure className="my-4 bg-[#FFFFFF] border border-[#DFDBD0] overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt={alt || "Studio media"}
                  className="w-full max-h-[300px] object-cover block"
                />
                {alt ? (
                  <figcaption className="px-3 py-2 border-t border-[#DFDBD0] font-mono text-[11px] text-[#57534E]">
                    {alt}
                  </figcaption>
                ) : null}
              </figure>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
