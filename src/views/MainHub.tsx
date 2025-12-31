import React, { useState } from 'react';
import { 
  LayoutDashboard, Users, Dumbbell, Layout, Calendar, Shield, Trophy, 
  Settings as SettingsIcon, PlayCircle, Star, ChevronUp, ChevronDown, RotateCcw 
} from 'lucide-react';
import { 
  Player, getStarRating, getOverallBatting, getOverallBowling 
} from '@/types/game';
import { GameWorld, LeagueTeam } from '@/types/league'; 

import { NextMatchWidget } from '@/components/NextMatchWidget';
import { TrainingView } from '@/components/TrainingView';
import { PlayerProfileModal } from '@/components/PlayerProfileModal';
import { LeagueTable } from '@/components/Leaguetable';
import { TeamDetailView } from '@/components/TeamDetailView';
import { useGameTime } from '@/hooks/useGameTime'; // Import the hook
import { CalendarClock, ArrowRight } from 'lucide-react'; // Add some new icons

const NAV_ITEMS = [
  { id: 'home', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'squad', label: 'Squad', icon: Users },
  { id: 'training', label: 'Training', icon: Dumbbell },
  { id: 'pitch', label: 'Pitch', icon: Layout },
  { id: 'fixtures', label: 'Fixtures', icon: Calendar },
  { id: 'club', label: 'Club', icon: Shield },
  { id: 'league', label: 'League', icon: Trophy },
  { id: 'settings', label: 'Settings', icon: SettingsIcon },
];

interface MainHubProps {
  clubName: string;
  squad: Player[];
  gameWorld: GameWorld | null;
  onStartMatch: () => void;
  onNewGame: () => void;
}

