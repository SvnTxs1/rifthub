import { Round, Match } from '../types';

/**
 * Propagates the winner of a match to the next match.
 */
export function propagateWinner(rounds: Round[], match: Match) {
  if (match.bracketType === 'grand_final') {
    const wbWinner = match.p1;
    const lbWinner = match.p2;
    
    // Find the grand final reset match if it exists
    const resetMatch = rounds.flatMap(r => r.matches).find(m => m.bracketType === 'grand_final_reset');
    
    if (match.winnerId === lbWinner?.id) {
      // LB Winner won! We need a bracket reset.
      if (resetMatch) {
        resetMatch.p1 = wbWinner;
        resetMatch.p2 = lbWinner;
        resetMatch.status = 'ready';
      }
    } else {
      // WB Winner won! Tournament is over, no reset needed.
      if (resetMatch) {
        resetMatch.status = 'bye';
        resetMatch.winnerId = null;
        resetMatch.loserId = null;
      }
    }
    return;
  }

  if (!match.nextMatchId || !match.winnerId) return;

  const winner = match.winnerId === match.p1?.id ? match.p1 : match.p2;
  if (!winner) return;

  // Find next match
  let nextMatch: Match | null = null;
  for (const round of rounds) {
    const m = round.matches.find(x => x.id === match.nextMatchId);
    if (m) {
      nextMatch = m;
      break;
    }
  }

  if (nextMatch) {
    const slot = match.nextMatchSlot || 'p1';
    if (slot === 'p1') {
      nextMatch.p1 = winner;
    } else {
      nextMatch.p2 = winner;
    }

    // Update status
    if (nextMatch.p1 && nextMatch.p2) {
      nextMatch.status = 'ready';
    } else {
      nextMatch.status = 'pending';
    }
  }
}

/**
 * Propagates the loser of a match to the losers bracket.
 */
export function propagateLoser(rounds: Round[], match: Match) {
  if (!match.loserMatchId || !match.loserId) return;

  const loser = match.loserId === match.p1?.id ? match.p1 : match.p2;
  if (!loser) return;

  // Find loser match
  let loserMatch: Match | null = null;
  for (const round of rounds) {
    const m = round.matches.find(x => x.id === match.loserMatchId);
    if (m) {
      loserMatch = m;
      break;
    }
  }

  if (loserMatch) {
    const slot = match.loserMatchSlot || 'p1';
    if (slot === 'p1') {
      loserMatch.p1 = loser;
    } else {
      loserMatch.p2 = loser;
    }

    // Update status
    if (loserMatch.p1 && loserMatch.p2) {
      loserMatch.status = 'ready';
    } else {
      loserMatch.status = 'pending';
    }
  }
}

/**
 * Updates the score and status of a match and propagates the winner and loser.
 */
export function updateMatchResult(
  rounds: Round[],
  matchId: string,
  p1Score: number,
  p2Score: number,
  options?: { allowDraws?: boolean }
): { success: boolean; completedMatch: Match | null } {
  let targetMatch: Match | null = null;
  for (const round of rounds) {
    const match = round.matches.find(m => m.id === matchId);
    if (match) {
      targetMatch = match;
      break;
    }
  }

  if (!targetMatch) return { success: false, completedMatch: null };
  if (targetMatch.status === 'bye') return { success: false, completedMatch: targetMatch };

  targetMatch.p1Score = p1Score;
  targetMatch.p2Score = p2Score;

  if (p1Score > p2Score) {
    targetMatch.winnerId = targetMatch.p1?.id;
    targetMatch.loserId = targetMatch.p2?.id;
  } else if (p2Score > p1Score) {
    targetMatch.winnerId = targetMatch.p2?.id;
    targetMatch.loserId = targetMatch.p1?.id;
  } else {
    if (options?.allowDraws) {
      targetMatch.winnerId = null;
      targetMatch.loserId = null;
    } else {
      // Default tie-breaker in elimination (p1 wins)
      targetMatch.winnerId = targetMatch.p1?.id;
      targetMatch.loserId = targetMatch.p2?.id;
    }
  }

  targetMatch.status = 'completed';

  // Propagate
  propagateWinner(rounds, targetMatch);
  propagateLoser(rounds, targetMatch);

  return { success: true, completedMatch: targetMatch };
}

/**
 * Scans all matches in Round 0 and processes BYEs.
 * If a match has only one participant and the other is null, it marks it as a BYE
 * and propagates the winner to the next round.
 */
export function resolveInitialBYEs(rounds: Round[]) {
  if (rounds.length === 0) return;
  const round0 = rounds[0];

  for (const match of round0.matches) {
    // If it's already processed, skip
    if (match.status === 'completed' || match.status === 'bye') continue;

    const hasP1 = match.p1 !== null;
    const hasP2 = match.p2 !== null;

    if (hasP1 && !hasP2) {
      match.status = 'bye';
      match.winnerId = match.p1!.id;
      match.loserId = null;
      propagateWinner(rounds, match);
    } else if (!hasP1 && hasP2) {
      match.status = 'bye';
      match.winnerId = match.p2!.id;
      match.loserId = null;
      propagateWinner(rounds, match);
    } else if (hasP1 && hasP2) {
      match.status = 'ready';
    } else {
      // Both null (should not happen in Round 0 for structured brackets, but we handle it)
      match.status = 'pending';
    }
  }
}
