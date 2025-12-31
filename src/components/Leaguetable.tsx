import React, { useState } from 'react';
import { LeagueTeam, DivisionLevel } from '@/types/league';
import { Trophy } from 'lucide-react';

interface LeagueTableProps {
  teams: LeagueTeam[];
  userTeamId: string;
  onTeamClick: (team: LeagueTeam) => void;
}

export function LeagueTable({ teams, userTeamId, onTeamClick }: LeagueTableProps) {
  const [activeDivision, setActiveDivision] = useState<DivisionLevel>(6); 

  const divisionTeams = teams.filter(t => t.division === activeDivision);
  const sortedTeams = divisionTeams.sort((a, b) => {
    if (a.stats.points !== b.stats.points) return b.stats.points - a.stats.points;
    if (a.stats.won !== b.stats.won) return b.stats.won - a.stats.won;
    return b.stats.nrr - a.stats.nrr;
  });

  return (
    <div className="space-y-6">
      <div className="flex gap-2 overflow-x-auto pb-2">
        {[1, 2, 3, 4, 5, 6].map((div) => (
          <button
            key={div}
            onClick={() => setActiveDivision(div as DivisionLevel)}
            className={`px-6 py-3 rounded-xl text-sm font-bold uppercase tracking-wider transition-all border border-transparent ${
              activeDivision === div
                ? 'bg-gold text-black shadow-lg shadow-gold/20'
                : 'bg-card border-border text-muted-foreground hover:text-cream hover:border-gold/30'
            }`}
          >
            Division {div}
          </button>
        ))}
      </div>

      <div className="bg-card/40 border border-border rounded-2xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-white/5 border-b border-border text-gold font-bold uppercase tracking-widest text-[10px]">
                <th className="px-6 py-4 w-16 text-center">Pos</th>
                <th className="px-6 py-4">Club</th>
                <th className="px-4 py-4 text-center">P</th>
                {/* UPDATED HEADERS */}
                <th className="px-4 py-4 text-center">Wins</th>
                <th className="px-4 py-4 text-center">Loss</th>
                <th className="px-4 py-4 text-center">Ties/No Result</th>
                <th className="px-4 py-4 text-center hidden md:table-cell">NRR</th>
                <th className="px-6 py-4 text-center text-white">Pts</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/20">
              {sortedTeams.map((team, index) => {
                const isUser = team.id === userTeamId;
                let rankColor = "text-muted-foreground";
                if (index === 0) rankColor = "text-green-400 font-bold"; 
                if (index >= 8) rankColor = "text-red-400"; 

                return (
                  <tr 
                    key={team.id} 
                    onClick={() => onTeamClick(team)} 
                    className={`transition-colors cursor-pointer group ${
                      isUser ? 'bg-gold/10 hover:bg-gold/20' : 'hover:bg-white/5'
                    }`}
                  >
                    <td className={`px-6 py-3 text-center font-mono text-sm ${rankColor}`}>{index + 1}</td>
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-3">
                        {index === 0 && <Trophy className="w-4 h-4 text-gold" />}
                        <span className={`font-display text-base group-hover:underline ${isUser ? 'text-gold' : 'text-cream'}`}>
                          {team.name} {isUser && "(You)"}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center font-mono text-sm text-muted-foreground">{team.stats.played}</td>
                    
                    {/* Wins */}
                    <td className="px-4 py-3 text-center font-mono text-sm text-cream">{team.stats.won}</td>
                    {/* Loss */}
                    <td className="px-4 py-3 text-center font-mono text-sm text-muted-foreground">{team.stats.lost}</td>
                    {/* Ties/No Result */}
                    <td className="px-4 py-3 text-center font-mono text-sm text-muted-foreground">{team.stats.tied}</td>
                    
                    <td className="px-4 py-3 text-center font-mono text-sm text-muted-foreground hidden md:table-cell">
                      {team.stats.nrr > 0 ? '+' : ''}{team.stats.nrr.toFixed(2)}
                    </td>
                    <td className="px-6 py-3 text-center font-mono text-lg font-bold text-gold">{team.stats.points}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}