export function MainHub({ clubName, squad, gameWorld, onStartMatch, onNewGame }: MainHubProps) {
  const [activeTab, setActiveTab] = useState('home');
  const [viewingPlayer, setViewingPlayer] = useState<Player | null>(null);
  
  const [viewingTeam, setViewingTeam] = useState<LeagueTeam | null>(null);

  const [sortField, setSortField] = useState<'name' | 'age' | 'ability' | 'role'>('ability');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  // --- HELPERS ---

  // NEW: Centralized handler for clicking ANY team (Widget or Table)
  const handleTeamClick = (team: LeagueTeam, switchTab: boolean = false) => {
    // If we click OUR OWN team, we must inject the current 'squad' state
    // because the gameWorld object has an empty roster for us (from generation time)
    if (gameWorld && team.id === gameWorld.userTeamId) {
       setViewingTeam({ ...team, roster: squad });
    } else {
       setViewingTeam(team);
    }

    if (switchTab) {
      setActiveTab('league');
    }
  };

  const getCurrentAbilityValue = (player: Player) => {
    switch (player.role) {
      case 'batsman': return getOverallBatting(player.stats.batting);
      case 'bowler': return getOverallBowling(player.stats.bowling);
      case 'wicketkeeper': return player.stats.fielding.wicketkeeping;
      case 'all-rounder': return (getOverallBatting(player.stats.batting) + getOverallBowling(player.stats.bowling)) / 2;
      default: return 50;
    }
  };

  const handleSort = (field: 'name' | 'age' | 'ability' | 'role') => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const getExtendedRoleLabel = (player: Player) => {
    const baseRole = player.role.replace('-', ' ');
    if (player.role === 'bowler' || player.role === 'all-rounder') {
      const arm = player.bowlingHand === 'right' ? 'R' : 'L';
      let styleCode = '';
      switch (player.bowlingStyle) {
        case 'fast': styleCode = 'F'; break;
        case 'medium': styleCode = 'M'; break;
        case 'off-spin': styleCode = 'OS'; break;
        case 'leg-spin': styleCode = 'LS'; break;
        default: return baseRole;
      }
      return `${baseRole} (${arm}${styleCode})`;
    }
    return baseRole;
  };

  const SortIcon = ({ field }: { field: string }) => {
    if (sortField !== field) return null;
    return sortDirection === 'asc' ? <ChevronUp className="w-3 h-3 ml-1 inline" /> : <ChevronDown className="w-3 h-3 ml-1 inline" />;
  };

  // --- WIDGET DATA PREP ---
  const userDivision = gameWorld?.teams.find(t => t.id === gameWorld.userTeamId)?.division || 6;
  const widgetTeams = gameWorld?.teams
    .filter(t => t.division === userDivision)
    .sort((a, b) => {
        if (a.stats.points !== b.stats.points) return b.stats.points - a.stats.points;
        if (a.stats.won !== b.stats.won) return b.stats.won - a.stats.won;
        return b.stats.nrr - a.stats.nrr;
    }) || [];

  return (
    <div className="flex h-screen bg-[#0a0a0a] text-cream overflow-hidden">
      
      {/* SIDEBAR */}
      <aside className="w-64 bg-card border-r border-border flex flex-col">
        <div className="p-6 border-b border-border flex flex-col items-center gap-2">
          <div className="w-16 h-16 bg-gold/10 rounded-2xl border border-gold/30 flex items-center justify-center">
             <Shield className="w-10 h-10 text-gold" />
          </div>
          <h1 className="font-display text-xl text-cream tracking-tight uppercase">{clubName}</h1>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setViewingTeam(null);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all group ${
                activeTab === item.id 
                ? 'bg-gold text-black shadow-lg shadow-gold/10' 
                : 'text-muted-foreground hover:bg-white/5 hover:text-cream'
              }`}
            >
              <item.icon className={`w-5 h-5 ${activeTab === item.id ? 'text-black' : 'group-hover:text-gold'}`} />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-border bg-black/20 space-y-3">
          <button 
            onClick={onStartMatch}
            className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-500 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-green-900/20 group"
          >
            <PlayCircle className="w-5 h-5 group-hover:scale-110 transition-transform" />
            PLAY MATCH
          </button>
          
          <button 
            onClick={onNewGame}
            className="w-full flex items-center justify-center gap-2 text-red-500/80 hover:text-red-400 hover:bg-red-500/10 font-medium py-3 rounded-xl transition-all border border-transparent hover:border-red-500/20 text-xs uppercase tracking-widest"
          >
            <RotateCcw className="w-4 h-4" />
            New Career
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        
        {viewingPlayer && (
            <PlayerProfileModal 
              player={viewingPlayer} 
              onClose={() => setViewingPlayer(null)} 
            />
        )}

        <header className="h-20 border-b border-border bg-card/30 backdrop-blur-md flex items-center justify-between px-10">
          <h2 className="text-2xl font-display uppercase tracking-widest text-gold">
            {viewingTeam ? 'Team Profile' : activeTab}
          </h2>
          <div className="text-right">
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Season 1</p>
            <p className="text-xs font-mono text-cream">Round {gameWorld?.currentRound || 0}</p>
          </div>
        </header>

        <section className="flex-1 p-10 overflow-y-auto bg-gradient-to-br from-[#0f0f0f] to-black">
          
          {/* HOME TAB */}
          {activeTab === 'home' && (
            <div className="grid grid-cols-12 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="col-span-8 space-y-8">
                <div className="h-64 bg-card/60 border border-border rounded-3xl overflow-hidden shadow-xl hover:border-gold/30 transition-all">
                   <NextMatchWidget 
                      opponent="Lords CC" 
                      venue="The Village Green" 
                      matchType="T20 League" 
                   />
                </div>
                <div className="h-96 bg-card/60 border border-border rounded-3xl p-8 flex items-center justify-center border-dashed">
                   <p className="text-muted-foreground font-mono text-xs uppercase italic tracking-widest">Squad Status / Activity Feed Area</p>
                </div>
              </div>
              
              {/* LEAGUE WIDGET */}
              <div className="col-span-4">
                <div className="bg-card/60 border border-border rounded-3xl p-6 overflow-hidden flex flex-col h-full min-h-[500px]">
                   <div className="flex justify-between items-end mb-4">
                      <h4 className="text-lg font-display text-gold uppercase tracking-widest">Division {userDivision}</h4>
                      <button onClick={() => setActiveTab('league')} className="text-[10px] uppercase tracking-widest text-muted-foreground hover:text-cream">View All</button>
                   </div>
                   
                   {gameWorld ? (
                      <div className="flex-1 overflow-y-auto pr-2">
                         <table className="w-full text-left border-collapse">
                            <thead>
                               <tr className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest border-b border-white/10">
                                  <th className="py-2 pl-2 w-8">#</th>
                                  <th className="py-2">Club</th>
                                  <th className="py-2 text-center w-8">P</th>
                                  <th className="py-2 text-center w-8">W</th>
                                  <th className="py-2 text-center w-8">L</th>
                                  <th className="py-2 text-center w-8">T</th>
                                  <th className="py-2 text-center w-8">Pts</th>
                               </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                               {widgetTeams.map((team, i) => (
                                  <tr 
                                    key={team.id} 
                                    // UPDATED: Use the new handler with switchTab=true
                                    onClick={() => handleTeamClick(team, true)}
                                    className={`group cursor-pointer hover:bg-white/5 transition-colors ${team.id === gameWorld.userTeamId ? 'bg-gold/5' : ''}`}
                                  >
                                     <td className={`py-3 pl-2 text-xs font-mono ${i === 0 ? 'text-green-400' : 'text-muted-foreground'}`}>{i + 1}</td>
                                     <td className="py-3">
                                        <span className={`font-display text-sm group-hover:text-gold transition-colors ${team.id === gameWorld.userTeamId ? 'text-gold' : 'text-cream'}`}>
                                           {team.name}
                                        </span>
                                     </td>
                                     <td className="py-3 text-center text-xs font-mono text-muted-foreground">{team.stats.played}</td>
                                     <td className="py-3 text-center text-xs font-mono text-cream">{team.stats.won}</td>
                                     <td className="py-3 text-center text-xs font-mono text-muted-foreground">{team.stats.lost}</td>
                                     <td className="py-3 text-center text-xs font-mono text-muted-foreground">{team.stats.tied}</td>
                                     <td className="py-3 text-center text-sm font-mono font-bold text-gold">{team.stats.points}</td>
                                  </tr>
                               ))}
                            </tbody>
                         </table>
                      </div>
                   ) : (
                      <p className="text-muted-foreground text-sm">League data loading...</p>
                   )}
                </div>
              </div>
            </div>
          )}

          {/* SQUAD TAB */}
          {activeTab === 'squad' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-4">
               <div className="bg-card/40 border border-border rounded-2xl overflow-hidden shadow-2xl">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-white/5 border-b border-border text-gold font-bold uppercase tracking-widest text-[9px]">
                                <th className="px-6 py-3 cursor-pointer" onClick={() => handleSort('name')}>Player Name <SortIcon field="name" /></th>
                                <th className="px-6 py-3 cursor-pointer" onClick={() => handleSort('role')}>Role & Style <SortIcon field="role" /></th>
                                <th className="px-6 py-3 text-center cursor-pointer" onClick={() => handleSort('age')}>Age <SortIcon field="age" /></th>
                                <th className="px-6 py-3 cursor-pointer" onClick={() => handleSort('ability')}>Current Ability <SortIcon field="ability" /></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/20">
                            {[...squad].sort((a, b) => {
                                let comparison = 0;
                                if (sortField === 'ability') {
                                    const valA = getCurrentAbilityValue(a);
                                    const valB = getCurrentAbilityValue(b);
                                    if (valA !== valB) comparison = valA - valB;
                                    else if (a.age !== b.age) comparison = a.age - b.age;
                                    else comparison = a.role.localeCompare(b.role);
                                } else if (sortField === 'age') comparison = a.age - b.age;
                                else if (sortField === 'role') comparison = a.role.localeCompare(b.role);
                                else comparison = a.name.localeCompare(b.name);
                                return sortDirection === 'asc' ? comparison : -comparison;
                            }).map((player) => (
                                <tr key={player.id} className="hover:bg-gold/5 transition-colors group">
                                    <td className="px-6 py-2.5">
                                        <button onClick={() => setViewingPlayer(player)} className="font-display text-base text-cream group-hover:text-gold transition-colors">{player.name}</button>
                                    </td>
                                    <td className="px-6 py-2.5"><span className="text-[10px] font-bold text-muted-foreground uppercase">{getExtendedRoleLabel(player)}</span></td>
                                    <td className="px-6 py-2.5 text-center font-mono text-xs text-muted-foreground">{player.age}</td>
                                    <td className="px-6 py-2.5">
                                      <div className="flex gap-0.5">
                                          {[1, 2, 3, 4, 5].map((s) => (
                                              <Star key={s} className={`w-2.5 h-2.5 ${s <= getStarRating(getCurrentAbilityValue(player)) ? "fill-gold text-gold" : "text-muted-foreground/10"}`} />
                                          ))}
                                      </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
          )}

          {/* TRAINING TAB */}
          {activeTab === 'training' && (
             <TrainingView 
                squad={squad} 
                matchCount={0} 
                onPlayerClick={setViewingPlayer} 
             />
          )}

          {/* LEAGUE TAB */}
          {activeTab === 'league' && (
             <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
               {viewingTeam ? (
                  <TeamDetailView 
                    team={viewingTeam} 
                    onBack={() => setViewingTeam(null)}
                    onPlayerClick={setViewingPlayer}
                  />
               ) : (
                  <>
                    <div className="mb-8">
                      <h3 className="text-3xl font-display text-cream tracking-tighter uppercase mb-2">League Standings</h3>
                      <p className="text-muted-foreground text-xs uppercase tracking-widest font-mono">
                        Season 1 • Round {gameWorld?.currentRound || 1} of 18
                      </p>
                    </div>

                    {gameWorld ? (
                      <LeagueTable 
                        teams={gameWorld.teams} 
                        userTeamId={gameWorld.userTeamId} 
                        // UPDATED: Use the new handler (switchTab=false because we are already here)
                        onTeamClick={(team) => handleTeamClick(team, false)}
                      />
                    ) : (
                      <div className="p-10 text-center border border-dashed border-border rounded-xl">
                        <p className="text-muted-foreground">League data not available.</p>
                      </div>
                    )}
                  </>
               )}
             </div>
          )}

          {(activeTab !== 'home' && activeTab !== 'squad' && activeTab !== 'training' && activeTab !== 'league') && (
             <div className="flex flex-col items-center justify-center h-full opacity-30">
               <p className="text-2xl font-display uppercase tracking-widest">{activeTab} Area Under Construction</p>
             </div>
          )}

        </section>
      </main>
    </div>
  );
}