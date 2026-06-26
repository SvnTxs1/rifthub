import { Participant, TournamentState, Round, Match } from '../types';
import { distributeParticipantsForBracket, nextPowerOfTwo } from '../core/seeding';
import { updateMatchResult, propagateWinner, propagateLoser } from '../core/progression';
import { calculateEliminationStandings } from '../core/standings';

/**
 * Helper to check if a slot in a match has any active incoming connections
 * that could eventually send a participant.
 */
function hasActiveIncomingConnection(
  rounds: Round[],
  matchId: string,
  slot: 'p1' | 'p2'
): boolean {
  for (const r of rounds) {
    for (const m of r.matches) {
      // Check winner connection
      if (m.nextMatchId === matchId && m.nextMatchSlot === slot) {
        if (m.status === 'bye' && m.winnerId === null) {
          continue; // Source is a BYE and has no winner, so this slot won't receive anyone
        }
        return true;
      }
      // Check loser connection
      if (m.loserMatchId === matchId && m.loserMatchSlot === slot) {
        if (m.status === 'bye' || m.status === 'completed' && m.loserId === null) {
          continue; // BYEs do not produce losers
        }
        return true;
      }
    }
  }
  return false;
}

/**
 * Sweeps the entire tournament rounds multiple times to propagate BYEs
 * and mark matches as ready when all participants are resolved.
 */
export function sweepDoubleEliminationBYEs(rounds: Round[]) {
  let changed = true;
  let safetyCounter = 0;
  
  // A tournament DAG has depth at most 2 * log2(P) + 2. We cap at 50 to avoid infinite loops.
  while (changed && safetyCounter < 50) {
    changed = false;
    safetyCounter++;

    for (const r of rounds) {
      for (const m of r.matches) {
        if (m.status === 'completed' || m.status === 'bye') continue;

        const hasP1 = m.p1 !== null;
        const hasP2 = m.p2 !== null;

        // Case 1: Both participants are present -> Mark as Ready
        if (hasP1 && hasP2) {
          if (m.status !== 'ready') {
            m.status = 'ready';
            changed = true;
          }
          continue;
        }

        // Case 2: P1 is present, P2 is null.
        if (hasP1 && !hasP2) {
          // If there is no active incoming connection to P2, it is a BYE!
          if (!hasActiveIncomingConnection(rounds, m.id, 'p2')) {
            m.status = 'bye';
            m.winnerId = m.p1!.id;
            m.loserId = null;
            propagateWinner(rounds, m);
            propagateLoser(rounds, m);
            changed = true;
          }
        }
        // Case 3: P2 is present, P1 is null.
        else if (!hasP1 && hasP2) {
          // If there is no active incoming connection to P1, it is a BYE!
          if (!hasActiveIncomingConnection(rounds, m.id, 'p1')) {
            m.status = 'bye';
            m.winnerId = m.p2!.id;
            m.loserId = null;
            propagateWinner(rounds, m);
            propagateLoser(rounds, m);
            changed = true;
          }
        }
        // Case 4: Both are null, but neither has incoming connections
        else if (!hasP1 && !hasP2) {
          const incomingP1 = hasActiveIncomingConnection(rounds, m.id, 'p1');
          const incomingP2 = hasActiveIncomingConnection(rounds, m.id, 'p2');
          if (!incomingP1 && !incomingP2) {
            m.status = 'bye';
            m.winnerId = null;
            m.loserId = null;
            propagateWinner(rounds, m);
            propagateLoser(rounds, m);
            changed = true;
          }
        }
      }
    }
  }
}

/**
 * Generates a complete Double Elimination tournament state.
 */
