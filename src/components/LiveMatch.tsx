import { Innings, Player, BallEvent, SimulationMode } from '@/types/game';
import { cn } from '@/lib/utils';
import { Activity, Target, AlertCircle, Play, FastForward } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';

interface LiveMatchProps {
  innings: Innings;
  players: Player[];
  totalOvers: number;
  battingOrder: string[];
  simulationMode: SimulationMode;
  onSimulationModeChange: (mode: SimulationMode) => void;
  onAdvance: () => void;
  isFirstInnings: boolean;
}

function BallIndicator({ event }: { event: BallEvent }) {
  return (
    <div
      className={cn(
        'w-8 h-8 rounded-full flex items-center justify-center text-xs font-mono font-bold transition-all',
        event.isWicket && 'bg-destructive text-destructive-foreground animate-wicket',
        event.isSix && 'bg-gold text-accent-foreground animate-score-flash',
        event.isBoundary && !event.isSix && 'bg-primary text-primary-foreground',
        !event.isWicket && !event.isBoundary && 'bg-secondary text-secondary-foreground'
      )}
    >
      {event.isWicket ? 'W' : event.runs}
    </div>
  );
}

export function LiveMatch({ 
  innings, 
  players, 
  totalOvers, 
  battingOrder,
  simulationMode,
  onSimulationModeChange,
  onAdvance,
  isFirstInnings,
}: LiveMatchProps) {
  const commentaryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (commentaryRef.current) {
      commentaryRef.current.scrollTop = commentaryRef.current.scrollHeight;
    }
  }, [innings.events.length]);

  // Get the two current batsmen at the crease
  const strikerId = battingOrder[innings.strikerIndex];
  const nonStrikerId = battingOrder[innings.nonStrikerIndex];
  
  const strikerPerf = innings.performances.get(strikerId);
  const nonStrikerPerf = innings.performances.get(nonStrikerId);
  
  const striker = players.find(p => p.id === strikerId);
  const nonStriker = players.find(p => p.id === nonStrikerId);

  const runRate = innings.overs > 0 || innings.balls > 0 
    ? (innings.runs / (innings.overs + innings.balls / 6)).toFixed(2) 
    : '0.00';

  const requiredRate = innings.target && !isFirstInnings
    ? ((innings.target - innings.runs) / (totalOvers - innings.overs - innings.balls / 6)).toFixed(2)
    : null;

  const currentOverEvents = innings.events.filter(
    e => e.over === Math.floor(innings.overs) - (innings.balls === 0 && innings.overs > 0 ? 1 : 0)
  );

  return (
    <div className="space-y-6">
      {/* Scoreboard */}
      <div className="pitch-gradient rounded-xl p-6 text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-background/30" />
        <div className="relative">
          <div className="flex items-center justify-center gap-2 mb-2">
            <span className="text-xs font-mono text-cream/60 px-2 py-1 bg-cream/10 rounded">
              {isFirstInnings ? '1st Innings' : '2nd Innings'}
            </span>
          </div>
          <h2 className="font-display text-2xl text-cream/80 mb-2">{innings.battingTeam}</h2>
          <div className="flex items-baseline justify-center gap-2">
            <span className="font-display text-7xl text-cream glow-text">
              {innings.runs}
            </span>
            <span className="font-display text-4xl text-cream/70">
              /{innings.wickets}
            </span>
          </div>
          <p className="font-mono text-lg text-cream/80 mt-2">
            {innings.overs}.{innings.balls} / {totalOvers} overs
          </p>
          <div className="flex justify-center gap-4 mt-2">
            <p className="font-mono text-sm text-cream/60">
              Run Rate: {runRate}
            </p>
            {requiredRate && parseFloat(requiredRate) > 0 && (
              <p className="font-mono text-sm text-cream/60">
                Req Rate: {requiredRate}
              </p>
            )}
          </div>
          {innings.target && !isFirstInnings && (
            <p className="font-mono text-sm text-gold mt-2">
              Target: {innings.target} | Need {innings.target - innings.runs} from {Math.floor((totalOvers - innings.overs) * 6 - innings.balls)} balls
            </p>
          )}
        </div>
      </div>

      {/* Simulation Controls */}
      <div className="bg-card rounded-lg p-4 border border-border">
        <div className="flex items-center justify-between gap-4">
          <div className="flex gap-2">
            <Button
              variant={simulationMode === 'ball' ? 'default' : 'outline'}
              size="sm"
              onClick={() => onSimulationModeChange('ball')}
            >
              <Play className="w-4 h-4 mr-1" />
              Ball by Ball
            </Button>
            <Button
              variant={simulationMode === 'over' ? 'default' : 'outline'}
              size="sm"
              onClick={() => onSimulationModeChange('over')}
            >
              <FastForward className="w-4 h-4 mr-1" />
              Over by Over
            </Button>
          </div>
          <Button
            variant="gold"
            size="lg"
            onClick={onAdvance}
            disabled={innings.isComplete}
          >
            {simulationMode === 'ball' ? 'Bowl Next Ball' : 'Bowl Next Over'}
          </Button>
        </div>
      </div>

      {/* Current Batsmen */}
      <div className="grid grid-cols-2 gap-4">
        {striker && strikerPerf && (
          <div className="bg-card rounded-lg p-4 border-2 border-primary">
            <div className="flex items-center justify-between mb-2">
              <span className="font-medium truncate">{striker.name}</span>
              <div className="flex items-center gap-1">
                <Activity className="w-4 h-4 text-primary" />
                <span className="text-xs text-primary font-bold">*</span>
              </div>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="font-display text-3xl">{strikerPerf.runs}</span>
              <span className="text-muted-foreground font-mono text-sm">
                ({strikerPerf.ballsFaced})
              </span>
            </div>
            <div className="flex gap-3 mt-2 text-xs text-muted-foreground font-mono">
              <span>{strikerPerf.fours} fours</span>
              <span>{strikerPerf.sixes} sixes</span>
            </div>
          </div>
        )}
        {nonStriker && nonStrikerPerf && innings.wickets < 10 && (
          <div className="bg-card rounded-lg p-4 border border-border">
            <div className="flex items-center justify-between mb-2">
              <span className="font-medium truncate">{nonStriker.name}</span>
              <Target className="w-4 h-4 text-muted-foreground" />
            </div>
            <div className="flex items-baseline gap-1">
              <span className="font-display text-3xl">{nonStrikerPerf.runs}</span>
              <span className="text-muted-foreground font-mono text-sm">
                ({nonStrikerPerf.ballsFaced})
              </span>
            </div>
            <div className="flex gap-3 mt-2 text-xs text-muted-foreground font-mono">
              <span>{nonStrikerPerf.fours} fours</span>
              <span>{nonStrikerPerf.sixes} sixes</span>
            </div>
          </div>
        )}
      </div>

      {/* This Over */}
      <div className="bg-card rounded-lg p-4 border border-border">
        <h3 className="font-display text-lg mb-3">This Over</h3>
        <div className="flex gap-2 flex-wrap">
          {currentOverEvents.length > 0 ? (
            currentOverEvents.map((event, i) => (
              <BallIndicator key={i} event={event} />
            ))
          ) : (
            <span className="text-muted-foreground text-sm">New over starting...</span>
          )}
        </div>
      </div>

      {/* Commentary */}
      <div className="bg-card rounded-lg border border-border overflow-hidden">
        <div className="p-3 border-b border-border flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-primary" />
          <h3 className="font-display text-lg">Live Commentary</h3>
        </div>
        <div ref={commentaryRef} className="h-48 overflow-y-auto p-4 space-y-2">
          {innings.events.length === 0 ? (
            <p className="text-muted-foreground text-sm">Match is about to begin...</p>
          ) : (
            innings.events.slice(-15).reverse().map((event, i) => (
              <div
                key={innings.events.length - 1 - i}
                className={cn(
                  'text-sm py-2 px-3 rounded-lg animate-fade-in',
                  event.isWicket && 'bg-destructive/20 border border-destructive/30',
                  event.isSix && 'bg-gold/20 border border-gold/30',
                  event.isBoundary && !event.isSix && 'bg-primary/20 border border-primary/30',
                  !event.isWicket && !event.isBoundary && 'bg-secondary'
                )}
              >
                <span className="font-mono text-muted-foreground mr-2">
                  {event.over}.{event.ball}
                </span>
                {event.commentary}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}