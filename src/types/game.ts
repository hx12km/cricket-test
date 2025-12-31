export type PlayerRole = 'batsman' | 'bowler' | 'all-rounder' | 'wicketkeeper';

// Updated: Splits spin into tactical categories
export type BowlingStyle = 'fast' | 'medium' | 'off-spin' | 'leg-spin' | 'none';

export interface BattingStats {
  attacking: number; 
  defending: number; 
  stamina: number; 
  riskTaking: number; 
  vsSpin: number; 
  vsPace: number; 
}

export interface BowlingStats {
  consistency: number; 
  accuracy: number; 
  defensive: number; 
  aggressive: number; 
  stamina: number; 
}

// 6 Physical Fielding Stats + Specialist Keeping
export interface FieldingStats {
  reflexes: number;       // Vital for Slips/Gully
  catching: number;       // The "Hands"
  agility: number;        // Vital for Infield/Close Catching
  speed: number;          // Vital for Boundary/Infield
  throwPower: number;     // Vital for Boundary
  throwAccuracy: number;  // Vital for Straight Infield
  wicketkeeping: number;  // Only relevant for specialists
}

export interface PlayerStats {
  batting: BattingStats;
  bowling: BowlingStats;
  fielding: FieldingStats;
}

export function getOverallBatting(stats: BattingStats): number {
  return Math.round(
    (stats.attacking * 0.2 + 
     stats.defending * 0.25 + 
     stats.stamina * 0.1 + 
     stats.riskTaking * 0.05 + 
     stats.vsSpin * 0.2 + 
     stats.vsPace * 0.2)
  );
}

export function getOverallBowling(stats: BowlingStats): number {
  return Math.round(
    (stats.consistency * 0.25 + 
     stats.accuracy * 0.3 + 
     stats.defensive * 0.15 + 
     stats.aggressive * 0.2 + 
     stats.stamina * 0.1)
  );
}

export function getOverallFielding(stats: FieldingStats): number {
  return Math.round(
    (stats.reflexes * 0.15 + 
     stats.catching * 0.2 + 
     stats.agility * 0.15 + 
     stats.speed * 0.2 + 
     stats.throwPower * 0.15 + 
     stats.throwAccuracy * 0.15)
  );
}

export interface Player {
  id: string;
  name: string;
  age: number;
  nationality: string;
  role: PlayerRole;
  battingHand: 'right' | 'left';
  
  // NEW: Track which arm the player bowls with
  bowlingHand: 'right' | 'left';
  bowlingStyle: BowlingStyle;
  
  stats: PlayerStats;
  
  // Tactical Preferences
  peakPosition: number;              
  battingStyle: string;
  potential: number;              
}

export interface MatchPerformance {
  playerId: string;
  runs: number;
  ballsFaced: number;
  fours: number;
  sixes: number;
  isOut: boolean;
  dismissalType?: string;
  overs: number;
  runsConceded: number;
  wickets: number;
  maidens: number;
  catches: number;
}

export interface BallEvent {
  over: number;
  ball: number;
  runs: number;
  isWicket: boolean;
  isBoundary: boolean;
  isSix: boolean;
  batsmanId: string;
  bowlerId: string;
  commentary: string;
}

export interface Innings {
  battingTeam: string;
  bowlingTeam: string;
  runs: number;
  wickets: number;
  overs: number;
  balls: number;
  events: BallEvent[];
  performances: Map<string, MatchPerformance>;
  strikerIndex: number; 
  nonStrikerIndex: number; 
  target?: number; 
  isComplete: boolean;
}

export type SimulationMode = 'ball' | 'over';

export interface Match {
  id: string;
  opponent: string;
  venue: string;
  overs: number;
  status: 'upcoming' | 'in-progress' | 'completed';
  selectedSquad: string[];
  battingOrder: string[];
  bowlers: string[];
  innings: Innings[];
  result?: string;
  toss?: {
    winner: string;
    decision: 'bat' | 'bowl';
  };
}

export interface GameState {
  clubName: string;
  squad: Player[];
  currentMatch: Match | null;
  matchHistory: Match[];
  season: number;
}

export function getStarRating(value: number): number {
  if (value >= 90) return 5;
  if (value >= 70) return 4;
  if (value >= 50) return 3;
  if (value >= 30) return 2;
  return 1;
}

export function getPositionLabel(pos: number): string {
  if (pos <= 3) return "Top Order";
  if (pos <= 6) return "Middle Order";
  if (pos <= 9) return "Lower Order";
  return "Tail";
}

export type DayOfWeek = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';

export interface GameDate {
  week: number;       // 1 to 18 (Matches the League Rounds)
  day: DayOfWeek;     // The current day
  season: number;     // Year 1, Year 2...
  isMatchDay: boolean; // Helper to know if we stop for a game
}

// Helper to know the order of days
export const DAYS_OF_WEEK: DayOfWeek[] = [
  'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'
];