export function generateDoubleElimination(id: string, participants: Participant[]): TournamentState {
  if (participants.length < 2) {
    throw new Error("A tournament requires at least 2 participants.");
  }

  const N = participants.length;
  const P = nextPowerOfTwo(N);
  const K = Math.log2(P);

  const bracketParticipants = distributeParticipantsForBracket(participants);
  const rounds: Round[] = [];

  // --- 1. WINNERS BRACKET ---
  const wbRounds: Round[] = [];
  for (let r = 0; r < K; r++) {
    const matchCount = P / Math.pow(2, r + 1);
    const matches: Match[] = [];

    for (let m = 0; m < matchCount; m++) {
      const matchId = `${id}_wb_r${r}_m${m}`;
      matches.push({
        id: matchId,
        p1: r === 0 ? bracketParticipants[2 * m] : null,
        p2: r === 0 ? bracketParticipants[2 * m + 1] : null,
        status: 'pending',
        roundIndex: r,
        bracketType: 'winner',
      });
    }

    wbRounds.push({
      index: r,
      name: r === K - 1 ? "Winners Final" : `Winners Round ${r + 1}`,
      matches,
    });
  }

  // --- 2. LOSERS BRACKET ---
  const lbRoundsCount = 2 * K - 2;
  const lbRounds: Round[] = [];
  for (let r = 0; r < lbRoundsCount; r++) {
    // Determine number of matches in this Loser Round
    const matchCount = P / Math.pow(2, 2 + Math.floor(r / 2));
    const matches: Match[] = [];

    for (let m = 0; m < matchCount; m++) {
      matches.push({
        id: `${id}_lb_r${r}_m${m}`,
        p1: null,
        p2: null,
        status: 'pending',
        roundIndex: r,
        bracketType: 'loser',
      });
    }

    lbRounds.push({
      index: K + r, // Keep the index continuous in the flat rounds list
      name: r === lbRoundsCount - 1 ? "Losers Final" : `Losers Round ${r + 1}`,
      matches,
    });
  }

  // --- 3. GRAND FINAL ---
  const gfRoundIndex = K + lbRoundsCount;
  const gfMatches: Match[] = [
    {
      id: `${id}_gf_m1`,
      p1: null,
      p2: null,
      status: 'pending',
      roundIndex: 0,
      bracketType: 'grand_final',
    },
    {
      id: `${id}_gf_reset`,
      p1: null,
      p2: null,
      status: 'pending',
      roundIndex: 1,
      bracketType: 'grand_final_reset',
    }
  ];

  const gfRound: Round = {
    index: gfRoundIndex,
    name: "Grand Final",
    matches: gfMatches,
  };

  // Merge all rounds into a single list
  rounds.push(...wbRounds, ...lbRounds, gfRound);

  // --- 4. CONNECT WINNERS BRACKET ---
  for (let r = 0; r < K; r++) {
    const roundMatches = wbRounds[r].matches;
    for (let m = 0; m < roundMatches.length; m++) {
      const match = roundMatches[m];

      if (r < K - 1) {
        // Winner goes to next Winners round
        match.nextMatchId = `${id}_wb_r${r + 1}_m${Math.floor(m / 2)}`;
        match.nextMatchSlot = m % 2 === 0 ? 'p1' : 'p2';

        // Loser goes to Losers Bracket
        if (r === 0) {
          // WB Round 1 losers go to LB Round 1 (index 0)
          match.loserMatchId = `${id}_lb_r0_m${Math.floor(m / 2)}`;
          match.loserMatchSlot = m % 2 === 0 ? 'p1' : 'p2';
        } else {
          // WB Round r+1 losers go to LB Round 2r (index 2r - 1)
          match.loserMatchId = `${id}_lb_r${2 * r - 1}_m${m}`;
          match.loserMatchSlot = 'p2'; // WB losers always enter as p2 in even LB rounds
        }
      } else {
        // Winners Final
        // Winner goes to Grand Final match 1
        match.nextMatchId = `${id}_gf_m1`;
        match.nextMatchSlot = 'p1';

        // Loser goes to Losers Final
        match.loserMatchId = `${id}_lb_r${lbRoundsCount - 1}_m0`;
        match.loserMatchSlot = 'p2';
      }
    }
  }

  // --- 5. CONNECT LOSERS BRACKET ---
  for (let r = 0; r < lbRoundsCount; r++) {
    const roundMatches = lbRounds[r].matches;
    for (let m = 0; m < roundMatches.length; m++) {
      const match = roundMatches[m];

      if (r < lbRoundsCount - 1) {
        if (r % 2 === 0) {
          // Odd round of LB (index 0, 2, 4...) -> Winner goes to next LB round, same match index
          match.nextMatchId = `${id}_lb_r${r + 1}_m${m}`;
          match.nextMatchSlot = 'p1';
        } else {
          // Even round of LB (index 1, 3, 5...) -> Winner goes to next LB round, half match index
          match.nextMatchId = `${id}_lb_r${r + 1}_m${Math.floor(m / 2)}`;
          match.nextMatchSlot = m % 2 === 0 ? 'p1' : 'p2';
        }
      } else {
        // Losers Final winner goes to Grand Final match 1
        match.nextMatchId = `${id}_gf_m1`;
        match.nextMatchSlot = 'p2';
      }
    }
  }

  // --- 6. INITIAL BYE SWEEP & STANDINGS ---
  sweepDoubleEliminationBYEs(rounds);

  const standings = calculateEliminationStandings(participants, rounds, 'double');

  return {
    id,
    format: 'double',
    participants,
    rounds,
    status: 'active',
    standings,
  };
}

/**
 * Updates a match result in a Double Elimination tournament, propagates players,
 * and updates the final standings.
 */
export function updateDoubleEliminationMatch(
  state: TournamentState,
  matchId: string,
  p1Score: number,
  p2Score: number
): TournamentState {
  const { success } = updateMatchResult(state.rounds, matchId, p1Score, p2Score);

  if (!success) {
    return state;
  }

  // Sweep BYEs again (in case any new BYE-like scenarios propagate)
  sweepDoubleEliminationBYEs(state.rounds);

  // Check tournament status
  const allMatches = state.rounds.flatMap(r => r.matches);
  const gf1 = allMatches.find(m => m.id === `${state.id}_gf_m1`)!;
  const gfReset = allMatches.find(m => m.id === `${state.id}_gf_reset`)!;

  if (gf1.status === 'completed') {
    // If the reset match was activated and is ready/completed
    if (gfReset.status === 'completed' || gfReset.status === 'bye') {
      state.status = 'completed';
    } else if (gfReset.status === 'pending') {
      // If gfReset is pending and is a BYE (meaning WB won gf1)
      state.status = 'completed';
    } else {
      // gfReset is 'ready', meaning it needs to be played. Tournament remains active.
      state.status = 'active';
    }
  }

  // Recalculate standings
  state.standings = calculateEliminationStandings(state.participants, state.rounds, 'double');

  return { ...state };
}
