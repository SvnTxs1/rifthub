import { Participant, TournamentState, Round, Match } from '../types';
import { updateMatchResult } from '../core/progression';
import { calculateRobinStandings } from '../core/standings';

/**
 * Generates a Round Robin tournament state using the Circle Method (Berger Tables).
 */
export function generateRoundRobin(
  id: string,
  participants: Participant[],
  options: { doubleRoundRobin?: boolean } = {}
): TournamentState {
  if (participants.length < 2) {
    throw new Error("A tournament requires at least 2 participants.");
  }

  const doubleRoundRobin = options.doubleRoundRobin ?? false;
  const originalCount = participants.length;
  
  // Clone and sort participants by seed just for consistency
  const sortedParticipants = [...participants].sort((a, b) => a.seed - b.seed);
  
  // Circle Method requires an even number of participants.
  // If odd, we add null (BYE) to the list.
  const rotationList: (Participant | null)[] = [...sortedParticipants];
  if (originalCount % 2 !== 0) {
    rotationList.push(null);
  }

  const numPlayers = rotationList.length;
  const roundsCountPerLeg = numPlayers - 1;
  const matchesPerRound = numPlayers / 2;
  const rounds: Round[] = [];

  // Helper to generate a leg of rounds
  const generateLeg = (legIdx: number, startRoundOffset: number) => {
    // We clone the rotation list so we don't mutate the original across legs
    const list = [...rotationList];

    for (let r = 0; r < roundsCountPerLeg; r++) {
      const matches: Match[] = [];
      const currentRoundIdx = startRoundOffset + r;

      for (let m = 0; m < matchesPerRound; m++) {
        // In leg 2, we swap home/away roles
        const p1Idx = legIdx === 0 ? m : numPlayers - 1 - m;
        const p2Idx = legIdx === 0 ? numPlayers - 1 - m : m;

        const player1 = list[p1Idx];
        const player2 = list[p2Idx];

        const matchId = `${id}_rr_l${legIdx}_r${r}_m${m}`;

        const match: Match = {
          id: matchId,
          p1: player1,
          p2: player2,
          status: 'pending',
          roundIndex: currentRoundIdx,
        };

        // Determine if this match is a BYE
        if (player1 === null && player2 !== null) {
          match.status = 'bye';
          match.winnerId = player2.id;
          match.loserId = null;
        } else if (player1 !== null && player2 === null) {
          match.status = 'bye';
          match.winnerId = player1.id;
          match.loserId = null;
        } else if (player1 !== null && player2 !== null) {
          match.status = 'ready';
        }

        matches.push(match);
      }

      rounds.push({
        index: currentRoundIdx,
        name: `Round ${currentRoundIdx + 1}`,
        matches,
      });

      // Rotate list: keep first element fixed, rotate others clockwise
      const last = list.pop()!;
      list.splice(1, 0, last);
    }
  };

  // Generate Leg 1
  generateLeg(0, 0);

  // Generate Leg 2 if Double Round Robin is requested
  if (doubleRoundRobin) {
    generateLeg(1, roundsCountPerLeg);
  }

  // Calculate initial standings
  const standings = calculateRobinStandings(participants, rounds.flatMap(r => r.matches));

  return {
    id,
    format: 'round_robin',
    participants,
    rounds,
    status: 'active',
    standings,
  };
}

/**
 * Updates a Round Robin match, recalculates scores, and checks if all matches are completed.
 */
export function updateRoundRobinMatch(
  state: TournamentState,
  matchId: string,
  p1Score: number,
  p2Score: number,
  options: { allowDraws?: boolean; winPoints?: number; drawPoints?: number; lossPoints?: number } = {}
): TournamentState {
  const allowDraws = options.allowDraws ?? true;

  const { success } = updateMatchResult(state.rounds, matchId, p1Score, p2Score, { allowDraws });
  
  if (!success) {
    return state;
  }

  // Recalculate standings
  const allMatches = state.rounds.flatMap(r => r.matches);
  state.standings = calculateRobinStandings(state.participants, allMatches, {
    winPoints: options.winPoints,
    drawPoints: options.drawPoints,
    lossPoints: options.lossPoints,
  });

  // Check if all playable matches are completed (excluding BYEs)
  const playableMatches = allMatches.filter(m => m.p1 !== null && m.p2 !== null);
  const allCompleted = playableMatches.every(m => m.status === 'completed');

  if (allCompleted) {
    state.status = 'completed';
  }

  return { ...state };
}
