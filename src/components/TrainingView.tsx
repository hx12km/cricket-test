import React, { useState, useMemo } from 'react';
import { 
  Dumbbell, Zap, Coffee, Calendar, Activity, TrendingUp, 
  ChevronDown, ChevronUp, UserRound, Sword, Target, Star, CheckCircle2 
} from 'lucide-react';
import { Player, getStarRating } from '@/types/game';

// --- HELPER: STAR RATING ---
function StarRating({ rating, size = "w-3 h-3" }: { rating: number, size?: string }) {
  return (
    <div className="flex gap-0.5 justify-center">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star 
          key={s} 
          className={`${size} ${s <= rating ? "fill-gold text-gold" : "text-muted-foreground/10"}`} 
        />
      ))}
    </div>
  );
}

// --- HELPER: COACH CARD ---
function CoachCard({ role, name, stars, specialty, icon: Icon, isActive, assignedPlayer, onClick }: any) {
  return (
    <button 
      onClick={onClick}
      className={`w-full text-left bg-card/40 border rounded-3xl p-6 relative overflow-hidden transition-all shadow-xl group ${
        isActive ? 'border-gold ring-1 ring-gold/50 bg-gold/5 scale-[1.02]' : 'border-border hover:border-gold/30'
      }`}
    >
      <div className={`absolute top-0 right-0 p-4 transition-opacity ${isActive ? 'opacity-30' : 'opacity-10 group-hover:opacity-20'}`}>
        <Icon className="w-16 h-16 text-gold" />
      </div>
      <p className="text-[10px] font-mono text-gold uppercase tracking-widest mb-1">{role} Coach</p>
      <h5 className="text-xl font-display text-cream uppercase mb-1">{name}</h5>
      
      <p className="text-[9px] font-mono uppercase mb-3 min-h-[12px]">
        {assignedPlayer ? (
            <span className="text-gold flex items-center gap-1"><Activity className="w-3 h-3" /> Training: {assignedPlayer.name}</span>
        ) : (
            <span className="text-muted-foreground italic opacity-50">No player assigned</span>
        )}
      </p>

      <div className="mb-4 flex justify-start"><StarRating rating={stars} size="w-3.5 h-3.5" /></div>
      <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border transition-colors ${
        isActive ? 'bg-gold text-black border-gold' : 'bg-gold/10 border-gold/20 text-gold'
      }`}>
        <Zap className="w-3 h-3" />
        <span className="text-[9px] font-bold uppercase tracking-tighter">Specialty: {specialty}</span>
      </div>
    </button>
  );
}

interface TrainingViewProps {
  squad: Player[];
  matchCount?: number;
  onPlayerClick: (player: Player) => void;
}

type Intensity = 'Low' | 'Average' | 'High';
type SubTab = 'schedule' | 'focus';
type CoachRole = 'Batting' | 'Bowling' | 'Fielding';

export function TrainingView({ squad, matchCount = 0, onPlayerClick }: TrainingViewProps) {
  const [activeSubTab, setActiveSubTab] = useState<SubTab>('schedule');
  const [selectedCoachRole, setSelectedCoachRole] = useState<CoachRole | null>(null);
  
  // Sorting States
  const [schedSort, setSchedSort] = useState({ field: 'name', dir: 'asc' });
  const [focusSort, setFocusSort] = useState({ field: 'name', dir: 'asc' });

  // Schedule States
  const [globalIntensity, setGlobalIntensity] = useState<Intensity>('Average');
  const [playerIntensities, setPlayerIntensities] = useState<Record<string, Intensity>>(
    Object.fromEntries(squad.map(p => [p.id, 'Average']))
  );

  // Focus Assignments
  const [coachAssignments, setCoachAssignments] = useState<Record<CoachRole, string | null>>({
    Batting: null, Bowling: null, Fielding: null
  });

  const [trainingAssignments, setTrainingAssignments] = useState<Record<string, { drill: string, intensity: Intensity }>>(
    Object.fromEntries(squad.map(p => [p.id, { drill: 'Standard', intensity: 'Average' }]))
  );

  const DRILLS = {
    Batting: ['Attacking', 'Defending', 'vs Pace', 'vs Spin', 'Stamina', 'Risk Taking'],
    Bowling: ['Accuracy', 'Consistency', 'Aggressive', 'Defensive', 'Stamina'],
    Fielding: ['Reflexes', 'Catching', 'Agility', 'Speed', 'Throw Power', 'Throw Accuracy']
  };

  // --- LOGIC ---

  const handleSetTeamIntensity = () => {
    const newIntensities = Object.fromEntries(
      squad.map(p => [p.id, globalIntensity])
    );
    setPlayerIntensities(newIntensities);
  };

  const handleToggleActive = (playerId: string) => {
    if (!selectedCoachRole) return;
    setCoachAssignments(prev => ({
      ...prev,
      [selectedCoachRole]: prev[selectedCoachRole] === playerId ? null : playerId
    }));
  };

  const handleSort = (tab: 'sched' | 'focus', field: string) => {
    const setter = tab === 'sched' ? setSchedSort : setFocusSort;
    const current = tab === 'sched' ? schedSort : focusSort;
    setter({ field, dir: current.field === field && current.dir === 'asc' ? 'desc' : 'asc' });
  };

  const getNestedValue = (obj: any, path: string) => {
    if (path === 'assign.active') return Object.values(coachAssignments).includes(obj.id) ? 1 : 0;
    if (path === 'fitness') return (obj as any).fitness ?? 100;
    if (path === 'form') return (obj as any).form ?? 0;
    return path.split('.').reduce((acc, part) => acc && acc[part], obj);
  };

  const sortedPlayers = useMemo(() => {
    const activeSort = activeSubTab === 'schedule' ? schedSort : focusSort;
    return [...squad].sort((a, b) => {
      let valA = getNestedValue(a, activeSort.field) ?? (a as any)[activeSort.field];
      let valB = getNestedValue(b, activeSort.field) ?? (b as any)[activeSort.field];
      if (typeof valA === 'string') return activeSort.dir === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
      return activeSort.dir === 'asc' ? (valA as number) - (valB as number) : (valB as number) - (valA as number);
    });
  }, [squad, schedSort, focusSort, activeSubTab, coachAssignments]);

  const SortableHeader = ({ label, field, tab, center }: any) => {
    const activeSort = tab === 'sched' ? schedSort : focusSort;
    const isActive = activeSort.field === field;
    return (
      <th className={`px-3 py-4 cursor-pointer hover:bg-white/5 transition-colors group ${center ? 'text-center' : ''}`} onClick={() => handleSort(tab, field)}>
        <div className={`flex items-center gap-1 ${center ? 'justify-center' : ''}`}>
          <span className={`text-[10px] uppercase font-bold tracking-wider ${isActive ? 'text-gold' : 'text-muted-foreground'}`}>{label}</span>
          {isActive ? (activeSort.dir === 'asc' ? <ChevronUp className="w-3 h-3 text-gold" /> : <ChevronDown className="w-3 h-3 text-gold" />) : <ChevronDown className="w-3 h-3 text-muted-foreground/20 opacity-0 group-hover:opacity-100" />}
        </div>
      </th>
    );
  };

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const scheduleCalendar = {
    Low: ['Nets', 'Rest', 'Rest', 'Nets', 'Rest', 'Match', 'Rest'],
    Average: ['Nets', 'Rest', 'Nets', 'Rest', 'Nets', 'Match', 'Rest'],
    High: ['Nets', 'Nets', 'Rest', 'Nets', 'Nets', 'Match', 'Rest'],
  };

  return (
    <div className="animate-in fade-in duration-500 space-y-6">
      {/* NAVIGATION */}
      <div className="flex gap-8 border-b border-border pb-px">
        <button onClick={() => setActiveSubTab('schedule')} className={`pb-4 text-xs font-bold uppercase tracking-widest transition-all relative ${activeSubTab === 'schedule' ? 'text-gold' : 'text-muted-foreground hover:text-cream'}`}>
          Team Schedule {activeSubTab === 'schedule' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-gold" />}
        </button>
        <button onClick={() => setActiveSubTab('focus')} className={`pb-4 text-xs font-bold uppercase tracking-widest transition-all relative ${activeSubTab === 'focus' ? 'text-gold' : 'text-muted-foreground hover:text-cream'}`}>
          Individual Focus {activeSubTab === 'focus' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-gold" />}
        </button>
      </div>

      {/* --- TAB 1: TEAM SCHEDULE --- */}
      {activeSubTab === 'schedule' && (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="flex justify-between items-center border-b border-border pb-6">
            <div><h3 className="text-3xl font-display text-cream uppercase tracking-tighter">Training Center</h3></div>
            
            <div className="flex items-center gap-4">
              <div className="flex bg-black/40 p-1 rounded-xl border border-border">
                {(['Low', 'Average', 'High'] as Intensity[]).map((level) => (
                  <button key={level} onClick={() => setGlobalIntensity(level)} className={`px-6 py-2 rounded-lg text-xs font-bold transition-all ${globalIntensity === level ? 'bg-gold text-black shadow-lg' : 'text-muted-foreground hover:text-cream'}`}>{level}</button>
                ))}
              </div>
              <button 
                onClick={handleSetTeamIntensity}
                className="px-4 py-2 bg-gold/10 border border-gold/20 rounded-xl text-[10px] font-bold uppercase text-gold hover:bg-gold hover:text-black transition-all"
              >
                Set Team Intensity
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-4">
            {days.map((day, index) => {
              const activity = scheduleCalendar[globalIntensity][index];
              const isMatch = activity === 'Match';
              const isRest = activity === 'Rest';
              return (
                <div key={day} className="flex flex-col gap-2 text-center">
                  <span className="text-[10px] font-mono text-muted-foreground uppercase">{day}</span>
                  <div className={`h-32 rounded-2xl border flex flex-col items-center justify-center gap-3 transition-all ${isMatch ? 'bg-red-500/10 border-red-500/30' : isRest ? 'bg-blue-500/5 border-blue-500/20 opacity-50' : 'bg-gold/5 border-gold/20 shadow-inner'}`}>
                    {isMatch ? <Zap className="w-5 h-5 text-red-500" /> : isRest ? <Coffee className="w-5 h-5 text-blue-400" /> : <Dumbbell className="w-5 h-5 text-gold" />}
                    <span className={`text-[10px] font-bold uppercase tracking-widest ${isMatch ? 'text-red-500' : isRest ? 'text-blue-400' : 'text-gold'}`}>{activity}</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="space-y-4">
            <h4 className="text-sm font-display uppercase tracking-widest text-gold">Squad Physical Report</h4>
            <div className="bg-card/40 border border-border rounded-2xl overflow-hidden shadow-2xl">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-white/5 border-b border-border text-[9px] font-bold uppercase tracking-widest">
                    <SortableHeader label="Player" field="name" tab="sched" />
                    <SortableHeader label="Role" field="role" tab="sched" />
                    <SortableHeader label="Fitness" field="fitness" tab="sched" />
                    <SortableHeader label="Match Form" field="form" tab="sched" center />
                    <th className="px-6 py-4 text-muted-foreground text-center">Intensity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/20">
                  {sortedPlayers.map((player) => (
                    <tr key={player.id} className="hover:bg-white/5 transition-colors group">
                      <td className="px-6 py-4 font-display text-sm uppercase text-cream">{player.name}</td>
                      <td className="px-6 py-4 text-[9px] font-mono text-muted-foreground uppercase">{player.role}</td>
                      <td className="px-6 py-4 w-40">
                        <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                          <div 
                            className={`h-full transition-all duration-500 ${
                              ((player as any).fitness ?? 100) > 80 ? 'bg-green-500' : 
                              ((player as any).fitness ?? 100) > 50 ? 'bg-yellow-500' : 'bg-red-500'
                            }`} 
                            style={{ width: `${(player as any).fitness ?? 100}%` }} 
                          />
                        </div>
                      </td>
                      <td className="px-6 py-4 w-40">
                        <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-green-500 opacity-50 transition-all duration-500" 
                            style={{ width: `${(player as any).form ?? 0}%` }} 
                          />
                        </div>
                      </td>
                      
                      <td className="px-6 py-4">
                        <div className="flex bg-black/40 p-0.5 rounded-lg border border-border w-fit mx-auto">
                          {(['Low', 'Average', 'High'] as Intensity[]).map((level) => (
                            <button
                              key={level}
                              onClick={() => setPlayerIntensities({ ...playerIntensities, [player.id]: level })}
                              className={`px-3 py-1 rounded-md text-[9px] font-bold transition-all ${
                                playerIntensities[player.id] === level 
                                  ? 'bg-gold text-black shadow-sm' 
                                  : 'text-muted-foreground hover:text-cream'
                              }`}
                            >
                              {level}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* --- TAB 2: INDIVIDUAL FOCUS --- */}
      {activeSubTab === 'focus' && (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div>
            <h4 className="text-sm font-display uppercase tracking-widest text-gold mb-6">Department Management</h4>
            <div className="grid grid-cols-3 gap-6">
              {(['Batting', 'Bowling', 'Fielding'] as const).map(role => (
                <CoachCard 
                  key={role} role={role} 
                  name={role === 'Batting' ? "David Gower" : role === 'Bowling' ? "Wasim Akram" : "Jonty Rhodes"} 
                  stars={role === 'Batting' ? 4 : 5} 
                  specialty={role === 'Batting' ? "vs Spin" : role === 'Bowling' ? "Accuracy" : "Reflexes"} 
                  icon={role === 'Batting' ? Sword : role === 'Bowling' ? Target : UserRound} 
                  isActive={selectedCoachRole === role} 
                  assignedPlayer={squad.find(p => p.id === coachAssignments[role])}
                  // TOGGLE LOGIC: Clicking again set to null
                  onClick={() => setSelectedCoachRole(current => current === role ? null : role)} 
                />
              ))}
            </div>
          </div>

          {selectedCoachRole ? (
            <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
              <div className="flex justify-between items-center px-1">
                <h4 className="text-sm font-display uppercase tracking-widest text-gold">{selectedCoachRole} Training Roster</h4>
                <button onClick={() => setSelectedCoachRole(null)} className="text-[10px] text-muted-foreground hover:text-cream uppercase underline font-mono">Close Table</button>
              </div>
              <div className="bg-card/40 border border-border rounded-2xl overflow-hidden shadow-2xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-white/5 border-b border-border">
                        <SortableHeader label="Active" field="assign.active" tab="focus" center />
                        <SortableHeader label="Player" field="name" tab="focus" />
                        <SortableHeader label="Role" field="role" tab="focus" />
                        <th className="px-3 py-4 text-[10px] font-bold text-muted-foreground uppercase">Assign Drill</th>
                        <SortableHeader label="Age" field="age" tab="focus" center />
                        <SortableHeader label="Pot" field="potential" tab="focus" center />
                        {selectedCoachRole === 'Batting' && DRILLS.Batting.map(stat => <SortableHeader key={stat} label={stat} field={`stats.batting.${stat === 'Risk Taking' ? 'riskTaking' : stat === 'vs Pace' ? 'vsPace' : stat === 'vs Spin' ? 'vsSpin' : stat.toLowerCase()}`} tab="focus" center />)}
                        {selectedCoachRole === 'Bowling' && DRILLS.Bowling.map(stat => <SortableHeader key={stat} label={stat} field={`stats.bowling.${stat.toLowerCase()}`} tab="focus" center />)}
                        {selectedCoachRole === 'Fielding' && DRILLS.Fielding.map(stat => <SortableHeader key={stat} label={stat} field={`stats.fielding.${stat === 'Throw Power' ? 'throwPower' : stat === 'Throw Accuracy' ? 'throwAccuracy' : stat.toLowerCase()}`} tab="focus" center />)}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/20">
                      {sortedPlayers.map((player) => {
                        const isThisCoach = coachAssignments[selectedCoachRole] === player.id;
                        const busyElse = Object.entries(coachAssignments).some(([r, id]) => r !== selectedCoachRole && id === player.id);
                        const details = trainingAssignments[player.id];

                        return (
                          <tr key={player.id} className={`transition-colors group ${isThisCoach ? 'bg-gold/[0.05]' : busyElse ? 'opacity-30 grayscale' : 'hover:bg-white/5'}`}>
                            <td className="px-3 py-4 text-center">
                                <button disabled={busyElse} onClick={() => handleToggleActive(player.id)} className={`transition-all ${isThisCoach ? 'text-gold' : busyElse ? 'text-muted-foreground/10 cursor-not-allowed' : 'text-muted-foreground/30 hover:text-muted-foreground'}`}>
                                    <CheckCircle2 className={`w-5 h-5 ${isThisCoach ? 'fill-gold/10' : ''}`} />
                                </button>
                            </td>
                            <td className="px-3 py-4 font-display text-sm uppercase whitespace-nowrap">{player.name}</td>
                            <td className="px-3 py-4 text-[9px] font-mono text-muted-foreground uppercase whitespace-nowrap">{player.role}</td>
                            <td className="px-3 py-4">
                                <div className="relative inline-block w-full min-w-[120px]">
                                    <select 
                                        disabled={!isThisCoach} 
                                        value={details.drill} 
                                        onChange={(e) => setTrainingAssignments(p => ({...p, [player.id]: {...details, drill: e.target.value}}))} 
                                        className={`w-full bg-zinc-950 border border-white/10 rounded-lg px-2 py-1 text-[10px] font-bold uppercase appearance-none outline-none ${isThisCoach ? 'text-gold border-gold/30' : 'text-muted-foreground opacity-50 cursor-not-allowed'}`}
                                    >
                                        <option value="Standard">Standard</option>
                                        {DRILLS[selectedCoachRole].map(drill => <option key={drill} value={drill} className="bg-zinc-950 text-gold">{drill}</option>)}
                                    </select>
                                    <ChevronDown className={`absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 pointer-events-none ${isThisCoach ? 'text-gold' : 'text-muted-foreground opacity-50'}`} />
                                </div>
                            </td>
                            <td className="px-3 py-4 text-[10px] font-mono text-muted-foreground text-center">{player.age}</td>
                            <td className="px-3 py-4 text-center"><StarRating rating={getStarRating((player as any).potential || 50)} size="w-2.5 h-2.5" /></td>
                            
                            {selectedCoachRole === 'Batting' && (
                                <>
                                    <td className="px-3 py-4 text-center"><StarRating rating={getStarRating(player.stats.batting.attacking)} size="w-2 h-2" /></td>
                                    <td className="px-3 py-4 text-center"><StarRating rating={getStarRating(player.stats.batting.defending)} size="w-2 h-2" /></td>
                                    <td className="px-3 py-4 text-center"><StarRating rating={getStarRating(player.stats.batting.vsPace)} size="w-2 h-2" /></td>
                                    <td className="px-3 py-4 text-center"><StarRating rating={getStarRating(player.stats.batting.vsSpin)} size="w-2 h-2" /></td>
                                    <td className="px-3 py-4 text-center"><StarRating rating={getStarRating(player.stats.batting.stamina)} size="w-2 h-2" /></td>
                                    <td className="px-3 py-4 text-center"><StarRating rating={getStarRating(player.stats.batting.riskTaking)} size="w-2 h-2" /></td>
                                </>
                            )}
                            {selectedCoachRole === 'Bowling' && (
                                <>
                                    <td className="px-3 py-4 text-center"><StarRating rating={getStarRating(player.stats.bowling.accuracy)} size="w-2 h-2" /></td>
                                    <td className="px-3 py-4 text-center"><StarRating rating={getStarRating(player.stats.bowling.consistency)} size="w-2 h-2" /></td>
                                    <td className="px-3 py-4 text-center"><StarRating rating={getStarRating(player.stats.bowling.aggressive)} size="w-2 h-2" /></td>
                                    <td className="px-3 py-4 text-center"><StarRating rating={getStarRating(player.stats.bowling.defensive)} size="w-2 h-2" /></td>
                                    <td className="px-3 py-4 text-center"><StarRating rating={getStarRating(player.stats.bowling.stamina)} size="w-2 h-2" /></td>
                                </>
                            )}
                            {selectedCoachRole === 'Fielding' && (
                                <>
                                    <td className="px-3 py-4 text-center"><StarRating rating={getStarRating(player.stats.fielding.reflexes)} size="w-2 h-2" /></td>
                                    <td className="px-3 py-4 text-center"><StarRating rating={getStarRating(player.stats.fielding.catching)} size="w-2 h-2" /></td>
                                    <td className="px-3 py-4 text-center"><StarRating rating={getStarRating(player.stats.fielding.agility)} size="w-2 h-2" /></td>
                                    <td className="px-3 py-4 text-center"><StarRating rating={getStarRating(player.stats.fielding.speed)} size="w-2 h-2" /></td>
                                    <td className="px-3 py-4 text-center"><StarRating rating={getStarRating(player.stats.fielding.throwPower)} size="w-2 h-2" /></td>
                                    <td className="px-3 py-4 text-center"><StarRating rating={getStarRating(player.stats.fielding.throwAccuracy)} size="w-2 h-2" /></td>
                                </>
                            )}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : (
            // BIRD'S EYE VIEW SUMMARY
            <div className="bg-card/20 border border-border rounded-3xl p-10 animate-in fade-in zoom-in-95 duration-500">
                <div className="max-w-4xl mx-auto space-y-8">
                    <div className="text-center space-y-2">
                        <h4 className="text-xl font-display text-cream uppercase tracking-tight">Individual Training Overview</h4>
                        <p className="text-xs font-mono text-muted-foreground uppercase tracking-widest">Selected Players & Drills</p>
                    </div>

                    <div className="grid grid-cols-3 gap-6">
                        {(['Batting', 'Bowling', 'Fielding'] as CoachRole[]).map(role => {
                            const playerId = coachAssignments[role];
                            const player = squad.find(p => p.id === playerId);
                            const drill = playerId ? trainingAssignments[playerId]?.drill : null;

                            return (
                                <div key={role} className="bg-black/40 border border-border/50 rounded-2xl p-6 space-y-4">
                                    <div className="flex justify-between items-center border-b border-border/20 pb-3">
                                        <span className="text-[10px] font-mono text-gold uppercase">{role}</span>
                                        {playerId && <Activity className="w-3 h-3 text-gold animate-pulse" />}
                                    </div>

                                    {player ? (
                                        <div className="space-y-1">
                                            <p className="text-sm font-display text-cream uppercase leading-none">{player.name}</p>
                                            <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-tighter">Focus: {drill}</p>
                                        </div>
                                    ) : (
                                        <div className="py-2">
                                            <p className="text-[10px] font-mono text-muted-foreground/30 italic uppercase tracking-widest">Not Assigned</p>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                    
                    <div className="flex justify-center pt-4">
                         <div className="px-4 py-2 rounded-full border border-gold/10 bg-gold/5 flex items-center gap-3">
                             <div className="w-1.5 h-1.5 rounded-full bg-gold animate-pulse" />
                             <span className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">Select a coach above to modify assignments</span>
                         </div>
                    </div>
                </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}