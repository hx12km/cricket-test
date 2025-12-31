import { Player, PlayerRole, BowlingStyle } from '@/types/game';
import { LeagueTeam, Fixture, DivisionLevel, GameWorld } from '@/types/league';
import { v4 as uuidv4 } from 'uuid'; 
import { REGIONAL_NAMES, GENERIC_NAMES } from '@/data/names';

// --- CONFIG ---
const DIVISIONS = 6;

// Names for AI Clubs
const CITIES = ["Westbury", "Easton", "Northgate", "Southwark", "Kingswood", "Queensbury", "Oakland", "Ashfield", "Brookside", "Riverdale", "Highpines", "Lowvalley", "Redbridge", "Fairhaven", "Stonehaven", "Portside", "Ironville", "Goldcoast"];
const SUFFIXES = ["CC", "XI", "Lions", "United", "Rovers", "Athletic", "Strikers", "Titans", "Warriors", "Stars", "Heat", "Thunder", "Dynamos", "Spartans"];

const NATIONS = ["England", "Australia", "India", "Pakistan", "South Africa", "New Zealand", "West Indies", "Sri Lanka"];

// --- SKILL CONFIGURATION (NEW) ---
// Maps Division Level to Stat Averages (0-100 scale)
// Star Ratings: 1* (<30), 2* (30-50), 3* (50-70), 4* (70-90), 5* (90+)
const DIVISION_CONFIG: Record<number, { base: number, variance: number }> = {
  1: { base: 88, variance: 8 },  // World Class (80-96)
  2: { base: 78, variance: 10 }, // Elite (68-88)
  3: { base: 62, variance: 12 }, // Pro (50-74)
  4: { base: 48, variance: 12 }, // Semi-Pro (36-60)
  5: { base: 35, variance: 10 }, // Amateur (25-45)
  6: { base: 22, variance: 8 }   // Sunday League (14-30) - Mostly 1 Star
};

// --- HELPERS ---

function getRandomName(nationality: string): string {
  const nameSet = REGIONAL_NAMES[nationality] || GENERIC_NAMES;
  const firstName = nameSet.first[Math.floor(Math.random() * nameSet.first.length)];
  const lastName = nameSet.last[Math.floor(Math.random() * nameSet.last.length)];
  return `${firstName} ${lastName}`;
}

function generatePlayer(div: DivisionLevel, role: PlayerRole, fixedNationality?: string): Player {
  // 1. Get Base Skill for this Division
  const config = DIVISION_CONFIG[div];
  
  // 2. Calculate Main Skill (Standard Distribution)
  // We use two random calls to bell-curve the result slightly (make extremes rarer)
  const randVar = (Math.random() - 0.5) * config.variance + (Math.random() - 0.5) * config.variance;
  let skill = Math.floor(config.base + randVar);
  
  // Clamp skill between 1 and 99
  skill = Math.max(5, Math.min(99, skill));

  // Helper to randomize individual sub-stats around the main skill
  // Lower skill players have higher variance (inconsistent)
  const getStat = (base: number) => {
    const wobble = Math.floor(Math.random() * 10) - 5;
    return Math.max(1, Math.min(100, base + wobble));
  };

  const isBowler = role === 'bowler' || role === 'all-rounder';
  
  // Determine Bowling Style
  let style: BowlingStyle = 'none';
  if (isBowler) {
      const styles: BowlingStyle[] = ['fast', 'medium', 'off-spin', 'leg-spin'];
      style = styles[Math.floor(Math.random() * styles.length)];
  }

  const nationality = fixedNationality || NATIONS[Math.floor(Math.random() * NATIONS.length)];

  return {
    id: uuidv4(),
    name: getRandomName(nationality),
    age: Math.floor(Math.random() * 18) + 18, 
    nationality: nationality,
    role: role,
    
    battingHand: Math.random() > 0.8 ? 'left' : 'right',
    bowlingHand: Math.random() > 0.8 ? 'left' : 'right',
    bowlingStyle: style,

    peakPosition: role === 'batsman' ? Math.floor(Math.random() * 5) + 1 : Math.floor(Math.random() * 5) + 7,
    battingStyle: Math.random() > 0.5 ? 'aggressive' : 'defensive',
    potential: Math.min(100, skill + Math.floor(Math.random() * 20)), // Potential is always slightly higher than current

    stats: {
      batting: {
        attacking: getStat(skill),
        defending: getStat(skill),
        stamina: getStat(Math.min(90, skill + 20)), // Low div players have decent stamina even if bad skill
        riskTaking: 50,
        vsPace: getStat(skill),
        vsSpin: getStat(skill)
      },
      bowling: {
        // Non-bowlers are terrible (10)
        accuracy: isBowler ? getStat(skill) : getStat(5),
        consistency: isBowler ? getStat(skill) : getStat(5),
        stamina: getStat(Math.min(90, skill + 20)),
        aggressive: 50,
        defensive: 50,
      },
      fielding: {
        reflexes: getStat(skill),
        catching: getStat(skill),
        agility: getStat(skill),
        speed: getStat(skill),
        throwPower: getStat(skill),
        throwAccuracy: getStat(skill),
        // Keepers get a bonus to keeping stat
        wicketkeeping: role === 'wicketkeeper' ? getStat(skill + 15) : 1
      }
    }
  };
}

