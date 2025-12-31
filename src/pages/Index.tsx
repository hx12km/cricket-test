import { useState, useCallback, useEffect } from 'react';
import { GameHeader } from '@/components/GameHeader';
import { SquadView } from '@/components/SquadView';
import { BattingOrder } from '@/components/BattingOrder';
import { BowlerSelection } from '@/components/BowlerSelection';
import { LiveMatch } from '@/components/LiveMatch';
import { MatchSummary } from '@/components/MatchSummary';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { DraftView } from '@/components/DraftView';
import { MainHub } from '@/views/MainHub'; 

import { opponents, venues } from '@/data/initialSquad'; // You can eventually remove opponents from here
import { useMatchSimulation } from '@/hooks/useMatchSimulation';
import { Match, Innings, Player } from '@/types/game';
import { GameWorld } from '@/types/league'; // NEW IMPORT
import { initializeWorld, generateDraftPool } from '@/utils/leaguegenerator'; // NEW IMPORT
import { Play, RotateCcw, ChevronRight, ChevronLeft, Shield, Trophy, Target, Star, Crown } from 'lucide-react';
import { toast } from '@/hooks/use-toast';


type GamePhase = 'welcome' | 'setup' | 'draft' | 'hub' | 'squad' | 'batting' | 'bowling' | 'match' | 'innings-break' | 'summary';

interface ClubDetails {
  name: string;
  location: string;
  groundName: string;
  managerName: string;
  funds: number;
  reputation: number;
  badge: string; 
}

