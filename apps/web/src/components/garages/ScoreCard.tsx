import React from 'react';
import { Shield, Zap, DollarSign } from 'lucide-react';

interface ScoreCardProps {
  type: 'trust' | 'speed' | 'price';
  score: number; // 0 to 1
}

const config = {
  trust: {
    icon: Shield,
    label: 'Trust Score',
    color: 'text-blue-500',
    bg: 'bg-blue-500/10',
    bar: 'bg-blue-500',
  },
  speed: {
    icon: Zap,
    label: 'Speed Score',
    color: 'text-orange-500',
    bg: 'bg-orange-500/10',
    bar: 'bg-orange-500',
  },
  price: {
    icon: DollarSign,
    label: 'Price Fit',
    color: 'text-emerald-500',
    bg: 'bg-emerald-500/10',
    bar: 'bg-emerald-500',
  },
};

export default function ScoreCard({ type, score }: ScoreCardProps) {
  const { icon: Icon, label, color, bg, bar } = config[type];
  const percentage = Math.round(score * 100);

  return (
    <div className="flex flex-col p-4 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl">
      <div className="flex items-center gap-3 mb-3">
        <div className={`p-2 rounded-xl ${bg}`}>
          <Icon className={`w-5 h-5 ${color}`} />
        </div>
        <div>
          <p className="text-sm font-medium text-white/60">{label}</p>
          <p className="text-xl font-bold text-white">{percentage}%</p>
        </div>
      </div>
      <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
        <div 
          className={`h-full ${bar} rounded-full transition-all duration-1000 ease-out`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
