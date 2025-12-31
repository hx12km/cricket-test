import React, { useState } from 'react';
import { 
  Player, 
  getOverallBatting, 
  getOverallBowling, 
  getPositionLabel, 
  getStarRating
} from '@/types/game';
import { 
  Star,
  X,        
  User,
  Target,
  Activity,
  TrendingUp,
  UserRound
} from 'lucide-react';

// --- HELPER: INDIVIDUAL STAT ROW ---
function StatStarRow({ label, value }: { label: string, value: number }) {
  const stars = getStarRating(value);
  return (
    <div className="flex justify-between items-center group">
      <span className="text-[10px] text-muted-foreground uppercase tracking-wider group-hover:text-cream transition-colors">
        {label}
      </span>
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((s) => (
          <Star 
            key={s} 
            className={`w-3 h-3 ${s <= stars ? "fill-gold text-gold" : "fill-transparent text-muted-foreground/20"}`} 
          />
        ))}
      </div>
    </div>
  );
}

interface PlayerProfileModalProps {
  player: Player;
  onClose: () => void;
}

export function PlayerProfileModal({ player, onClose }: PlayerProfileModalProps) {
  const [activeTab, setActiveTab] = useState<'batting' | 'bowling' | 'fielding'>('batting');

  const currentAbilityValue = (() => {
    switch (player.role) {
      case 'batsman': return getOverallBatting(player.stats.batting);
      case 'bowler': return getOverallBowling(player.stats.bowling);
      case 'wicketkeeper': return player.stats.fielding.wicketkeeping;
      case 'all-rounder': return (getOverallBatting(player.stats.batting) + getOverallBowling(player.stats.bowling)) / 2;
      default: return 50;
    }
  })();

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-card border border-border w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
        
        {/* HEADER SECTION */}
        <div className="relative p-8 bg-gradient-to-br from-gold/10 to-transparent border-b border-border">
          <button onClick={onClose} className="absolute top-6 right-6 p-2 rounded-full hover:bg-white/10 transition-colors">
            <X className="w-6 h-6 text-muted-foreground" />
          </button>
          
          <div className="flex flex-col md:flex-row gap-6 items-start">
            <div className="p-6 rounded-2xl bg-gold/5 border border-gold/20 flex items-center justify-center">
              <User className="w-12 h-12 text-gold" />
            </div>
            <div className="space-y-2 flex-1">
              <h2 className="text-4xl font-display text-cream uppercase">{player.name}</h2>
              <p className="text-gold font-mono tracking-widest uppercase text-xs">
                {player.nationality} • {player.role.replace('-', ' ')}
              </p>
              
              <div className="flex gap-4 mt-4">
                <div className="flex-1 bg-black/20 p-2 rounded-lg border border-white/5">
                    <p className="text-[8px] text-muted-foreground uppercase flex items-center gap-1 mb-1"><Activity className="w-2 h-2 text-red-500"/> Fitness</p>
                    <div className="h-1 w-full bg-white/5 rounded-full"><div className="h-full bg-red-500 rounded-full" style={{width: '100%'}}/></div>
                </div>
                <div className="flex-1 bg-black/20 p-2 rounded-lg border border-white/5">
                    <p className="text-[8px] text-muted-foreground uppercase flex items-center gap-1 mb-1"><TrendingUp className="w-2 h-2 text-green-500"/> Form</p>
                    <div className="h-1 w-full bg-white/5 rounded-full"><div className="h-full bg-green-500 rounded-full opacity-50" style={{width: '0%'}}/></div>
                </div>
              </div>

              <div className="mt-4 flex gap-8">
                <div className="space-y-1">
                  <p className="text-[10px] text-muted-foreground uppercase">Current Ability</p>
                  <div className="flex gap-0.5">
                    {[1,2,3,4,5].map(s => <Star key={s} className={`w-4 h-4 ${s <= getStarRating(currentAbilityValue) ? "fill-gold text-gold" : "text-muted-foreground/20"}`} />)}
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-tighter">Tactical Fit</p>
                  <p className="text-cream text-xs font-bold uppercase">{getPositionLabel(player.peakPosition)}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* TABS SELECTOR */}
        <div className="flex border-b border-border bg-muted/20">
          <button onClick={() => setActiveTab('batting')} className={`flex-1 py-4 text-[10px] font-bold uppercase tracking-widest transition-all ${activeTab === 'batting' ? 'text-gold border-b-2 border-gold bg-gold/5' : 'text-muted-foreground hover:text-cream'}`}>Batting</button>
          <button onClick={() => setActiveTab('bowling')} className={`flex-1 py-4 text-[10px] font-bold uppercase tracking-widest transition-all ${activeTab === 'bowling' ? 'text-gold border-b-2 border-gold bg-gold/5' : 'text-muted-foreground hover:text-cream'}`}>Bowling</button>
          <button onClick={() => setActiveTab('fielding')} className={`flex-1 py-4 text-[10px] font-bold uppercase tracking-widest transition-all ${activeTab === 'fielding' ? 'text-gold border-b-2 border-gold bg-gold/5' : 'text-muted-foreground hover:text-cream'}`}>Fielding</button>
        </div>

        {/* STATS CONTENT */}
        <div className="p-8 h-[350px] overflow-y-auto bg-card/50">
          {/* BATTING TAB */}
          {activeTab === 'batting' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-300 grid grid-cols-2 gap-x-12 gap-y-6">
              <div className="space-y-4">
                <h4 className="text-[10px] font-bold text-gold uppercase border-b border-gold/10 pb-1">Technical Skills</h4>
                <StatStarRow label="Attacking" value={player.stats.batting.attacking} />
                <StatStarRow label="Defending" value={player.stats.batting.defending} />
                <StatStarRow label="Stamina" value={player.stats.batting.stamina} />
              </div>
              <div className="space-y-4">
                <h4 className="text-[10px] font-bold text-gold uppercase border-b border-gold/10 pb-1">Specialization</h4>
                <StatStarRow label="vs Pace" value={player.stats.batting.vsPace} />
                <StatStarRow label="vs Spin" value={player.stats.batting.vsSpin} />
                <StatStarRow label="Risk Taking" value={player.stats.batting.riskTaking} />
              </div>
              <div className="col-span-2 pt-4 border-t border-border/40">
                <p className="text-[10px] text-muted-foreground uppercase mb-1">Handedness & Style</p>
                <p className="text-sm text-cream italic">{player.battingHand}-Handed {player.battingStyle}</p>
              </div>
            </div>
          )}

          {/* BOWLING TAB */}
          {activeTab === 'bowling' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
              {player.bowlingStyle === 'none' ? (
                <div className="flex flex-col items-center justify-center h-[200px] border-2 border-dashed border-border rounded-3xl opacity-30">
                  <Target className="w-12 h-12 mb-2" />
                  <p className="text-xs font-mono uppercase">Non-Bowler</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-x-12 gap-y-6">
                  <div className="space-y-4">
                    <h4 className="text-[10px] font-bold text-gold uppercase border-b border-gold/10 pb-1">Control</h4>
                    <StatStarRow label="Accuracy" value={player.stats.bowling.accuracy} />
                    <StatStarRow label="Consistency" value={player.stats.bowling.consistency} />
                    <StatStarRow label="Stamina" value={player.stats.bowling.stamina} />
                  </div>
                  <div className="space-y-4">
                    <h4 className="text-[10px] font-bold text-gold uppercase border-b border-gold/10 pb-1">Intent</h4>
                    <StatStarRow label="Aggression" value={player.stats.bowling.aggressive} />
                    <StatStarRow label="Defensive" value={player.stats.bowling.defensive} />
                  </div>
                  <div className="col-span-2 pt-4 border-t border-border/40">
                    <p className="text-[10px] text-muted-foreground uppercase mb-1">Bowling Action</p>
                    <p className="text-sm text-cream font-mono uppercase tracking-widest">{player.bowlingHand}-Arm {player.bowlingStyle}</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* FIELDING TAB */}
          {activeTab === 'fielding' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-300 space-y-8">
              <div className="grid grid-cols-2 gap-x-12 gap-y-6">
                <div className="space-y-4">
                  <h4 className="text-[10px] font-bold text-gold uppercase border-b border-gold/10 pb-1">Reaction & Hands</h4>
                  <StatStarRow label="Reflexes" value={player.stats.fielding.reflexes} />
                  <StatStarRow label="Catching" value={player.stats.fielding.catching} />
                  <StatStarRow label="Agility" value={player.stats.fielding.agility} />
                </div>
                <div className="space-y-4">
                  <h4 className="text-[10px] font-bold text-gold uppercase border-b border-gold/10 pb-1">Movement & Power</h4>
                  <StatStarRow label="Sprint Speed" value={player.stats.fielding.speed} />
                  <StatStarRow label="Throw Power" value={player.stats.fielding.throwPower} />
                  <StatStarRow label="Throw Accuracy" value={player.stats.fielding.throwAccuracy} />
                </div>
              </div>
              
              {/* SPECIAL WICKETKEEPING SECTION */}
              {player.role === 'wicketkeeper' && (
                <div className="pt-6 border-t border-gold/20 bg-gold/5 -mx-8 px-8 pb-4">
                   <h4 className="text-[10px] font-bold text-gold uppercase mb-4 flex items-center gap-2">
                    <UserRound className="w-4 h-4" /> Specialist Glovework
                  </h4>
                  <div className="max-w-xs">
                    <StatStarRow label="Wicketkeeping" value={player.stats.fielding.wicketkeeping} />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}