import { useState, useCallback } from 'react';
import { Match, Innings, Player, BallEvent, MatchPerformance } from '@/types/game';
import { resolveBall } from '@/utils/matchEngine';

// --- CONFIGURATION ---
const MAX_OVERS = 10;
const SPELL_LIMIT_PACE = 6; 
const SPELL_LIMIT_SPIN = 8;
const FATIGUE_THRESHOLD = 30; 

/**
 * HELPER: SMART BOWLER SELECTION
 * Decides who bowls the next over based on Stamina, Spells, and Matchups.
 */
function selectSmartBowler(
  squad: Player[], 
  innings: Innings, 
  currentStriker: Player
): string {
  const lastBall = innings.events[innings.events.length - 1];
  const lastBowlerId = lastBall ? lastBall.bowlerId : null;

  const candidates = squad.filter(p => {
    if (p.role === 'batsman' || p.role === 'wicketkeeper') return false; 
    
    const stats = innings.performances.get(p.id);
    const oversBowled = stats ? stats.overs : 0;
    
    return oversBowled < MAX_OVERS && p.id !== lastBowlerId;
  });

  if (candidates.length === 0) {
    const partTimers = squad.filter(p => p.id !== lastBowlerId);
    return partTimers[0]?.id || squad[0].id;
  }

  let bestBowler = candidates[0];
  let bestScore = -9999;

  candidates.forEach(bowler => {
    let score = 0;
    const stats = innings.performances.get(bowler.id);
    const stamina = bowler.stats.bowling.stamina;
    const isSpinner = bowler.bowlingStyle.includes('spin');

    // -- A. STAMINA MANAGEMENT --
    if (stamina < FATIGUE_THRESHOLD) score -= 50; // Tired
    if (stamina > 80) score += 10; // Fresh

    // -- B. MATCHUPS --
    if (isSpinner && currentStriker.stats.batting.vsSpin < 50) score += 20;
    if (!isSpinner && currentStriker.stats.batting.vsPace < 50) score += 20;
    if (bowler.bowlingStyle === 'off-spin' && currentStriker.battingHand === 'left') score += 15;

    // -- C. DEATH OVERS --
    if (innings.overs > 40) score += bowler.stats.bowling.accuracy * 0.5;

    if (score > bestScore) {
      bestScore = score;
      bestBowler = bowler;
    }
  });

  return bestBowler.id;
}


