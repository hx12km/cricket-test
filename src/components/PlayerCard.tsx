import { Player, getOverallBatting, getOverallBowling, getOverallFielding } from '@/types/game';
import { cn } from '@/lib/utils';
import { Heart, Zap, Target, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';

interface PlayerCardProps {
  player: Player;
  selected?: boolean;
  onClick?: () => void;
  compact?: boolean;
  showPosition?: number;
}

const roleColors: Record<string, string> = {
  batsman: 'text-gold',
  bowler: 'text-primary',
  'all-rounder': 'text-accent',
  wicketkeeper: 'text-stat-average',
};

const roleLabels: Record<string, string> = {
  batsman: 'BAT',
  bowler: 'BOWL',
  'all-rounder': 'ALL',
  wicketkeeper: 'WK',
};

function StatBar({ value, label }: { value: number; label: string }) {
  const color = value >= 70 ? 'bg-stat-good' : value >= 50 ? 'bg-stat-average' : 'bg-stat-poor';
  
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-muted-foreground w-8">{label}</span>
      <div className="flex-1 h-1.5 bg-secondary rounded-full overflow-hidden">
        <div
          className={cn('h-full rounded-full transition-all duration-500', color)}
          style={{ width: `${value}%` }}
        />
      </div>
      <span className="stat-value w-6 text-right">{value}</span>
    </div>
  );
}

function SubStatRow({ value, label }: { value: number; label: string }) {
  const color = value >= 70 ? 'text-stat-good' : value >= 50 ? 'text-stat-average' : 'text-stat-poor';
  
  return (
    <div className="flex items-center justify-between text-xs">
      <span className="text-muted-foreground">{label}</span>
      <span className={cn('font-mono', color)}>{value}</span>
    </div>
  );
}

export function PlayerCard({ player, selected, onClick, compact, showPosition }: PlayerCardProps) {
  const [expandedSection, setExpandedSection] = useState<'batting' | 'bowling' | 'fielding' | null>(null);

  const overallBatting = getOverallBatting(player.stats.batting);
  const overallBowling = getOverallBowling(player.stats.bowling);
  const overallFielding = getOverallFielding(player.stats.fielding);

  if (compact) {
    return (
      <div
        onClick={onClick}
        className={cn(
          'player-card cursor-pointer flex items-center gap-3 p-3',
          selected && 'selected'
        )}
      >
        {showPosition && (
          <span className="font-display text-xl text-muted-foreground w-6">
            {showPosition}
          </span>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-medium truncate">{player.name}</span>
            <span className={cn('text-xs font-mono', roleColors[player.role])}>
              {roleLabels[player.role]}
            </span>
          </div>
          <div className="flex gap-3 mt-1 text-xs text-muted-foreground font-mono">
            <span>BAT {overallBatting}</span>
            <span>BWL {overallBowling}</span>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Heart className={cn(
            'w-3 h-3',
            player.fitness >= 80 ? 'text-stat-good' : player.fitness >= 50 ? 'text-stat-average' : 'text-stat-poor'
          )} />
          <span className="text-xs font-mono">{player.fitness}</span>
        </div>
      </div>
    );
  }

  const toggleSection = (section: 'batting' | 'bowling' | 'fielding') => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  return (
    <div
      onClick={onClick}
      className={cn(
        'player-card cursor-pointer',
        selected && 'selected'
      )}
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-display text-xl tracking-wide">{player.name}</h3>
          <div className="flex items-center gap-2 mt-1">
            <span className={cn('text-xs font-mono font-semibold', roleColors[player.role])}>
              {roleLabels[player.role]}
            </span>
            {player.bowlingStyle !== 'none' && (
              <span className="text-xs text-muted-foreground capitalize">
                ({player.bowlingStyle})
              </span>
            )}
          </div>
        </div>
        <div className="text-right">
          <span className="text-xs text-muted-foreground">Age</span>
          <p className="font-mono font-semibold">{player.age}</p>
        </div>
      </div>

      <div className="space-y-2 mb-4">
        {/* Batting */}
        <div>
          <div 
            className="flex items-center gap-1 cursor-pointer hover:opacity-80"
            onClick={(e) => { e.stopPropagation(); toggleSection('batting'); }}
          >
            <StatBar value={overallBatting} label="BAT" />
            {expandedSection === 'batting' ? (
              <ChevronUp className="w-4 h-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="w-4 h-4 text-muted-foreground" />
            )}
          </div>
          {expandedSection === 'batting' && (
            <div className="mt-2 ml-10 p-2 bg-secondary/50 rounded space-y-1">
              <SubStatRow value={player.stats.batting.attacking} label="Attacking" />
              <SubStatRow value={player.stats.batting.defending} label="Defending" />
              <SubStatRow value={player.stats.batting.stamina} label="Stamina" />
              <SubStatRow value={player.stats.batting.riskTaking} label="Risk Taking" />
              <SubStatRow value={player.stats.batting.vsSpin} label="vs Spin" />
              <SubStatRow value={player.stats.batting.vsPace} label="vs Pace" />
            </div>
          )}
        </div>

        {/* Bowling */}
        <div>
          <div 
            className="flex items-center gap-1 cursor-pointer hover:opacity-80"
            onClick={(e) => { e.stopPropagation(); toggleSection('bowling'); }}
          >
            <StatBar value={overallBowling} label="BWL" />
            {expandedSection === 'bowling' ? (
              <ChevronUp className="w-4 h-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="w-4 h-4 text-muted-foreground" />
            )}
          </div>
          {expandedSection === 'bowling' && (
            <div className="mt-2 ml-10 p-2 bg-secondary/50 rounded space-y-1">
              <SubStatRow value={player.stats.bowling.consistency} label="Consistency" />
              <SubStatRow value={player.stats.bowling.accuracy} label="Accuracy" />
              <SubStatRow value={player.stats.bowling.defensive} label="Defensive" />
              <SubStatRow value={player.stats.bowling.aggressive} label="Aggressive" />
              <SubStatRow value={player.stats.bowling.stamina} label="Stamina" />
            </div>
          )}
        </div>

        {/* Fielding */}
        <div>
          <div 
            className="flex items-center gap-1 cursor-pointer hover:opacity-80"
            onClick={(e) => { e.stopPropagation(); toggleSection('fielding'); }}
          >
            <StatBar value={overallFielding} label="FLD" />
            {expandedSection === 'fielding' ? (
              <ChevronUp className="w-4 h-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="w-4 h-4 text-muted-foreground" />
            )}
          </div>
          {expandedSection === 'fielding' && (
            <div className="mt-2 ml-10 p-2 bg-secondary/50 rounded space-y-1">
              <SubStatRow value={player.stats.fielding.keeping} label="Keeping" />
              <SubStatRow value={player.stats.fielding.catching} label="Catching" />
              <SubStatRow value={player.stats.fielding.groundFielding} label="Ground Fielding" />
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-border">
        <div className="flex items-center gap-1">
          <Heart className="w-4 h-4 text-destructive" />
          <span className="text-sm font-mono">{player.fitness}%</span>
        </div>
        <div className="flex items-center gap-1">
          <Zap className="w-4 h-4 text-gold" />
          <span className="text-sm font-mono">{player.form}%</span>
        </div>
        <div className="flex items-center gap-1">
          <Target className="w-4 h-4 text-primary" />
          <span className="text-sm font-mono">{player.experience} matches</span>
        </div>
      </div>
    </div>
  );
}
