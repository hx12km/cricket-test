import React from 'react';
import { LeagueTeam } from '@/types/league';
import { Player, getOverallBatting, getOverallBowling, getStarRating } from '@/types/game';
import { ChevronLeft, Shield, Star } from 'lucide-react';

interface TeamDetailViewProps {
  team: LeagueTeam;
  onBack: () => void;
  onPlayerClick: (player: Player) => void; // NEW PROP
}

export function TeamDetailView({ team, onBack, onPlayerClick }: TeamDetailViewProps) {

  const getPlayerAbility = (player: Player) => {
    switch (player.role) {
      case 'batsman': return getOverallBatting(player.stats.batting);
      case 'bowler': return getOverallBowling(player.stats.bowling);
      case 'wicketkeeper': return player.stats.fielding.wicketkeeping;
      case 'all-rounder': return (getOverallBatting(player.stats.batting) + getOverallBowling(player.stats.bowling)) / 2;
      default: return 50;
    }
  };

  const getRoleLabel = (player: Player) => {
    let role = player.role.charAt(0).toUpperCase() + player.role.slice(1);
    if (player.role === 'bowler' || player.role === 'all-rounder') {
        return `${role} (${player.bowlingStyle})`;
    }
    return role;
  };

  // Helper component to render stars
  const StarRating = ({ value }: { value: number }) => (
    <div className="flex justify-center gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star 
          key={s} 
          className={`w-2.5 h-2.5 ${s <= getStarRating(value) ? "fill-gold text-gold" : "text-muted-foreground/10"}`} 
        />
      ))}
    </div>
  );

  return (
    <div className="animate-in fade-in slide-in-from-right-8 duration-500 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <button 
          onClick={onBack}
          className="p-2 hover:bg-white/10 rounded-full transition-colors"
        >
          <ChevronLeft className="w-6 h-6 text-gold" />
        </button>
        <div className="w-16 h-16 bg-card border border-border rounded-xl flex items-center justify-center">
          <Shield className="w-8 h-8 text-gold" />
        </div>
        <div>
          <h2 className="text-4xl font-display text-cream uppercase tracking-tighter">{team.name}</h2>
          <p className="text-muted-foreground font-mono text-xs uppercase tracking-widest">
            Division {team.division} • Strength: {team.strengthRating}
          </p>
        </div>
      </div>

      {/* Roster Table */}
      <div className="bg-card/40 border border-border rounded-2xl overflow-hidden shadow-2xl">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-white/5 border-b border-border text-gold font-bold uppercase tracking-widest text-[9px]">
              <th className="px-6 py-4">Player Name</th>
              <th className="px-6 py-4">Role</th>
              <th className="px-6 py-4 text-center">Age</th>
              <th className="px-6 py-4 text-center">Bat</th>
              <th className="px-6 py-4 text-center">Bowl</th>
              <th className="px-6 py-4 text-center">Overall</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/20">
            {team.roster.sort((a, b) => getPlayerAbility(b) - getPlayerAbility(a)).map((player) => (
              <tr key={player.id} className="hover:bg-white/5 transition-colors group">
                <td className="px-6 py-3">
                  {/* UPDATED: Clickable Name */}
                  <button 
                    onClick={() => onPlayerClick(player)}
                    className="font-display text-base text-cream group-hover:text-gold transition-colors text-left"
                  >
                    {player.name}
                  </button>
                </td>
                <td className="px-6 py-3">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase">
                    {getRoleLabel(player)}
                  </span>
                </td>
                <td className="px-6 py-3 text-center font-mono text-xs text-muted-foreground">
                  {player.age}
                </td>
                
                {/* Batting Stars */}
                <td className="px-6 py-3">
                   <StarRating value={getOverallBatting(player.stats.batting)} />
                </td>

                {/* Bowling Stars */}
                <td className="px-6 py-3">
                  {player.role === 'batsman' || player.role === 'wicketkeeper' ? (
                     <div className="text-center text-muted-foreground/20">-</div>
                  ) : (
                     <StarRating value={getOverallBowling(player.stats.bowling)} />
                  )}
                </td>

                {/* Overall Stars */}
                <td className="px-6 py-3">
                  <StarRating value={getPlayerAbility(player)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}