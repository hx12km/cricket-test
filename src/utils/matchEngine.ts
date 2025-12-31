// utils/matchEngine.ts
import { Player, BowlingStyle, BattingStats, BowlingStats, FieldingStats } from '@/types/game';

// --- CONFIGURATION ---
const BASE_DIFFICULTY = 50; // The average delivery difficulty
const WICKET_THRESHOLD = -20; // Delta below this = Wicket danger
const EDGE_THRESHOLD = -10; // Delta below this = Edge danger

// --- HELPERS ---

// 1. Gaussian Random (Bell Curve Generator)
// This creates realistic variety rather than flat randomness
function gaussianRandom(mean: number, stdev: number): number {
  const u = 1 - Math.random();
  const v = Math.random();
  const z = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
  return z * stdev + mean;
}

// 2. Identify Bowling Category (for Batting Stat selection)
function isSpinner(style: BowlingStyle): boolean {
  return style === 'off-spin' || style === 'leg-spin';
}

// 3. Define Fielding Zones (You can expand this later with actual coordinates)
type FieldZone = 'SLIP' | 'INFIELD' | 'OUTFIELD';

// --- CORE MECHANICS ---

/**
 * Step 1: Generate the Delivery Quality
 * Uses Consistency to determine variance, and Accuracy for the mean.
 */
function getDeliveryScore(bowler: Player): number {
  const { accuracy, consistency, stamina, aggressive, defensive } = bowler.stats.bowling;

  // 1. Stamina Penalty (Tired bowlers bowl worse)
  // Assuming stamina is 0-100. If 50, they operate at 85% capacity.
  const fatigueMod = Math.max(0.7, stamina / 100); 
  
  // 2. Determine "Intended Line" (The Mean)
  // Higher accuracy = Higher base quality.
  let targetScore = accuracy * fatigueMod;

  // 3. Determine "Wobble" (The Standard Deviation)
  // High Consistency (90) = Low Wobble (2). Low Consistency (40) = High Wobble (12).
  const wobble = (100 - consistency) / 5;

  // 4. Mode Modifiers
  // Aggressive: Higher ceiling for 'jaffas', but more wobble (risk of wides)
  if (aggressive > defensive) {
    targetScore += 5; // Tries to bowl a better ball
    // But wobble increases slightly
  } else {
    // Defensive: Focus on not bowling bad balls
    // Wobble decreases, but ceiling is lower
  }

  // 5. The Roll
  let score = gaussianRandom(targetScore, wobble);
  
  // Clamp to 0-100 (0 = Wide/Pie, 100 = Unplayable)
  return Math.max(0, Math.min(100, score));
}

/**
 * Step 2: Generate the Shot Execution
 * Uses Risk Taking to determine if they play at a dangerous ball.
 */
function getExecutionScore(batter: Player, bowler: Player, deliveryScore: number): { score: number, shotType: 'ATTACK' | 'DEFEND' } {
  const { attacking, defending, riskTaking, vsPace, vsSpin, stamina } = batter.stats.batting;
  const isSpin = isSpinner(bowler.bowlingStyle);

  // 1. Matchup Check (Pace vs Spin)
  const skillStat = isSpin ? vsSpin : vsPace;
  
  // 2. Decision Logic: To Attack or Defend?
  // A "Sensible" batter defends if the ball is good (Score > 60).
  // A "High Risk" batter attacks even if the ball is good.
  
  // RiskFactor: 0 (Safe) to 1.0 (Reckless)
  const riskFactor = riskTaking / 100;
  
  // The threshold where a batter decides "I can hit this"
  // Safe batter needs ball < 40 difficulty. Risky batter hits ball < 70 difficulty.
  const attackThreshold = 40 + (riskFactor * 30); 
  
  const isAttacking = deliveryScore < attackThreshold;

  // 3. Base Execution Calculation
  let baseSkill = isAttacking ? attacking : defending;
  
  // Blend Generic Skill with Specific Matchup Skill
  let finalSkill = (baseSkill * 0.7) + (skillStat * 0.3);
  
  // Stamina Check
  finalSkill = finalSkill * (stamina / 100);

  // 4. The Roll (Human Error)
  // Batters are generally consistent, but pressure adds variance.
  const execution = gaussianRandom(finalSkill, 8); 

  return { 
    score: Math.max(0, Math.min(100, execution)),
    shotType: isAttacking ? 'ATTACK' : 'DEFEND'
  };
}

// --- RESOLVER ---

export interface BallResult {
  runs: number;
  isWicket: boolean;
  isBoundary: boolean;
  type: 'BOWLED' | 'CAUGHT' | 'LBW' | 'RUN_OUT' | 'DOT' | 'RUNS';
  text: string;
  coordinates?: { distance: number, angle: number }; // For your 3D field visualizer later
}

