import { Participant, TournamentState, Round, Match } from '../types';
import { distributeParticipantsForBracket, nextPowerOfTwo } from '../core/seeding';
import { updateMatchResult, resolveInitialBYEs } from '../core/progression';
import { calculateEliminationStandings } from '../core/standings';

/**
 * Generates a user-friendly round name based on the number of matches in that round.
 */
export function getRoundName(matchCount: number): string {
  if (matchCount === 1) return "Final";
  if (matchCount === 2) return "Semifinals";
  if (matchCount === 4) return "Quarterfinals";
  return `Round of ${matchCount * 2}`;
}

/**
 * Generates a complete Single Elimination tournament state.
 */
export function generateSingleElimination(id: string, participants: Participant[]): TournamentState {
  if (participants.length < 2) {
    throw new Error("A tournament requires at least 2 participants.");
  }

  const N = participants.length;
  const P = nextPowerOfTwo(N);
  const totalRounds = Math.log2(P);

  const bracketParticipants = distributeParticipantsForBracket(participants);
  const rounds: Round[] = [];

  // 1. Pre-generate all rounds and matches
  for (let r = 0; r < totalRounds; r++) {
    const matchCountInRound = P / Math.pow(2, r + 1);
    const matches: Match[] = [];

    for (let m = 0; m < matchCountInRound; m++) {
      const matchId = `${id}_se_r${r}_m${m}`;
      
      const match: Match = {
        id: matchId,
        p1: null,
        p2: null,
        status: 'pending',
        roundIndex: r,
        bracketType: 'winner',
      };

      // Connect to the next round if not the final round
      if (r < totalRounds - 1) {
        match.nextMatchId = `${id}_se_r${r + 1}_m${Math.floor(m / 2)}`;
        match.nextMatchSlot = m % 2 === 0 ? 'p1' : 'p2';
      }

      // Populate round 0 matches with seeded participants/BYEs
      if (r === 0) {
        match.p1 = bracketParticipants[2 * m];
        match.p2 = bracketParticipants[2 * m + 1];
      }

      matches.push(match);
    }

    rounds.push({
      index: r,
      name: getRoundName(matchCountInRound),
      matches,
    });
  }

  // 2. Resolve initial BYEs in Round 0 and propagate players
  resolveInitialBYEs(rounds);

  // 3. Compute initial standings
  const standings = calculateEliminationStandings(participants, rounds, 'single');

  return {
    id,
    format: 'single',
    participants,
    rounds,
    status: 'active',
    standings,
  };
}

/**
 * Updates a match result in a Single Elimination tournament, propagates the winner,
 * and updates the final standings.
 */
export function updateSingleEliminationMatch(
  state: TournamentState,
  matchId: string,
  p1Score: number,
  p2Score: number
): TournamentState {
  // Update result and propagate
  const { success } = updateMatchResult(state.rounds, matchId, p1Score, p2Score);
  
  if (!success) {
    return state;
  }

  // Check if final round match is completed
  const lastRound = state.rounds[state.rounds.length - 1];
  const finalMatch = lastRound.matches[0];
  if (finalMatch && finalMatch.status === 'completed') {
    state.status = 'completed';
  }

  // Recalculate standings
  state.standings = calculateEliminationStandings(state.participants, state.rounds, 'single');

  return { ...state };
}
