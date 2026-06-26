import { Participant, TournamentState, Round, Match, Standing } from '../types';
import { updateMatchResult } from '../core/progression';
import { calculateRobinStandings } from '../core/standings';

/**
 * Backtracking Swiss pairing algorithm.
 * Tries to pair players who have not played each other before, starting from the highest score.
 */
function pairSwissPlayers(
  players: Participant[],
  history: Map<string, Set<string>>
): { p1: Participant; p2: Participant }[] | null {
  if (players.length === 0) return [];
  if (players.length % 2 !== 0) return null; // Must be even

  const p1 = players[0];
  
  for (let i = 1; i < players.length; i++) {
    const p2 = players[i];
    
    // Check if they haven't played each other
    if (!history.get(p1.id)?.has(p2.id)) {
      const remaining = players.filter(p => p.id !== p1.id && p.id !== p2.id);
      const subPairings = pairSwissPlayers(remaining, history);
      
      if (subPairings !== null) {
        return [{ p1, p2 }, ...subPairings];
      }
    }
  }
  
  return null; // Backtrack
}

/**
 * Fallback pairing algorithm when no perfect (no-repeat-opponents) pairing is possible.
 * Simply pairs players greedily in sorted order.
 */
function pairSwissPlayersGreedyFallback(
  players: Participant[]
): { p1: Participant; p2: Participant }[] {
  const pairings: { p1: Participant; p2: Participant }[] = [];
  for (let i = 0; i < players.length; i += 2) {
    if (i + 1 < players.length) {
      pairings.push({ p1: players[i], p2: players[i + 1] });
    }
  }
  return pairings;
}

/**
 * Generates the first round of a Swiss tournament.
 */
export function generateSwiss(
  id: string,
  participants: Participant[],
  roundsCount: number
): TournamentState {
  if (participants.length < 2) {
    throw new Error("A tournament requires at least 2 participants.");
  }

  // Store total rounds in metadata or rely on state.id-specific convention
  const N = participants.length;
  const sortedParticipants = [...participants].sort((a, b) => a.seed - b.seed);

  // Generate Round 1 (index 0)
  const matches: Match[] = [];
  const mid = Math.floor(N / 2);
  
  let pairingPool = [...sortedParticipants];
  let byePlayer: Participant | null = null;

  // If odd, the lowest seeded player gets a BYE
  if (N % 2 !== 0) {
    byePlayer = pairingPool.pop()!;
  }

  // Pair top half vs bottom half
  const halfSize = Math.floor(pairingPool.length / 2);
  for (let i = 0; i < halfSize; i++) {
    matches.push({
      id: `${id}_sw_r0_m${i}`,
      p1: pairingPool[i],
      p2: pairingPool[i + halfSize],
      status: 'ready',
      roundIndex: 0,
    });
  }

  if (byePlayer) {
    matches.push({
      id: `${id}_sw_r0_m${halfSize}`,
      p1: byePlayer,
      p2: null,
      status: 'bye',
      winnerId: byePlayer.id,
      loserId: null,
      roundIndex: 0,
    });
  }

  const rounds: Round[] = [{
    index: 0,
    name: "Swiss Round 1",
    matches,
  }];

  // Initial standings
  const standings = calculateRobinStandings(participants, rounds.flatMap(r => r.matches));

  return {
    id,
    format: 'swiss',
    participants,
    rounds,
    status: 'active',
    standings,
  };
}

/**
 * Generates the next round of Swiss pairings dynamically.
 */