export const useMatchSimulation = () => {
  const [currentInnings, setCurrentInnings] = useState<Innings | null>(null);
  const [currentInningsNumber, setCurrentInningsNumber] = useState(1);
  const [simulationMode, setSimulationMode] = useState<'ball' | 'over'>('ball');
  const [firstInningsResult, setFirstInningsResult] = useState<{ runs: number, wickets: number } | null>(null);

  const startInnings = useCallback((match: Match, squad: Player[], inningsNo: number, target?: number) => {
    const battingTeamId = inningsNo === 1 ? match.id : match.opponent;
    
    const performances = new Map<string, MatchPerformance>();
    squad.forEach(p => {
      performances.set(p.id, {
        playerId: p.id,
        runs: 0, ballsFaced: 0, fours: 0, sixes: 0, isOut: false,
        overs: 0, runsConceded: 0, wickets: 0, maidens: 0, catches: 0
      });
    });

    const newInnings: Innings = {
      battingTeam: battingTeamId,
      bowlingTeam: match.opponent,
      runs: 0,
      wickets: 0,
      overs: 0,
      balls: 0,
      events: [],
      performances: performances,
      strikerIndex: 0, 
      nonStrikerIndex: 1, 
      isComplete: false,
      target: target
    };

    setCurrentInnings(newInnings);
    setCurrentInningsNumber(inningsNo);
  }, []);

  // --- THE CORE SIMULATION LOOP ---
  const advanceSimulation = useCallback((match: Match, squad: Player[], maxOvers: number) => {
    if (!currentInnings || currentInnings.isComplete) return null;

    // 1. Context Setup
    const strikerId = match.battingOrder[currentInnings.strikerIndex];
    const nonStrikerId = match.battingOrder[currentInnings.nonStrikerIndex];
    const striker = squad.find(p => p.id === strikerId);
    const fielders = squad.filter(p => p.id !== strikerId && p.id !== nonStrikerId);
    
    if (!striker) return null;

    // 2. Select Bowler (AI Captain)
    let currentBowlerId = '';
    const isNewOver = currentInnings.balls % 6 === 0;
    
    if (currentInnings.balls === 0 || isNewOver) {
      currentBowlerId = selectSmartBowler(fielders, currentInnings, striker);
    } else {
      const lastEvent = currentInnings.events[currentInnings.events.length - 1];
      currentBowlerId = lastEvent.bowlerId;
    }

    const bowler = squad.find(p => p.id === currentBowlerId);
    if (!bowler) return null;

    // --- NEW LOGIC START: FORM & RHYTHM ---
    
    // Check how many overs this bowler has already bowled
    const bowlerStats = currentInnings.performances.get(bowler.id);
    const oversBowledSoFar = bowlerStats ? bowlerStats.overs : 0;

    // Create a temporary "Live" version of the bowler to apply situational modifiers
    // We do this so we don't permanently lower their actual stats
    const liveBowler = { 
      ...bowler, 
      stats: { 
        ...bowler.stats, 
        bowling: { ...bowler.stats.bowling } 
      } 
    };

    // MECHANIC: GETTING "IN FORM"
    // First over is "Cold" (Penalty to stats)
    if (oversBowledSoFar === 0) {
      liveBowler.stats.bowling.accuracy -= 15;
      liveBowler.stats.bowling.consistency -= 15;
    } 
    // Second over is "Warming Up" (Small penalty)
    else if (oversBowledSoFar === 1) {
      liveBowler.stats.bowling.accuracy -= 5;
      liveBowler.stats.bowling.consistency -= 5;
    }
    // 3rd Over onwards: Full stats (No penalty)

    // 3. Resolve Result (Using the modified 'liveBowler')
    const result = resolveBall(liveBowler, striker, fielders);
    // --- NEW LOGIC END ---

    // 4. Update Stamina (Variable Decay)
    const isSpinner = bowler.bowlingStyle.includes('spin');
    
    // PACERS tire faster (2.5 per ball), SPINNERS tire slower (1.0 per ball)
    const fatigueAmount = isSpinner ? 1.0 : 2.5;
    
    bowler.stats.bowling.stamina = Math.max(0, bowler.stats.bowling.stamina - fatigueAmount);
    
    // Resting fielders recover
    fielders.forEach(f => {
      if (f.id !== bowler.id) {
        f.stats.bowling.stamina = Math.min(100, f.stats.bowling.stamina + 0.8);
      }
    });

    // 5. Update Game State
    const updatedInnings = { ...currentInnings };
    const strikerPerf = updatedInnings.performances.get(strikerId)!;
    const bowlerPerf = updatedInnings.performances.get(bowler.id)!;
    
    updatedInnings.runs += result.runs;
    updatedInnings.balls += 1;
    
    strikerPerf.runs += result.runs;
    strikerPerf.ballsFaced += 1;
    if (result.isBoundary && result.runs === 4) strikerPerf.fours += 1;
    if (result.isBoundary && result.runs === 6) strikerPerf.sixes += 1;

    bowlerPerf.runsConceded += result.runs;
    if (result.isWicket) bowlerPerf.wickets += 1;

    const newEvent: BallEvent = {
      over: Math.floor(updatedInnings.balls / 6),
      ball: (updatedInnings.balls % 6) || 6,
      runs: result.runs,
      isWicket: result.isWicket,
      isBoundary: result.isBoundary,
      isSix: result.runs === 6,
      batsmanId: strikerId,
      bowlerId: bowler.id,
      commentary: result.text
    };
    updatedInnings.events.push(newEvent);

    if (result.isWicket) {
      updatedInnings.wickets += 1;
      strikerPerf.isOut = true;
      strikerPerf.dismissalType = result.text; 
      let nextIndex = Math.max(updatedInnings.strikerIndex, updatedInnings.nonStrikerIndex) + 1;
      updatedInnings.strikerIndex = nextIndex;
    } 
    else {
      if (result.runs % 2 !== 0) {
        const temp = updatedInnings.strikerIndex;
        updatedInnings.strikerIndex = updatedInnings.nonStrikerIndex;
        updatedInnings.nonStrikerIndex = temp;
      }
    }

    if (updatedInnings.balls % 6 === 0) {
      updatedInnings.overs += 1;
      bowlerPerf.overs += 1; 
      const temp = updatedInnings.strikerIndex;
      updatedInnings.strikerIndex = updatedInnings.nonStrikerIndex;
      updatedInnings.nonStrikerIndex = temp;
    }

    const isAllOut = updatedInnings.wickets >= 10;
    const isOversFinished = updatedInnings.overs >= maxOvers;
    const isTargetChased = updatedInnings.target ? updatedInnings.runs >= updatedInnings.target : false;

    if (isAllOut || isOversFinished || isTargetChased) {
      updatedInnings.isComplete = true;
    }

    setCurrentInnings(updatedInnings);
    return updatedInnings;

  }, [currentInnings]);

  const completeFirstInnings = () => {
    if (currentInnings) {
      setFirstInningsResult({ runs: currentInnings.runs, wickets: currentInnings.wickets });
    }
  };

  const resetSimulation = () => {
    setCurrentInnings(null);
    setFirstInningsResult(null);
    setCurrentInningsNumber(1);
  };

  return {
    currentInnings,
    currentInningsNumber,
    simulationMode,
    setSimulationMode,
    startInnings,
    advanceSimulation,
    firstInningsResult,
    completeFirstInnings,
    resetSimulation
  };
};