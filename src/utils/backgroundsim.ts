// utils/backgroundSim.ts
import { LeagueTeam, Fixture } from '@/types/league';

export function simulateBackgroundMatch(home: LeagueTeam, away: LeagueTeam): Partial<Fixture> {
  // Simple Strength Comparison
  const strengthDiff = home.strengthRating - away.strengthRating;
  
  // Home Advantage (+5)
  const adjustedDiff = strengthDiff + 5;
  
  // Win Probability (Sigmoid-ish)
  // If diff is 0, win chance is 0.5. If diff is +20, win chance is high.
  const winProbability = 1 / (1 + Math.exp(-adjustedDiff / 15));
  
  const homeWin = Math.random() < winProbability;
  
  // Generate Fake Scores for the Table (NRR)
  const baseScore = 250; // Avg 50 over score
  const variance = Math.floor(Math.random() * 80) - 40;
  
  let homeRuns, awayRuns, homeWickets, awayWickets;

  if (homeWin) {
    homeRuns = baseScore + variance + 20;
    awayRuns = baseScore + variance - 20;
    homeWickets = Math.floor(Math.random() * 8); // 3 to 7 wickets down
    awayWickets = 10; // All out usually
  } else {
    homeRuns = baseScore + variance - 20;
    awayRuns = baseScore + variance + 20;
    homeWickets = 10;
    awayWickets = Math.floor(Math.random() * 8);
  }

  return {
    isCompleted: true,
    result: {
      winnerId: homeWin ? home.id : away.id,
      homeRuns,
      homeWickets,
      awayRuns,
      awayWickets
    }
  };
}