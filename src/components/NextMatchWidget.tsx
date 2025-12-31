import React from 'react';
import { MapPin, Target, ChevronRight } from 'lucide-react';

interface NextMatchWidgetProps {
  opponent: string;
  venue: string;
  matchType: string;
}

export function NextMatchWidget({ opponent, venue, matchType }: NextMatchWidgetProps) {
  return (
    <div className="w-full h-full flex flex-col justify-between p-6">
      {/* Top Section: Heading */}
      <div className="flex justify-between items-start">
        <div>
          <p className="text-[10px] text-gold uppercase tracking-[0.2em] font-bold mb-1">Upcoming Match</p>
          <h3 className="text-2xl font-display uppercase italic">Matchday Preview</h3>
        </div>
        <div className="bg-gold/10 border border-gold/20 px-3 py-1 rounded-full">
          <p className="text-[10px] text-gold font-mono">{matchType}</p>
        </div>
      </div>

      {/* Middle Section: VS Display */}
      <div className="flex items-center justify-around py-4">
        <div className="text-center">
          <div className="w-12 h-12 bg-white/5 rounded-full mb-2 mx-auto border border-white/10 flex items-center justify-center">
            <span className="text-xs font-bold text-muted-foreground">YOU</span>
          </div>
        </div>
        
        <div className="text-xl font-display text-gold italic">VS</div>

        <div className="text-center">
          <div className="w-12 h-12 bg-red-500/10 rounded-full mb-2 mx-auto border border-red-500/20 flex items-center justify-center">
            <span className="text-xs font-bold text-red-500">OPP</span>
          </div>
          <p className="text-sm font-display uppercase tracking-tight">{opponent}</p>
        </div>
      </div>

      {/* Bottom Section: Venue & Action */}
      <div className="flex items-center justify-between pt-4 border-t border-white/5">
        <div className="flex items-center gap-2 text-muted-foreground">
          <MapPin className="w-4 h-4 text-gold" />
          <span className="text-xs font-medium">{venue}</span>
        </div>
        <button className="flex items-center gap-1 text-[10px] font-bold text-gold hover:text-cream transition-colors uppercase tracking-widest">
          View Tactics <ChevronRight className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
}