import { Player, Match, Innings } from '@/types/game';

// CONFIGURATION
const MAX_OVERS = 10;
const SPELL_LIMIT_PACE = 5;  // Pacers rest after 5 overs
const SPELL_LIMIT_SPIN = 8;  // Spinners can go longer
const FATIGUE_THRESHOLD = 40; // Don't bowl if stamina < 40%

/**
 * Helper: Get the current spell length for a bowler
 * (Counts how many consecutive overs they have just bowled)
 */
function getCurrentSpellLength(bowlerId: string, events: any[], currentOver: number): number {
  let spell = 0;
  // Look backwards from the last completed over
  for (let o = currentOver - 1; o >= 0; o--) {
    // Find who bowled over 'o'
    // Note: You'll need to store 'bowlerId' on the over event or track it in innings
    const lastOverEvent = events.find(e => e.over === o); 
    if (lastOverEvent && lastOverEvent.bowlerId === bowlerId) {
      spell++;
    } else {
      break; // Spell broken
    }
  }
  return spell;
}

/**
 * THE AI CAPTAIN
 * Returns the ID of the bowler for the next over.
 */
export function selectNextBowler(
  squad: Player[],          // The fielding squad (Computer's team)
  innings: Innings,         // Current match state
  currentStriker: Player    // The batsman currently on strike (for matchups)
): string {
  
  const currentOver = innings.overs;
  
  // 1. IDENTIFY CANDIDATES
  // Filter squad for players who can bowl (bowlers/all-rounders)
  // AND have not finished their 10 over quota
  const candidates = squad.filter(p => {
    const stats = innings.performances.get(p.id);
    const oversBowled = stats ? stats.overs : 0;
    const isBowler = p.role !== 'batsman' && p.role !== 'wicketkeeper'; // Simplified check
    return isBowler && oversBowled < MAX_OVERS;
  });

  // 2. IDENTIFY WHO JUST BOWLED (They can't bowl 2 in a row)
  const lastBall = innings.events[innings.events.length - 1];
  const lastBowlerId = lastBall ? lastBall.bowlerId : null;

  // 3. EVALUATE EACH CANDIDATE
  let bestCandidate = null;
  let highestScore = -999;

  candidates.forEach(bowler => {
    // Rule: Cannot bowl consecutive overs from one end
    if (bowler.id === lastBowlerId) return;

    let score = 0;
    const stats = innings.performances.get(bowler.id);
    const currentSpell = getCurrentSpellLength(bowler.id, innings.events, currentOver);
    const stamina = bowler.stats.bowling.stamina; // Assuming you track this live
    const isSpinner = bowler.bowlingStyle.includes('spin');

    // --- FACTOR A: FRESHNESS & SPELLS ---
    
    // Penalty if they are deep into a spell
    const limit = isSpinner ? SPELL_LIMIT_SPIN : SPELL_LIMIT_PACE;
    if (currentSpell >= limit) {
      score -= 50; // Heavily discourage extending spell
    } else if (currentSpell > 0) {
      score += 20; // Encourage finishing a spell if started
    } else {
      // Starting a new spell? 
      // Bonus if they have high stamina
      if (stamina > 80) score += 15;
    }

    // Penalty for Fatigue
    if (stamina < FATIGUE_THRESHOLD) score -= 100;

    // --- FACTOR B: MATCHUPS ---
    
    // Bonus: Off-spinner vs Left Hand Bat (Traditional advantage)
    if (bowler.bowlingStyle === 'off-spin' && currentStriker.battingHand === 'left') {
      score += 25;
    }
    // Bonus: Left-arm Pace vs Right Hand Bat
    if (bowler.bowlingStyle === 'fast' && bowler.bowlingHand === 'left' && currentStriker.battingHand === 'right') {
      score += 15;
    }
    
    // Check Batter Weakness
    if (isSpinner && currentStriker.stats.batting.vsSpin < 50) score += 30;
    if (!isSpinner && currentStriker.stats.batting.vsPace < 50) score += 30;

    // --- FACTOR C: GAME STATE ---

    // Death Overs (40-50): Prioritize Best Bowlers
    if (currentOver > 40) {
      const overallSkill = (bowler.stats.bowling.accuracy + bowler.stats.bowling.consistency) / 2;
      score += overallSkill * 0.5; // High skill is crucial here
    }

    // New Ball (0-10): Prioritize Fast Bowlers
    if (currentOver < 10 && !isSpinner) {
      score += 40;
    }

    // Select Winner
    if (score > highestScore) {
      highestScore = score;
      bestCandidate = bowler;
    }
  });

  return bestCandidate ? bestCandidate.id : candidates[0].id; // Fallback
}
