import { useState, useEffect } from 'react';
import { GameDate, DAYS_OF_WEEK } from '@/types/game';
import { Player } from '@/types/game';

// Helper to get next day
const getNextDay = (current: string): string => {
  const idx = DAYS_OF_WEEK.indexOf(current as any);
  if (idx === 6) return 'Monday'; // Sunday -> Monday
  return DAYS_OF_WEEK[idx + 1];
};

export const useGameTime = () => {
  // Default State: Week 1, Monday
  const [date, setDate] = useState<GameDate>({
    week: 1,
    day: 'Monday',
    season: 1,
    isMatchDay: false
  });

  // Load from Save
  useEffect(() => {
    const savedDate = localStorage.getItem('cricketGameDate');
    if (savedDate) {
      setDate(JSON.parse(savedDate));
    }
  }, []);

  // Save on Change
  useEffect(() => {
    localStorage.setItem('cricketGameDate', JSON.stringify(date));
  }, [date]);

  /**
   * CORE LOGIC: ADVANCE ONE DAY
   * This is what happens when you click "Continue"
   */
  const advanceDay = (squad: Player[], setSquad: (p: Player[]) => void) => {
    const nextDay = getNextDay(date.day);
    let nextWeek = date.week;
    
    // If we just finished Sunday, move to next week
    if (date.day === 'Sunday') {
      nextWeek += 1;
    }

    // --- DAILY PROCESSING ---
    
    // 1. STAMINA RECOVERY
    // Players recover stamina on non-match days
    // Monday-Friday: Moderate recovery. Sunday: High recovery.
    const recoveryRate = date.day === 'Sunday' ? 15 : 5;
    
    const updatedSquad = squad.map(p => {
      // Create copy to update stats
      const newStats = { ...p.stats };
      
      // Recover Bowling Stamina (Cap at 100)
      newStats.bowling.stamina = Math.min(100, newStats.bowling.stamina + recoveryRate);
      
      // Recover Batting Stamina
      newStats.batting.stamina = Math.min(100, newStats.batting.stamina + recoveryRate);

      return { ...p, stats: newStats };
    });

    setSquad(updatedSquad);

    // --- SET NEW DATE ---
    setDate({
      season: date.season,
      week: nextWeek,
      day: nextDay as any,
      isMatchDay: nextDay === 'Saturday' // Saturday is always Gameday
    });
  };

  return {
    date,
    advanceDay
  };
};