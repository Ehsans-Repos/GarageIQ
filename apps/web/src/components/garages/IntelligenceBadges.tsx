import React from 'react';
import { Sparkles, ThumbsUp, AlertTriangle, Coffee } from 'lucide-react';

interface Tag {
  type: 'best_for' | 'avoid_for' | 'vibe';
  value: string;
}

export default function IntelligenceBadges({ tags }: { tags: Tag[] }) {
  if (!tags || tags.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2 mt-4">
      {tags.map((tag, idx) => {
        let Icon = Sparkles;
        let colorClass = 'bg-white/10 text-white border-white/20';
        
        if (tag.type === 'best_for') {
          Icon = ThumbsUp;
          colorClass = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
        } else if (tag.type === 'avoid_for') {
          Icon = AlertTriangle;
          colorClass = 'bg-red-500/10 text-red-400 border-red-500/20';
        } else if (tag.type === 'vibe') {
          Icon = Coffee;
          colorClass = 'bg-purple-500/10 text-purple-400 border-purple-500/20';
        }

        return (
          <div 
            key={idx} 
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-sm font-medium backdrop-blur-md ${colorClass}`}
          >
            <Icon className="w-4 h-4" />
            <span>{tag.value}</span>
          </div>
        );
      })}
    </div>
  );
}
