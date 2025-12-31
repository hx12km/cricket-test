import { Player } from './game';

export type DivisionLevel = 1 | 2 | 3 | 4 | 5 | 6;

export interface LeagueTeam {
  id: string;
  name: string;
  division: DivisionLevel;
  strengthRating: number; 
  roster: Player[];
  stats: {
    played: number;
    won: number;
    lost: number;
    tied: number;
    points: number;
    nrr: number; 
    runsScored: number;
    oversFaced: number;
    runsConceded: number;
    oversBowled: number;
  };
}

export interface Fixture {
  id: string;
  division: DivisionLevel;
  round: number; 
  homeTeamId: string;
  awayTeamId: string;
  isCompleted: boolean;
  result?: {
    winnerId: string | null; 
    homeRuns: number;
    homeWickets: number;
    awayRuns: number;
    awayWickets: number;
  };
}

export interface GameWorld {
  teams: LeagueTeam[];
  fixtures: Fixture[];
  currentRound: number;
  userTeamId: string;
}
