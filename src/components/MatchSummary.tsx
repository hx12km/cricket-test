import { Innings, Player } from '@/types/game';
import { Trophy, Target, Star } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MatchSummaryProps {
  innings: Innings;
  players: Player[];
  opponent: string;
}

export function MatchSummary({ innings, players, opponent }: MatchSummaryProps) {
  const performances = Array.from(innings.performances.entries())
    .map(([id, perf]) => ({
      player: players.find(p => p.id === id)!,
      performance: perf,
    }))
    .filter(({ player }) => player);

  const batsmen = performances
    .filter(p => p.performance.ballsFaced > 0)
    .sort((a, b) => b.performance.runs - a.performance.runs);

  const bowlers = performances
    .filter(p => p.performance.overs > 0)
    .sort((a, b) => b.performance.wickets - a.performance.wickets);

  const topScorer = batsmen[0];
  const topBowler = bowlers[0];

  return (
    <div className="space-y-6">
      {/* Result Banner */}
      <div className="gold-gradient rounded-xl p-6 text-center">
        <Trophy className="w-12 h-12 mx-auto mb-3 text-accent-foreground" />
        <h2 className="font-display text-4xl text-accent-foreground">Match Complete</h2>
        <p className="font-display text-2xl text-accent-foreground/80 mt-2">
          Your Club: {innings.runs}/{innings.wickets}
        </p>
        <p className="text-accent-foreground/70 mt-1">
          vs {opponent}
        </p>
      </div>

      {/* Star Performers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {topScorer && (
          <div className="bg-card rounded-lg p-5 border border-gold/30">
            <div className="flex items-center gap-2 mb-3">
              <Star className="w-5 h-5 text-gold" />
              <span className="text-sm text-muted-foreground">Top Scorer</span>
            </div>
            <h3 className="font-display text-2xl">{topScorer.player.name}</h3>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="font-display text-4xl text-gold">{topScorer.performance.runs}</span>
              <span className="text-muted-foreground font-mono">
                ({topScorer.performance.ballsFaced})
              </span>
            </div>
            <div className="flex gap-4 mt-2 text-sm text-muted-foreground font-mono">
              <span>{topScorer.performance.fours} × 4s</span>
              <span>{topScorer.performance.sixes} × 6s</span>
            </div>
          </div>
        )}

        {topBowler && topBowler.performance.wickets > 0 && (
          <div className="bg-card rounded-lg p-5 border border-primary/30">
            <div className="flex items-center gap-2 mb-3">
              <Target className="w-5 h-5 text-primary" />
              <span className="text-sm text-muted-foreground">Best Bowler</span>
            </div>
            <h3 className="font-display text-2xl">{topBowler.player.name}</h3>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="font-display text-4xl text-primary">
                {topBowler.performance.wickets}/{topBowler.performance.runsConceded}
              </span>
            </div>
            <p className="text-sm text-muted-foreground font-mono mt-2">
              {topBowler.performance.overs} overs
            </p>
          </div>
        )}
      </div>

      {/* Batting Card */}
      <div className="bg-card rounded-lg border border-border overflow-hidden">
        <div className="p-4 border-b border-border">
          <h3 className="font-display text-xl">Batting</h3>
        </div>
        <div className="divide-y divide-border">
          {batsmen.map(({ player, performance }) => (
            <div key={player.id} className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className={cn(
                  'font-medium',
                  performance.runs >= 50 && 'text-gold'
                )}>
                  {player.name}
                </span>
                {performance.isOut && (
                  <span className="text-xs text-muted-foreground">
                    {performance.dismissalType}
                  </span>
                )}
                {!performance.isOut && (
                  <span className="text-xs text-primary">not out</span>
                )}
              </div>
              <div className="flex items-center gap-4 font-mono">
                <span className={cn(
                  'font-semibold',
                  performance.runs >= 50 && 'text-gold'
                )}>
                  {performance.runs}
                </span>
                <span className="text-muted-foreground text-sm">
                  ({performance.ballsFaced})
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bowling Card */}
      <div className="bg-card rounded-lg border border-border overflow-hidden">
        <div className="p-4 border-b border-border">
          <h3 className="font-display text-xl">Bowling</h3>
        </div>
        <div className="divide-y divide-border">
          {bowlers.map(({ player, performance }) => (
            <div key={player.id} className="p-4 flex items-center justify-between">
              <span className="font-medium">{player.name}</span>
              <div className="flex items-center gap-6 font-mono text-sm">
                <span className="text-muted-foreground">{performance.overs}-0-{performance.runsConceded}</span>
                <span className={cn(
                  'font-semibold',
                  performance.wickets >= 3 && 'text-primary'
                )}>
                  {performance.wickets}w
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