const Index = () => {
  const [squad, setSquad] = useState<Player[]>([]);
  const [selectedSquad, setSelectedSquad] = useState<string[]>([]);
  const [battingOrder, setBattingOrder] = useState<string[]>([]);
  const [bowlers, setBowlers] = useState<string[]>([]);
  const [phase, setPhase] = useState<GamePhase>('welcome');
  const [currentMatch, setCurrentMatch] = useState<Match | null>(null);
  const [completedInnings, setCompletedInnings] = useState<Innings[]>([]);
  const [matchCount, setMatchCount] = useState(0);
  const [clubDetails, setClubDetails] = useState<ClubDetails | null>(null);

  // NEW: The Game World State (Holds all 60 teams)
  const [gameWorld, setGameWorld] = useState<GameWorld | null>(null);

  const [draftPool, setDraftPool] = useState<Player[]>([]);

  const [tempName, setTempName] = useState("");
  const [tempLocation, setTempLocation] = useState("");
  const [tempGround, setTempGround] = useState("");
  const [tempManager, setTempManager] = useState("");
  const [tempBadge, setTempBadge] = useState("Shield");

  const {
    currentInnings,
    simulationMode,
    setSimulationMode,
    currentInningsNumber,
    firstInningsResult,
    startInnings,
    advanceSimulation,
    completeFirstInnings,
    resetSimulation,
  } = useMatchSimulation();

  // LOAD SAVE DATA
  useEffect(() => {
    const savedClub = localStorage.getItem('cricketClubSave');
    const savedSquad = localStorage.getItem('cricketSquadSave');
    const savedWorld = localStorage.getItem('cricketWorldSave'); // NEW

    if (savedClub && savedSquad) {
      setClubDetails(JSON.parse(savedClub));
      setSquad(JSON.parse(savedSquad));
      if (savedWorld) setGameWorld(JSON.parse(savedWorld)); // NEW
      setPhase('hub');
    }
  }, []);

  // SAVE DATA
  useEffect(() => {
    if (clubDetails) localStorage.setItem('cricketClubSave', JSON.stringify(clubDetails));
    if (squad.length > 0) localStorage.setItem('cricketSquadSave', JSON.stringify(squad));
    if (gameWorld) localStorage.setItem('cricketWorldSave', JSON.stringify(gameWorld)); // NEW
  }, [clubDetails, squad, gameWorld]);

  const handleSetupComplete = () => {
    if (!tempName || !tempManager || !tempLocation) {
      toast({
        title: "Details Required",
        description: "Please fill in all fields to start your career.",
        variant: "destructive",
      });
      return;
    }

    // 1. GENERATE THE UNIVERSE (60 Teams)
    const newWorld = initializeWorld(tempName, tempLocation);
    setGameWorld(newWorld);

    // 2. Set Club Details
    const newClub: ClubDetails = {
      name: tempName,
      location: tempLocation,
      groundName: tempGround || "Home Ground",
      managerName: tempManager,
      funds: 5000,
      reputation: 1,
      badge: tempBadge,
    };

    setClubDetails(newClub);

    // 3. Generate Draft Pool (The user still needs to pick their initial players)
    const newPool = generateDraftPool(tempLocation, 30);
    setDraftPool(newPool);

    setPhase('draft');
  };

  const startNewCareer = () => {
    if (window.confirm("Start a new career? All progress will be lost.")) {
      localStorage.clear();
      window.location.reload();
    }
  };

  const toggleDraftPlayer = (player: Player) => {
    setSquad(prev => {
      if (prev.find(p => p.id === player.id)) {
        return prev.filter(p => p.id !== player.id);
      }
      if (prev.length >= 18) {
        toast({ title: "Squad Full", description: "You can only pick 18 players.", variant: "destructive" });
        return prev;
      }
      return [...prev, player];
    });
  };

  const toggleMatchPlayer = useCallback((playerId: string) => {
    setSelectedSquad(prev =>
      prev.includes(playerId) ? prev.filter(id => id !== playerId) : [...prev, playerId]
    );
  }, []);

  const proceedToMatch = () => {
    // NOTE: Later, you will replace 'opponents' with a team from gameWorld.fixtures
    const match: Match = {
      id: `match-${Date.now()}`,
      opponent: opponents[Math.floor(Math.random() * opponents.length)],
      venue: venues[Math.floor(Math.random() * venues.length)],
      overs: 50,
      status: 'in-progress',
      selectedSquad,
      battingOrder,
      bowlers,
      innings: [],
    };
    setCurrentMatch(match);
    setPhase('match');
    setCompletedInnings([]);
    startInnings(match, squad, 1);
  };

  const handleAdvance = () => {
    if (!currentMatch) return;
    const result = advanceSimulation(currentMatch, squad, currentMatch.overs);
    if (result?.isComplete) {
      if (currentInningsNumber === 1) {
        completeFirstInnings();
        setCompletedInnings([result]);
        setPhase('innings-break');
      } else {
        setCompletedInnings(prev => [...prev, result]);
        setPhase('summary');
        setMatchCount(prev => prev + 1);
      }
    }
  };

  const startSecondInnings = () => {
    if (!currentMatch || !firstInningsResult) return;
    const target = firstInningsResult.runs + 1;
    startInnings(currentMatch, squad, 2, target);
    setPhase('match');
  };

  const resetGame = () => {
    resetSimulation();
    setSelectedSquad([]);
    setBattingOrder([]);
    setBowlers([]);
    setPhase('hub'); 
    setCurrentMatch(null);
  };

  const selectedPlayers = squad.filter(p => selectedSquad.includes(p.id));

  const badges = [
    { id: 'Shield', Icon: Shield },
    { id: 'Trophy', Icon: Trophy },
    { id: 'Target', Icon: Target },
    { id: 'Star', Icon: Star },
    { id: 'Crown', Icon: Crown },
  ];

  return (
    <div className="min-h-screen hero-gradient">
      {/* HEADER */}
      {phase !== 'hub' && (
        <GameHeader
          clubName={clubDetails?.name || "Cricket Manager"}
          badgeName={clubDetails?.badge || "Shield"}
          matchesPlayed={matchCount}
          season={1}
          onNewGame={clubDetails ? startNewCareer : undefined}
        />
      )}

      <main className={`${phase === 'hub' ? '' : 'container mx-auto px-4 py-8'}`}>
        {phase === 'welcome' && (
          <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">
            <h1 className="text-5xl font-display mb-6 text-cream uppercase tracking-tighter">Cricket Manager 2026</h1>
            <Button variant="gold" size="lg" onClick={() => setPhase('setup')} className="px-10 py-7 text-xl">
              New Career
            </Button>
          </div>
        )}

        {phase === 'setup' && (
          <div className="max-w-md mx-auto py-10 animate-fade-in">
            <div className="bg-card p-8 rounded-xl border border-border space-y-6">
              <h2 className="text-2xl font-display text-center text-cream">Club Registration</h2>
              <div className="space-y-2">
                <Label>Team Name</Label>
                <Input value={tempName} onChange={(e) => setTempName(e.target.value)} placeholder="e.g. Westbury CC" />
              </div>
              <div className="space-y-2">
                <Label>Club Badge</Label>
                <div className="flex justify-between gap-2">
                  {badges.map(({ id, Icon }) => (
                    <button key={id} onClick={() => setTempBadge(id)} className={`p-3 rounded-lg border-2 transition-all ${tempBadge === id ? "border-gold bg-gold/10" : "border-border opacity-40"}`}>
                      <Icon className="w-6 h-6 text-cream" />
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <Label>Nation</Label>
                <Select onValueChange={setTempLocation} value={tempLocation}>
                  <SelectTrigger className="bg-background"><SelectValue placeholder="Select Nation" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="England">England</SelectItem>
                    <SelectItem value="Australia">Australia</SelectItem>
                    <SelectItem value="India">India</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Ground Name</Label>
                <Input value={tempGround} onChange={(e) => setTempGround(e.target.value)} placeholder="e.g. The Village Green" />
              </div>
              <div className="space-y-2">
                <Label>Manager Name</Label>
                <Input value={tempManager} onChange={(e) => setTempManager(e.target.value)} placeholder="Your Name" />
              </div>
              <Button variant="gold" className="w-full mt-4" onClick={handleSetupComplete}>Next: Initial Draft</Button>
            </div>
          </div>
        )}

        {phase === 'draft' && (
          <DraftView 
            pool={draftPool} 
            selectedSquad={squad} 
            onTogglePlayer={toggleDraftPlayer} 
            onConfirm={() => setPhase('hub')} 
          />
        )}

        {phase === 'hub' && (
  <MainHub 
    clubName={clubDetails?.name || "My Club"}
    squad={squad}
    gameWorld={gameWorld} // <--- PASS THE DATA HERE
    onStartMatch={() => setPhase('squad')}
    onNewGame={startNewCareer}
  />

        )}

        {phase === 'squad' && (
          <div className="animate-fade-in container mx-auto p-10">
            <SquadView squad={squad} selectedIds={selectedSquad} onTogglePlayer={toggleMatchPlayer} />
            <div className="mt-8 flex justify-end">
              <Button
                variant="gold"
                size="lg"
                onClick={() => {
                  if (selectedSquad.length !== 11) {
                    toast({ title: "Select 11 Players", description: `Please select exactly 11 for the match.`, variant: "destructive" });
                    return;
                  }
                  setBattingOrder(selectedSquad);
                  setPhase('batting');
                }}
                disabled={selectedSquad.length !== 11}
              >
                Set Batting Order <ChevronRight className="w-5 h-5" />
              </Button>
            </div>
          </div>
        )}

        {phase === 'batting' && (
          <div className="max-w-2xl mx-auto animate-fade-in py-10">
            <BattingOrder players={selectedPlayers} order={battingOrder} onReorder={setBattingOrder} />
            <div className="mt-8 flex justify-between">
              <Button variant="outline" size="lg" onClick={() => setPhase('squad')}><ChevronLeft /> Back</Button>
              <Button variant="gold" size="lg" onClick={() => setPhase('bowling')}>Select Bowlers <ChevronRight /></Button>
            </div>
          </div>
        )}

        {phase === 'bowling' && (
          <div className="max-w-2xl mx-auto animate-fade-in py-10">
            <BowlerSelection players={selectedPlayers} selectedBowlers={bowlers} onToggleBowler={toggleMatchPlayer} />
            <div className="mt-8 flex justify-between">
              <Button variant="outline" size="lg" onClick={() => setPhase('batting')}><ChevronLeft /> Back</Button>
              <Button variant="pitch" size="lg" onClick={proceedToMatch}><Play className="mr-2" /> Start Match</Button>
            </div>
          </div>
        )}

        {phase === 'match' && currentInnings && currentMatch && (
          <div className="max-w-4xl mx-auto animate-fade-in py-10">
            <LiveMatch
              innings={currentInnings}
              players={squad}
              totalOvers={currentMatch.overs}
              battingOrder={currentMatch.battingOrder}
              simulationMode={simulationMode}
              onSimulationModeChange={setSimulationMode}
              onAdvance={handleAdvance}
              isFirstInnings={currentInningsNumber === 1}
            />
          </div>
        )}

        {phase === 'innings-break' && firstInningsResult && (
          <div className="text-center py-20 animate-fade-in">
            <h2 className="text-3xl font-display mb-4 text-cream">Innings Break</h2>
            <div className="bg-card p-8 rounded-xl border border-border max-w-sm mx-auto">
              <p className="text-muted-foreground mb-2">Target to win:</p>
              <p className="text-5xl font-display text-gold mb-6">{firstInningsResult.runs + 1}</p>
              <Button variant="gold" size="lg" className="w-full" onClick={startSecondInnings}>Start 2nd Innings</Button>
            </div>
          </div>
        )}

        {phase === 'summary' && completedInnings.length > 0 && (
          <div className="max-w-2xl mx-auto animate-fade-in text-center py-10">
            <h2 className="text-4xl font-display mb-8 text-cream">Match Complete</h2>
            <MatchSummary innings={completedInnings[completedInnings.length - 1]} players={squad} opponent={currentMatch?.opponent || "Opponent"} />
            <Button variant="gold" size="lg" className="mt-8" onClick={resetGame}><RotateCcw className="mr-2" /> Return to Hub</Button>
          </div>
        )}
      </main>
    </div>
  );
};

export default Index;