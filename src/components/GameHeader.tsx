import { Shield, Trophy, Target, Star, Crown, Users, Calendar, RotateCcw } from 'lucide-react';
import { Button } from './ui/button';

interface GameHeaderProps {
  clubName: string;
  badgeName?: string;
  matchesPlayed: number;
  season: number;
  onNewGame?: () => void; // This allows the Index file to pass the reset function
}

const IconMap: Record<string, any> = {
  Shield,
  Trophy,
  Target,
  Star,
  Crown,
};

export function GameHeader({ clubName, badgeName, matchesPlayed, season, onNewGame }: GameHeaderProps) {
  const SelectedIcon = badgeName ? IconMap[badgeName] : Shield;

  return (
    <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 pitch-gradient rounded-lg flex items-center justify-center">
              <SelectedIcon className="w-6 h-6 text-cream" />
            </div>
            <div>
              <h1 className="font-display text-2xl tracking-wider uppercase">Cricket Manager 2026</h1>
              <p className="text-sm text-gold font-medium">
                {clubName === "Westbury CC" ? "New Career" : clubName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm">
                Season <span className="font-mono font-semibold">{season}</span>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm">
                <span className="font-mono font-semibold">{matchesPlayed}</span> Matches
              </span>
            </div>
            
            {/* NEW: New Game Button */}
            {onNewGame && (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={onNewGame}
                className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 flex gap-2 ml-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span className="hidden sm:inline">New Game</span>
              </Button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}