import React from 'react';
import { ExternalLink, Search } from 'lucide-react';
import { GroundingMetadata } from '../types';

interface GroundingSourcesProps {
  metadata?: GroundingMetadata;
}

export const GroundingSources: React.FC<GroundingSourcesProps> = ({ metadata }) => {
  if (!metadata?.groundingChunks || metadata.groundingChunks.length === 0) {
    return null;
  }

  // Filter out chunks that don't have web URI data
  const webSources = metadata.groundingChunks
    .filter(chunk => chunk.web && chunk.web.uri && chunk.web.title)
    .map(chunk => chunk.web!);

  // Remove duplicates based on URI
  const uniqueSources = Array.from(new Map(webSources.map(item => [item.uri, item])).values());

  if (uniqueSources.length === 0) {
    return null;
  }

  return (
    <div className="mt-4 pt-4 border-t border-slate-100">
      <div className="flex items-center gap-2 mb-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
        <Search className="w-3 h-3" />
        <span>References</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {uniqueSources.map((source, index) => (
          <a
            key={index}
            href={source.uri}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 hover:border-black hover:bg-slate-50 rounded-full text-xs text-slate-600 hover:text-black transition-all shadow-sm max-w-full truncate"
          >
            <span className="truncate max-w-[150px]">{source.title}</span>
            <ExternalLink className="w-3 h-3 flex-shrink-0 opacity-50" />
          </a>
        ))}
      </div>
    </div>
  );
};