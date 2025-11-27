import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content, className }) => {
  return (
    <div className={`prose prose-sm prose-slate max-w-none break-words ${className}`}>
      <ReactMarkdown 
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ node, ...props }) => (
            <a 
              {...props} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-black font-semibold hover:underline decoration-slate-400 underline-offset-2 transition-all"
            />
          ),
          ul: ({ node, ...props }) => <ul {...props} className="list-disc pl-4 mb-2 space-y-1 marker:text-black" />,
          ol: ({ node, ...props }) => <ol {...props} className="list-decimal pl-4 mb-2 space-y-1 marker:text-black" />,
          h1: ({ node, ...props }) => <h1 {...props} className="text-xl font-bold mb-2 mt-4 text-black" />,
          h2: ({ node, ...props }) => <h2 {...props} className="text-lg font-bold mb-2 mt-3 text-black" />,
          h3: ({ node, ...props }) => <h3 {...props} className="text-md font-semibold mb-1 mt-2 text-slate-800" />,
          strong: ({ node, ...props }) => <strong {...props} className="font-bold text-black" />,
          code: ({ node, ...props }) => {
            // @ts-ignore - className might not be on props for inline code but we handle it safely
            const isInline = !props.className?.includes('language-'); 
            return isInline 
              ? <code {...props} className="bg-slate-100 text-black px-1.5 py-0.5 rounded border border-slate-200 text-sm font-mono" />
              : <code {...props} className="block bg-slate-900 text-white p-3 rounded-lg text-sm font-mono overflow-x-auto my-2 border border-slate-800" />;
          },
          blockquote: ({ node, ...props }) => <blockquote {...props} className="border-l-2 border-black pl-4 italic text-slate-600 my-2" />,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};