import { Player } from '@/types/game';
import { PlayerCard } from './PlayerCard';
import { Users } from 'lucide-react';

interface SquadViewProps {
  squad: Player[];
  selectedIds: string[];
  onTogglePlayer: (playerId: string) => void;
  maxSelection?: number;
}

export function SquadView({ squad, selectedIds, onTogglePlayer, maxSelection = 11 }: SquadViewProps) {
  const batsmen = squad.filter(p => p.role === 'batsman');
  const bowlers = squad.filter(p => p.role === 'bowler');
  const allRounders = squad.filter(p => p.role === 'all-rounder');
  const keepers = squad.filter(p => p.role === 'wicketkeeper');

  const sections = [
    { title: 'Batsmen', players: batsmen },
    { title: 'All-Rounders', players: allRounders },
    { title: 'Bowlers', players: bowlers },
    { title: 'Wicketkeepers', players: keepers },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Users className="w-6 h-6 text-primary" />
          <h2 className="font-display text-3xl">Squad Selection</h2>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary">
          <span className="text-muted-foreground">Selected:</span>
          <span className={`font-display text-2xl ${selectedIds.length === maxSelection ? 'text-primary' : 'text-foreground'}`}>
            {selectedIds.length}/{maxSelection}
          </span>
        </div>
      </div>

      {sections.map(section => (
        <div key={section.title}>
          <h3 className="font-display text-xl text-muted-foreground mb-4">{section.title}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {section.players.map(player => (
              <PlayerCard
                key={player.id}
                player={player}
                selected={selectedIds.includes(player.id)}
                onClick={() => {
                  if (selectedIds.includes(player.id) || selectedIds.length < maxSelection) {
                    onTogglePlayer(player.id);
                  }
                }}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
