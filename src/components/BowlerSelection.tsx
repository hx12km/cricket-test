import { Player, getOverallBowling } from '@/types/game';
import { PlayerCard } from './PlayerCard';
import { Target } from 'lucide-react';
import { cn } from '@/lib/utils';

interface BowlerSelectionProps {
  players: Player[];
  selectedBowlers: string[];
  onToggleBowler: (playerId: string) => void;
  maxBowlers?: number;
}

export function BowlerSelection({ players, selectedBowlers, onToggleBowler, maxBowlers = 5 }: BowlerSelectionProps) {
  const bowlingPlayers = players.filter(p => getOverallBowling(p.stats.bowling) >= 30 || p.bowlingStyle !== 'none');

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Target className="w-6 h-6 text-primary" />
          <h2 className="font-display text-3xl">Bowling Attack</h2>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary">
          <span className="text-muted-foreground">Selected:</span>
          <span className={cn(
            'font-display text-2xl',
            selectedBowlers.length >= 4 ? 'text-primary' : 'text-foreground'
          )}>
            {selectedBowlers.length}/{maxBowlers}
          </span>
        </div>
      </div>

      <p className="text-muted-foreground">
        Select your bowling rotation (minimum 4 bowlers recommended).
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {bowlingPlayers.map((player, index) => (
          <div key={player.id} className="animate-fade-in" style={{ animationDelay: `${index * 50}ms` }}>
            <PlayerCard
              player={player}
              compact
              selected={selectedBowlers.includes(player.id)}
              onClick={() => {
                if (selectedBowlers.includes(player.id) || selectedBowlers.length < maxBowlers) {
                  onToggleBowler(player.id);
                }
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
