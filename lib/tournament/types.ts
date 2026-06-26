export interface Participant {
  id: string;
  name: string;
  seed: number; // Original seeding order (1 is the best)
}

export type MatchStatus = 'pending' | 'ready' | 'completed' | 'bye';

export type BracketType = 'winner' | 'loser' | 'grand_final' | 'grand_final_reset';

export interface Match {
  id: string;
  p1: Participant | null;
  p2: Participant | null;
  p1Score?: number;
  p2Score?: number;
  winnerId?: string | null;
  loserId?: string | null;
  status: MatchStatus;
  roundIndex: number; // 0-indexed round number within its bracket
  bracketType?: BracketType;
  
  // Progression links
  nextMatchId?: string | null;
  nextMatchSlot?: 'p1' | 'p2';
  loserMatchId?: string | null;
  loserMatchSlot?: 'p1' | 'p2';
}

export interface Round {
  index: number; // 0-indexed round number within the tournament/group
  name: string;  // e.g. "Round 1", "Quarterfinals", "Losers Round 1"
  matches: Match[];
}

export interface Standing {
  participantId: string;
  name: string;
  seed: number;
  played: number;
  wins: number;
  losses: number;
  draws: number;
  points: number;
  scoreFor: number;
  scoreAgainst: number;
  scoreDifference: number;
  rank: number;
}

export interface Group {
  id: string;
  name: string;
  participants: Participant[];
  rounds: Round[];
  standings: Standing[];
}

export type TournamentFormat = 'single' | 'double' | 'round_robin' | 'swiss' | 'groups' | 'playoffs';

export interface TournamentState {
  id: string;
  format: TournamentFormat;
  participants: Participant[];
  rounds: Round[];
  groups?: Group[];
  status: 'setup' | 'active' | 'completed';
  standings: Standing[];
}
