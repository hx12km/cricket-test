import { 
  Player, 
  PlayerRole, 
  getOverallBatting, 
  getOverallBowling, 
  getPositionLabel, 
  getStarRating
} from '@/types/game';
import { Button } from './ui/button';
import { 
  CheckCircle2, 
  Circle, 
  ChevronRight, 
  Sword,     
  Target,    
  Zap,       
  UserRound, 
  Star,
  X,        
  User
} from 'lucide-react';
import { useState, useMemo } from 'react';

// --- HELPER: INDIVIDUAL STAT ROW WITH STARS ---
function StatStarRow({ label, value }: { label: string, value: number }) {
  const stars = getStarRating(value);
  return (
    <div className="flex justify-between items-center group">
      <span className="text-[10px] text-muted-foreground uppercase tracking-wider group-hover:text-cream transition-colors">
        {label}
      </span>
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((s) => (
          <Star 
            key={s} 
            className={`w-3 h-3 ${s <= stars ? "fill-gold text-gold" : "fill-transparent text-muted-foreground/20"}`} 
          />
        ))}
      </div>
    </div>
  );
}

// --- PLAYER PROFILE MODAL ---
function PlayerProfileModal({ player, onClose }: { player: Player, onClose: () => void }) {
  const [activeTab, setActiveTab] = useState<'batting' | 'bowling' | 'fielding'>('batting');

  const currentAbilityValue = (() => {
    switch (player.role) {
      case 'batsman': return getOverallBatting(player.stats.batting);
      case 'bowler': return getOverallBowling(player.stats.bowling);
      case 'wicketkeeper': return player.stats.fielding.wicketkeeping;
      case 'all-rounder': return (getOverallBatting(player.stats.batting) + getOverallBowling(player.stats.bowling)) / 2;
      default: return 50;
    }
  })();

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-card border border-border w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
        
        <div className="relative p-8 bg-gradient-to-br from-gold/10 to-transparent border-b border-border">
          <button onClick={onClose} className="absolute top-6 right-6 p-2 rounded-full hover:bg-white/10 transition-colors">
            <X className="w-6 h-6 text-muted-foreground" />
          </button>
          
          <div className="flex flex-col md:flex-row gap-6 items-start">
            <div className="p-6 rounded-2xl bg-gold/5 border border-gold/20 flex items-center justify-center">
              <User className="w-12 h-12 text-gold" />
            </div>
            <div className="space-y-2">
              <h2 className="text-4xl font-display text-cream">{player.name}</h2>
              <p className="text-gold font-mono tracking-widest uppercase">
                {player.nationality} • {player.role.replace('-', ' ')}
              </p>
              
              <div className="mt-4 flex gap-8">
                <div className="space-y-1">
                  <p className="text-[10px] text-muted-foreground uppercase">Current Ability</p>
                  <div className="flex gap-0.5">
                    {[1,2,3,4,5].map(s => <Star key={s} className={`w-4 h-4 ${s <= getStarRating(currentAbilityValue) ? "fill-gold text-gold" : "text-muted-foreground/20"}`} />)}
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-tighter">Tactical Fit</p>
                  <p className="text-cream text-xs font-bold uppercase">{getPositionLabel(player.peakPosition)}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex border-b border-border bg-muted/20">
          <button onClick={() => setActiveTab('batting')} className={`flex-1 py-4 text-[10px] font-bold uppercase tracking-widest transition-all ${activeTab === 'batting' ? 'text-gold border-b-2 border-gold bg-gold/5' : 'text-muted-foreground hover:text-cream'}`}>Batting</button>
          <button onClick={() => setActiveTab('bowling')} className={`flex-1 py-4 text-[10px] font-bold uppercase tracking-widest transition-all ${activeTab === 'bowling' ? 'text-gold border-b-2 border-gold bg-gold/5' : 'text-muted-foreground hover:text-cream'}`}>Bowling</button>
          <button onClick={() => setActiveTab('fielding')} className={`flex-1 py-4 text-[10px] font-bold uppercase tracking-widest transition-all ${activeTab === 'fielding' ? 'text-gold border-b-2 border-gold bg-gold/5' : 'text-muted-foreground hover:text-cream'}`}>Fielding & Physical</button>
        </div>

        <div className="p-8 h-[400px] overflow-y-auto bg-card/50">
          {activeTab === 'batting' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-300 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4">
                <div className="space-y-4">
                  <h4 className="text-xs font-bold text-gold uppercase border-b border-gold/10 pb-2">Technical Skills</h4>
                  <StatStarRow label="Attacking" value={player.stats.batting.attacking} />
                  <StatStarRow label="Defending" value={player.stats.batting.defending} />
                  <StatStarRow label="Stamina" value={player.stats.batting.stamina} />
                </div>
                <div className="space-y-4">
                  <h4 className="text-xs font-bold text-gold uppercase border-b border-gold/10 pb-2">Specialization</h4>
                  <StatStarRow label="vs Pace" value={player.stats.batting.vsPace} />
                  <StatStarRow label="vs Spin" value={player.stats.batting.vsSpin} />
                  <StatStarRow label="Risk Taking" value={player.stats.batting.riskTaking} />
                </div>
              </div>
              <div className="pt-4 border-t border-border/40">
                <p className="text-[10px] text-muted-foreground uppercase mb-1">Handedness & Style</p>
                <p className="text-sm text-cream italic">{player.battingHand}-Handed {player.battingStyle}</p>
              </div>
            </div>
          )}

          {activeTab === 'bowling' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
              {player.bowlingStyle === 'none' ? (
                <div className="flex flex-col items-center justify-center h-[250px] space-y-4 border-2 border-dashed border-border rounded-3xl opacity-50">
                   <Target className="w-12 h-12 text-muted-foreground" />
                   <p className="text-xs uppercase font-mono">Non-Bowler</p>
                </div>
              ) : (
                <div className="space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4">
                    <div className="space-y-4">
                      <h4 className="text-xs font-bold text-gold uppercase border-b border-gold/10 pb-2">Control</h4>
                      <StatStarRow label="Accuracy" value={player.stats.bowling.accuracy} />
                      <StatStarRow label="Consistency" value={player.stats.bowling.consistency} />
                      <StatStarRow label="Stamina" value={player.stats.bowling.stamina} />
                    </div>
                    <div className="space-y-4">
                      <h4 className="text-xs font-bold text-gold uppercase border-b border-gold/10 pb-2">Intent</h4>
                      <StatStarRow label="Aggression" value={player.stats.bowling.aggressive} />
                      <StatStarRow label="Defensive" value={player.stats.bowling.defensive} />
                    </div>
                  </div>
                  <div className="pt-4 border-t border-border/40">
                    <p className="text-[10px] text-muted-foreground uppercase mb-1">Bowling Action</p>
                    <p className="text-sm text-cream font-mono uppercase tracking-widest">
                      {player.bowlingHand}-Arm {player.bowlingStyle}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'fielding' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-300 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4">
                <div className="space-y-4">
                  <h4 className="text-xs font-bold text-gold uppercase border-b border-gold/10 pb-2">Reaction & Hands</h4>
                  <StatStarRow label="Reflexes" value={player.stats.fielding.reflexes} />
                  <StatStarRow label="Catching" value={player.stats.fielding.catching} />
                  <StatStarRow label="Agility" value={player.stats.fielding.agility} />
                </div>
                <div className="space-y-4">
                  <h4 className="text-xs font-bold text-gold uppercase border-b border-gold/10 pb-2">Movement & Power</h4>
                  <StatStarRow label="Sprint Speed" value={player.stats.fielding.speed} />
                  <StatStarRow label="Throw Power" value={player.stats.fielding.throwPower} />
                  <StatStarRow label="Throw Accuracy" value={player.stats.fielding.throwAccuracy} />
                </div>
              </div>

              {(player.role === 'wicketkeeper' || player.stats.fielding.wicketkeeping > 0) && (
                <div className="pt-6 border-t border-gold/30 bg-gold/5 -mx-8 px-8 pb-6">
                  <h4 className="text-xs font-bold text-gold uppercase mb-4 flex items-center gap-2">
                    <UserRound className="w-4 h-4" /> Specialist Wicketkeeping
                  </h4>
                  <div className="max-w-xs">
                    <StatStarRow label="Glovework" value={player.stats.fielding.wicketkeeping} />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// --- MAIN DRAFT VIEW ---
interface DraftViewProps {
  pool: Player[];
  selectedSquad: Player[];
  onTogglePlayer: (player: Player) => void;
  onConfirm: () => void;
}

export function DraftView({ pool, selectedSquad, onTogglePlayer, onConfirm }: DraftViewProps) {
  const [activeFilter, setActiveFilter] = useState<PlayerRole | 'all'>('all');
  const [sortBy, setSortBy] = useState<'name' | 'age' | 'ability'>('ability');
  const [viewingPlayer, setViewingPlayer] = useState<Player | null>(null);

  const getCurrentAbilityValue = (player: Player) => {
    switch (player.role) {
      case 'batsman': return getOverallBatting(player.stats.batting);
      case 'bowler': return getOverallBowling(player.stats.bowling);
      case 'wicketkeeper': return player.stats.fielding.wicketkeeping;
      case 'all-rounder': return (getOverallBatting(player.stats.batting) + getOverallBowling(player.stats.bowling)) / 2;
      default: return 50;
    }
  };

  const getRoleIcon = (role: PlayerRole) => {
    switch (role) {
      case 'batsman': return <Sword className="w-4 h-4" />;
      case 'bowler': return <Target className="w-4 h-4" />;
      case 'all-rounder': return <Zap className="w-4 h-4" />;
      case 'wicketkeeper': return <UserRound className="w-4 h-4" />;
    }
  };

  // UPDATED: Now returns "Bowler (RF)" or "All Rounder (LOS)"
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

  const filteredPool = useMemo(() => {
    let list = activeFilter === 'all' ? [...pool] : pool.filter(p => p.role === activeFilter);
    return list.sort((a, b) => {
      if (sortBy === 'ability') {
        const starsA = getStarRating(getCurrentAbilityValue(a));
        const starsB = getStarRating(getCurrentAbilityValue(b));
        if (starsA !== starsB) return starsB - starsA;
        return a.name.localeCompare(b.name);
      }
      if (sortBy === 'age') return a.age - b.age;
      return a.name.localeCompare(b.name);
    });
  }, [pool, activeFilter, sortBy]);

  const batsCount = selectedSquad.filter(p => p.role === 'batsman' || p.role === 'all-rounder').length;
  const bowlsCount = selectedSquad.filter(p => p.role === 'bowler' || p.role === 'all-rounder').length;
  const keepersCount = selectedSquad.filter(p => p.role === 'wicketkeeper').length;
  const isSquadValid = selectedSquad.length === 18 && batsCount >= 6 && bowlsCount >= 6 && keepersCount >= 2;

  return (
    <div className="space-y-8 animate-fade-in relative">
      {viewingPlayer && (
        <PlayerProfileModal player={viewingPlayer} onClose={() => setViewingPlayer(null)} />
      )}

      <div className="bg-card/40 backdrop-blur-md border border-border p-6 rounded-2xl sticky top-24 z-40 shadow-xl">
        <div className="flex flex-col lg:flex-row justify-between gap-6">
          <div className="space-y-4">
            <h2 className="text-3xl font-display text-cream tracking-tight">Initial Player Draft</h2>
            <div className="flex flex-wrap gap-4">
              <RequirementBadge label="Total" current={selectedSquad.length} target={18} />
              <RequirementBadge label="Batsmen" current={batsCount} target={6} />
              <RequirementBadge label="Bowlers" current={bowlsCount} target={6} />
              <RequirementBadge label="Keepers" current={keepersCount} target={2} />
            </div>
          </div>
          <Button variant={isSquadValid ? "gold" : "outline"} size="lg" disabled={!isSquadValid} onClick={onConfirm} className="px-8 py-7 text-lg group">
            Sign Squad <ChevronRight className="ml-2" />
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex bg-card/80 p-1 rounded-xl border border-border">
          {['all', 'batsman', 'bowler', 'all-rounder', 'wicketkeeper'].map((f) => (
            <button key={f} onClick={() => setActiveFilter(f as any)} className={`px-4 py-2 rounded-lg text-xs uppercase tracking-wider transition-all ${activeFilter === f ? 'bg-gold text-black font-bold' : 'text-muted-foreground hover:text-cream'}`}>{f.replace('-', ' ')}</button>
          ))}
        </div>
        <div className="flex items-center gap-3 text-sm">
          <span className="text-muted-foreground">Sort by:</span>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value as any)} className="bg-card border border-border rounded-lg px-3 py-2 text-cream outline-none">
            <option value="ability">Current Ability</option>
            <option value="name">Name</option>
            <option value="age">Age</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredPool.map(player => {
          const isSelected = selectedSquad.find(p => p.id === player.id);
          const abilityValue = getCurrentAbilityValue(player);
          return (
            <div key={player.id} className={`group relative p-5 rounded-2xl border transition-all duration-300 ${isSelected ? "border-gold bg-gold/5" : "border-border bg-card/60"}`}>
              <div className="flex justify-between items-start relative z-10">
                <div className="space-y-1">
                  <button onClick={() => setViewingPlayer(player)} className="font-display text-xl text-cream hover:text-gold hover:underline">{player.name}</button>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="p-1 rounded-md bg-muted text-muted-foreground">{getRoleIcon(player.role)}</div>
                    <p className="text-[10px] text-muted-foreground uppercase font-bold">
                      {getExtendedRoleLabel(player)} • {player.age} Yrs
                    </p>
                  </div>
                </div>
                <button onClick={() => onTogglePlayer(player)} className={`p-2 rounded-lg ${isSelected ? 'bg-gold text-black' : 'bg-muted text-muted-foreground'}`}>{isSelected ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}</button>
              </div>
              <div className="mt-6 space-y-1">
                <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Current Ability</p>
                <StarRating rating={getStarRating(abilityValue)} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function RequirementBadge({ label, current, target }: { label: string, current: number, target: number }) {
  const isMet = current >= target;
  return (
    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium ${isMet ? 'bg-green-500/10 border-green-500/50 text-green-400' : 'bg-muted text-muted-foreground'}`}>
      {isMet ? <CheckCircle2 className="w-3 h-3" /> : <div className="w-3 h-3 rounded-full border border-current opacity-30" />}
      {label}: {current}/{target}
    </div>
  );
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star key={s} className={`w-3.5 h-3.5 ${s <= rating ? "fill-gold text-gold" : "fill-transparent text-muted-foreground opacity-20"}`} />
      ))}
    </div>
  );
}