export function generateNextSwissRound(state: TournamentState, roundsCount: number): TournamentState {
  const currentRoundsCount = state.rounds.length;
  if (currentRoundsCount >= roundsCount) {
    state.status = 'completed';
    return state;
  }

  const allMatches = state.rounds.flatMap(r => r.matches);
  const activeRound = state.rounds[currentRoundsCount - 1];

  // Verify that all active matches are completed
  const playableActiveMatches = activeRound.matches.filter(m => m.p1 !== null && m.p2 !== null);
  const allCompleted = playableActiveMatches.every(m => m.status === 'completed');
  if (!allCompleted) {
    throw new Error("Cannot generate the next Swiss round until all matches in the current round are completed.");
  }

  // 1. Gather matchup histories and BYE histories
  const history = new Map<string, Set<string>>();
  const byeHistory = new Set<string>();

  for (const p of state.participants) {
    history.set(p.id, new Set());
  }

  for (const m of allMatches) {
    if (m.status === 'completed') {
      const id1 = m.p1?.id;
      const id2 = m.p2?.id;
      if (id1 && id2) {
        history.get(id1)?.add(id2);
        history.get(id2)?.add(id1);
      }
    } else if (m.status === 'bye') {
      const player = m.p1 || m.p2;
      if (player) {
        byeHistory.add(player.id);
      }
    }
  }

  // 2. Sort players by points/standings
  const currentStandings = calculateRobinStandings(state.participants, allMatches);
  const sortedPlayers = currentStandings.map(s => {
    return state.participants.find(p => p.id === s.participantId)!;
  });

  let pairingPool = [...sortedPlayers];
  let byePlayer: Participant | null = null;

  // 3. If odd number of players, assign a BYE to the lowest ranked player who hasn't had one
  if (pairingPool.length % 2 !== 0) {
    for (let i = pairingPool.length - 1; i >= 0; i--) {
      const candidate = pairingPool[i];
      if (!byeHistory.has(candidate.id)) {
        byePlayer = candidate;
        pairingPool.splice(i, 1);
        break;
      }
    }
    // If somehow everyone has had a BYE, just take the lowest ranked player
    if (!byePlayer) {
      byePlayer = pairingPool.pop()!;
    }
  }

  // 4. Perform Swiss pairings
  let pairings = pairSwissPlayers(pairingPool, history);
  let isFallback = false;
  if (!pairings) {
    // If no perfect pairing exists, fall back to greedy pairing (repeats allowed)
    pairings = pairSwissPlayersGreedyFallback(pairingPool);
    isFallback = true;
  }

  // 5. Build matches for the next round
  const nextMatches: Match[] = [];
  const nextRoundIndex = currentRoundsCount;

  pairings.forEach((pair, idx) => {
    nextMatches.push({
      id: `${state.id}_sw_r${nextRoundIndex}_m${idx}`,
      p1: pair.p1,
      p2: pair.p2,
      status: 'ready',
      roundIndex: nextRoundIndex,
    });
  });

  if (byePlayer) {
    nextMatches.push({
      id: `${state.id}_sw_r${nextRoundIndex}_m${pairings.length}`,
      p1: byePlayer,
      p2: null,
      status: 'bye',
      winnerId: byePlayer.id,
      loserId: null,
      roundIndex: nextRoundIndex,
    });
  }

  // Append new round
  state.rounds.push({
    index: nextRoundIndex,
    name: `Swiss Round ${nextRoundIndex + 1}${isFallback ? ' (Fallback)' : ''}`,
    matches: nextMatches,
  });

  // Update standings
  state.standings = calculateRobinStandings(state.participants, state.rounds.flatMap(r => r.matches));

  return { ...state };
}

/**
 * Updates a Swiss match, recalculates standings, and automatically generates the next round if possible.
 */
export function updateSwissMatch(
  state: TournamentState,
  matchId: string,
  p1Score: number,
  p2Score: number,
  roundsCount: number,
  options: { allowDraws?: boolean; winPoints?: number; drawPoints?: number; lossPoints?: number } = {}
): TournamentState {
  const allowDraws = options.allowDraws ?? false;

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

  // Check if all playable matches in the active round are completed
  const activeRound = state.rounds[state.rounds.length - 1];
  const playableActiveMatches = activeRound.matches.filter(m => m.p1 !== null && m.p2 !== null);
  const activeRoundCompleted = playableActiveMatches.every(m => m.status === 'completed');

  if (activeRoundCompleted) {
    if (state.rounds.length >= roundsCount) {
      state.status = 'completed';
    } else {
      // Automatically generate next round!
      generateNextSwissRound(state, roundsCount);
    }
  }

  return { ...state };
}