// Generate the Schedule (Round Robin)
function generateFixtures(teams: LeagueTeam[]): Fixture[] {
  const fixtures: Fixture[] = [];
  const divTeams: Record<number, string[]> = {};

  teams.forEach(t => {
    if (!divTeams[t.division]) divTeams[t.division] = [];
    divTeams[t.division].push(t.id);
  });

  for (let d = 1; d <= DIVISIONS; d++) {
    const ids = divTeams[d];
    if (!ids) continue;

    const numberOfRounds = (ids.length - 1) * 2; 
    const matchesPerRound = ids.length / 2;

    for (let round = 0; round < numberOfRounds; round++) {
      for (let match = 0; match < matchesPerRound; match++) {
        const home = (round + match) % (ids.length - 1);
        let away = (ids.length - 1 - match + round) % (ids.length - 1);
        if (match === 0) away = ids.length - 1;

        const homeId = ids[home];
        const awayId = ids[away];
        const isSecondHalf = round >= (numberOfRounds / 2);
        
        fixtures.push({
          id: uuidv4(),
          division: d as DivisionLevel,
          round: round + 1,
          homeTeamId: isSecondHalf ? awayId : homeId,
          awayTeamId: isSecondHalf ? homeId : awayId,
          isCompleted: false
        });
      }
    }
  }
  return fixtures;
}

// --- MAIN GENERATOR ---

export function initializeWorld(userTeamName: string, userLocation: string): GameWorld {
  const teams: LeagueTeam[] = [];

  for (let div = 1; div <= DIVISIONS; div++) {
    const isUserDiv = div === 6; 
    const limit = isUserDiv ? 9 : 10; 

    for (let i = 0; i < limit; i++) {
      const city = CITIES[Math.floor(Math.random() * CITIES.length)];
      const suffix = SUFFIXES[Math.floor(Math.random() * SUFFIXES.length)];
      const name = `${city} ${suffix}`;
      
      const roster: Player[] = [];
      
      for(let j=0; j<6; j++) roster.push(generatePlayer(div as DivisionLevel, 'batsman'));
      for(let j=0; j<2; j++) roster.push(generatePlayer(div as DivisionLevel, 'all-rounder'));
      roster.push(generatePlayer(div as DivisionLevel, 'wicketkeeper'));
      for(let j=0; j<9; j++) roster.push(generatePlayer(div as DivisionLevel, 'bowler'));

      teams.push({
        id: uuidv4(),
        name: name,
        division: div as DivisionLevel,
        // Update Strength Rating to match new config
        strengthRating: DIVISION_CONFIG[div].base,
        roster: roster,
        stats: { played: 0, won: 0, lost: 0, tied: 0, points: 0, nrr: 0, runsScored: 0, oversFaced: 0, runsConceded: 0, oversBowled: 0 }
      });
    }
  }

  // 2. Create User Team
  // Note: We don't generate the roster here (user drafts it), but we set the division
  const userTeam: LeagueTeam = {
    id: 'USER_TEAM_ID',
    name: userTeamName,
    division: 6,
    strengthRating: DIVISION_CONFIG[6].base, // Starts weak
    roster: [], 
    stats: { played: 0, won: 0, lost: 0, tied: 0, points: 0, nrr: 0, runsScored: 0, oversFaced: 0, runsConceded: 0, oversBowled: 0 }
  };
  teams.push(userTeam);

  const fixtures = generateFixtures(teams);

  return {
    teams,
    fixtures,
    currentRound: 1,
    userTeamId: userTeam.id
  };
}

// Also export this for your DraftView to use
export function generateDraftPool(location: string, size: number): Player[] {
  const pool: Player[] = [];
  
  // Draft Pool Logic:
  // Since user is in Div 6, the draft pool should be slightly better than average Div 6 players
  // so they feel like "good signings" but not world beaters.
  // We'll generate mostly Div 6 quality, with a few Div 5 and one Div 4 "Marquee" player.
  
  for(let i=0; i<size; i++) {
    // 70% Div 6, 25% Div 5, 5% Div 4
    const roll = Math.random();
    let divLevel: DivisionLevel = 6;
    if (roll > 0.7) divLevel = 5;
    if (roll > 0.95) divLevel = 4;

    // Randomize roles roughly
    const roleRoll = Math.random();
    let role: PlayerRole = 'bowler';
    if (roleRoll < 0.4) role = 'batsman';
    else if (roleRoll < 0.6) role = 'all-rounder';
    else if (roleRoll < 0.7) role = 'wicketkeeper';

    pool.push(generatePlayer(divLevel, role, location));
  }
  
  return pool;
}