export function resolveBall(bowler: Player, batter: Player, fielders: Player[]): BallResult {
  const deliveryScore = getDeliveryScore(bowler);
  const { score: executionScore, shotType } = getExecutionScore(batter, bowler, deliveryScore);
  
  // THE DELTA: Positive = Batter wins. Negative = Bowler wins.
  const delta = executionScore - deliveryScore;

  // --- SCENARIO 1: THE BOWLER WINS (Negative Delta) ---
  
  if (delta < WICKET_THRESHOLD) {
    // Unplayable delivery.
    // If executing a defensive shot: Clean Bowled or LBW
    // If attacking: High chance of Edge/Miss
    
    if (shotType === 'DEFEND') {
       return { runs: 0, isWicket: true, isBoundary: false, type: 'BOWLED', text: "Clean bowled! Completely deceived." };
    } else {
       // Tried to slog a good ball -> Top Edge
       return resolveFieldingEvent(fielders, 'SLIP', 100); // 100 velocity = hard chance
    }
  }

  if (delta >= WICKET_THRESHOLD && delta < EDGE_THRESHOLD) {
    // Beaten, but survived.
    // 30% Edge chance, 70% Play and Miss
    if (Math.random() > 0.7) {
      return resolveFieldingEvent(fielders, 'SLIP', 80); // Edge to slip
    }
    return { runs: 0, isWicket: false, isBoundary: false, type: 'DOT', text: "Play and a miss." };
  }
  
  // --- SCENARIO 2: NEUTRAL (Small Delta) ---
  
  if (delta >= EDGE_THRESHOLD && delta < 10) {
    // Solid Defense or mistimed shot to fielder
    return { runs: 0, isWicket: false, isBoundary: false, type: 'DOT', text: "Defended solidly." };
  }

  // --- SCENARIO 3: BATTER WINS (Positive Delta) ---
  
  if (delta >= 10) {
    // Ball is hit!
    // Magnitude determines power/placement
    // Delta 10-30: Push/Nudge (Infield)
    // Delta 30-60: Drive/Cut (Outfield)
    // Delta 60+: Slog (Boundary/Six)
    
    const shotPower = delta;
    
    // Determine Zone based on power
    let zone: FieldZone = 'INFIELD';
    if (shotPower > 40) zone = 'OUTFIELD';
    
    // Resolve against fielders
    return resolveFieldingEvent(fielders, zone, shotPower);
  }

  return { runs: 0, isWicket: false, isBoundary: false, type: 'DOT', text: "No run." };
}

function resolveFieldingEvent(fielders: Player[], zone: FieldZone, shotPower: number): BallResult {
  // 1. Pick a fielder (In a full game, use vector logic to pick specific fielder)
  // For now, we simulate "Ball went to a random fielder"
  const fielder = fielders[Math.floor(Math.random() * fielders.length)];
  const stats = fielder.stats.fielding;

  // --- ZONE 1: SLIPS (Reflexes & Catching) ---
  if (zone === 'SLIP') {
    // Calculation: Reflexes get you to the ball, Catching holds it.
    const reactionScore = (stats.reflexes * 0.6) + (stats.catching * 0.4);
    
    // Difficulty based on how badly the batsman missed (shotPower in this context is edge velocity)
    const difficulty = shotPower; 

    if (reactionScore > difficulty) {
      return { runs: 0, isWicket: true, isBoundary: false, type: 'CAUGHT', text: `Edged and taken by ${fielder.name}!` };
    } else if (reactionScore > difficulty * 0.8) {
      // Reached it but dropped it
      return { runs: 1, isWicket: false, isBoundary: false, type: 'RUNS', text: `Dropped by ${fielder.name} in the slips!` };
    } else {
      // Beaten entirely
      return { runs: 4, isWicket: false, isBoundary: true, type: 'RUNS', text: "Edged for four!" };
    }
  }

  // --- ZONE 2: INFIELD (Agility & Throw Accuracy) ---
  if (zone === 'INFIELD') {
    // Can they reach it?
    if (stats.agility > shotPower) {
      // Stopped! clean pick up?
      if (stats.catching > 40) {
         return { runs: 0, isWicket: false, isBoundary: false, type: 'DOT', text: `Great stop by ${fielder.name}.` };
      }
      return { runs: 1, isWicket: false, isBoundary: false, type: 'RUNS', text: "Fumble allows a single." };
    }
    // Pierced the infield
    return { runs: 4, isWicket: false, isBoundary: true, type: 'RUNS', text: "Pierced the gap for four!" };
  }

  // --- ZONE 3: OUTFIELD (Speed & Throw Power) ---
  if (zone === 'OUTFIELD') {
    // If shot is massive (Delta > 70), it's a six. Fielders can't stop it.
    if (shotPower > 70) {
      return { runs: 6, isWicket: false, isBoundary: true, type: 'RUNS', text: "HUGE! That's six runs." };
    }

    // Can they cut it off?
    if (stats.speed > shotPower) {
       // They reach it. How good is the throw?
       if (stats.throwPower > 60 && stats.throwAccuracy > 60) {
         return { runs: 2, isWicket: false, isBoundary: false, type: 'RUNS', text: `Cut off by ${fielder.name}, good throw.` };
       }
       return { runs: 3, isWicket: false, isBoundary: false, type: 'RUNS', text: "Fielded, but a weak throw allows three." };
    }
    
    return { runs: 4, isWicket: false, isBoundary: true, type: 'RUNS', text: "One bounce over the rope for four." };
  }

  return { runs: 0, isWicket: false, isBoundary: false, type: 'DOT', text: ".." };
}