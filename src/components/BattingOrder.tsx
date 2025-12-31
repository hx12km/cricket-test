import { Player } from '@/types/game';
import { PlayerCard } from './PlayerCard';
import { ArrowUp, ArrowDown, ListOrdered } from 'lucide-react';
import { Button } from './ui/button';

interface BattingOrderProps {
  players: Player[];
  order: string[];
  onReorder: (newOrder: string[]) => void;
}

export function BattingOrder({ players, order, onReorder }: BattingOrderProps) {
  const orderedPlayers = order.map(id => players.find(p => p.id === id)!).filter(Boolean);

  const moveUp = (index: number) => {
    if (index === 0) return;
    const newOrder = [...order];
    [newOrder[index - 1], newOrder[index]] = [newOrder[index], newOrder[index - 1]];
    onReorder(newOrder);
  };

  const moveDown = (index: number) => {
    if (index === order.length - 1) return;
    const newOrder = [...order];
    [newOrder[index], newOrder[index + 1]] = [newOrder[index + 1], newOrder[index]];
    onReorder(newOrder);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <ListOrdered className="w-6 h-6 text-primary" />
        <h2 className="font-display text-3xl">Batting Order</h2>
      </div>
      
      <p className="text-muted-foreground">
        Arrange your batsmen. Top order faces first.
      </p>

      <div className="space-y-2">
        {orderedPlayers.map((player, index) => (
          <div key={player.id} className="flex items-center gap-2 animate-fade-in" style={{ animationDelay: `${index * 50}ms` }}>
            <div className="flex flex-col gap-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => moveUp(index)}
                disabled={index === 0}
                className="h-6 w-6"
              >
                <ArrowUp className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => moveDown(index)}
                disabled={index === order.length - 1}
                className="h-6 w-6"
              >
                <ArrowDown className="w-4 h-4" />
              </Button>
            </div>
            <div className="flex-1">
              <PlayerCard player={player} compact showPosition={index + 1} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
