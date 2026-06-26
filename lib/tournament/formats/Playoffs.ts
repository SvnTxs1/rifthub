import { Participant, TournamentState, Group } from '../types';
import { generateSingleElimination, updateSingleEliminationMatch } from './SingleElimination';
import { generateDoubleElimination, updateDoubleEliminationMatch } from './DoubleElimination';

/**
 * Helper to assign global seeds to group qualifiers to ensure standard cross-group pairings.
 * Seed formula: (localRank - 1) * groupCount + groupIndex + 1
 * For 4 groups (A, B, C, D) and top 2 qualifying:
 * - 1st places (A1, B1, C1, D1) get seeds 1, 2, 3, 4.
 * - 2nd places (A2, B2, C2, D2) get seeds 5, 6, 7, 8.
 * When passed to Single/Double Elimination, they pair:
 * - A1 (1) vs D2 (8)
 * - D1 (4) vs A2 (5)
 * - B1 (2) vs C2 (7)
 * - C1 (3) vs B2 (6)
 */
export function getPlayoffParticipantsFromGroups(
  groups: Group[],
  topQualifiersPerGroup: number
): Participant[] {
  const playoffParticipants: Participant[] = [];
  const groupCount = groups.length;

  groups.forEach((group, groupIdx) => {
    // Sort standings of group to be absolutely sure of local ranking
    const sortedLocalStandings = [...group.standings].sort((a, b) => a.rank - b.rank);
    
    // Select top Q qualifiers
    const qualifiers = sortedLocalStandings.slice(0, topQualifiersPerGroup);

    qualifiers.forEach(standing => {
      // Find original participant details
      const originalParticipant = group.participants.find(p => p.id === standing.participantId)!;
      
      // Calculate global seed for playoffs
      const localRank = standing.rank; // 1, 2, etc.
      const playoffSeed = (localRank - 1) * groupCount + groupIdx + 1;

      playoffParticipants.push({
        id: originalParticipant.id,
        name: originalParticipant.name,
        seed: playoffSeed,
      });
    });
  });

  return playoffParticipants;
}

/**
 * Generates a Playoff tournament state from group standings.
 */
export function generatePlayoffsFromGroups(
  id: string,
  groups: Group[],
  options: { topQualifiersPerGroup: number; format: 'single' | 'double' }
): TournamentState {
  const topQualifiersPerGroup = options.topQualifiersPerGroup;
  const format = options.format;

  // Extract and seed players
  const playoffParticipants = getPlayoffParticipantsFromGroups(groups, topQualifiersPerGroup);

  // Generate bracket
  return generatePlayoffs(id, playoffParticipants, format);
}

/**
 * Generates a Playoff tournament state from a list of pre-seeded/qualified participants.
 */
export function generatePlayoffs(
  id: string,
  playoffParticipants: Participant[],
  format: 'single' | 'double'
): TournamentState {
  if (format === 'single') {
    const state = generateSingleElimination(id, playoffParticipants);
    return {
      ...state,
      format: 'playoffs', // Override format to identify it as Playoffs stage
    };
  } else {
    const state = generateDoubleElimination(id, playoffParticipants);
    return {
      ...state,
      format: 'playoffs',
    };
  }
}

/**
 * Updates a Playoff match by delegating to the appropriate bracket engine.
 */
export function updatePlayoffsMatch(
  state: TournamentState,
  matchId: string,
  p1Score: number,
  p2Score: number
): TournamentState {
  // We can determine the underlying bracket format from the match bracketType or round structures.
  // Double Elimination has loser bracket type or reset matches.
  const allMatches = state.rounds.flatMap(r => r.matches);
  const isDoubleElimination = allMatches.some(m => m.bracketType === 'loser' || m.bracketType === 'grand_final_reset');

  if (isDoubleElimination) {
    const updated = updateDoubleEliminationMatch(state, matchId, p1Score, p2Score);
    return {
      ...updated,
      format: 'playoffs',
    };
  } else {
    const updated = updateSingleEliminationMatch(state, matchId, p1Score, p2Score);
    return {
      ...updated,
      format: 'playoffs',
    };
  }
}
