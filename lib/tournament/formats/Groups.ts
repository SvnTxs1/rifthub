import { Participant, TournamentState, Group, Round, Match, Standing } from '../types';
import { generateRoundRobin, updateRoundRobinMatch } from './RoundRobin';
import { calculateRobinStandings } from '../core/standings';

/**
 * Distributes participants into Groups using Snake Seeding.
 * E.g., for 4 groups:
 * Group A: 1, 8, 9, 16
 * Group B: 2, 7, 10, 15
 * Group C: 3, 6, 11, 14
 * Group D: 4, 5, 12, 13
 */
export function distributeSnakeSeeding(participants: Participant[], groupCount: number): Participant[][] {
  const sorted = [...participants].sort((a, b) => a.seed - b.seed);
  const groups: Participant[][] = Array.from({ length: groupCount }, () => []);

  let ascending = true;
  let currentGroup = 0;

  for (const p of sorted) {
    groups[currentGroup].push(p);
    if (ascending) {
      if (currentGroup === groupCount - 1) {
        ascending = false;
      } else {
        currentGroup++;
      }
    } else {
      if (currentGroup === 0) {
        ascending = true;
      } else {
        currentGroup--;
      }
    }
  }

  return groups;
}

/**
 * Calculates overall standings across all groups.
 * Ranks are grouped by position in group (all 1st places, then 2nd places, etc.),
 * and sorted within each tier by points, wins, score diff, and seed.
 */
export function calculateOverallGroupsStandings(groups: Group[]): Standing[] {
  const tiers: Map<number, Standing[]> = new Map();
  const maxGroupSize = Math.max(...groups.map(g => g.standings.length));

  for (let r = 1; r <= maxGroupSize; r++) {
    tiers.set(r, []);
  }

  // Group standings by their local rank in group
  for (const g of groups) {
    for (const s of g.standings) {
      if (tiers.has(s.rank)) {
        tiers.get(s.rank)!.push(s);
      }
    }
  }

  const overallStandings: Standing[] = [];
  let globalRank = 1;

  // Process tiers from rank 1 to max rank
  const sortedRanks = Array.from(tiers.keys()).sort((a, b) => a - b);
  for (const rankVal of sortedRanks) {
    const tierStandings = tiers.get(rankVal)!;

    // Sort within the tier
    tierStandings.sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.wins !== a.wins) return b.wins - a.wins;
      if (b.scoreDifference !== a.scoreDifference) return b.scoreDifference - a.scoreDifference;
      return a.seed - b.seed;
    });

    // Assign overall rank and push
    for (const s of tierStandings) {
      overallStandings.push({
        ...s,
        rank: globalRank++,
      });
    }
  }

  return overallStandings;
}

/**
 * Generates a Group Stage tournament state.
 */
export function generateGroups(
  id: string,
  participants: Participant[],
  options: { groupCount: number; doubleRoundRobin?: boolean }
): TournamentState {
  const groupCount = options.groupCount;
  if (groupCount < 1) {
    throw new Error("A group stage requires at least 1 group.");
  }
  if (participants.length < groupCount) {
    throw new Error("Number of participants cannot be less than the number of groups.");
  }

  const doubleRoundRobin = options.doubleRoundRobin ?? false;

  // 1. Distribute players via Snake Seeding
  const groupParticipants = distributeSnakeSeeding(participants, groupCount);

  // 2. Initialize groups and generate Round Robin for each
  const groups: Group[] = groupParticipants.map((players, idx) => {
    const groupId = `${id}_g${idx}`;
    const groupName = `Group ${String.fromCharCode(65 + idx)}`; // Group A, B, C...

    // Use our Round Robin engine to generate matches and rounds for this group
    const rrState = generateRoundRobin(groupId, players, { doubleRoundRobin });

    return {
      id: groupId,
      name: groupName,
      participants: players,
      rounds: rrState.rounds,
      standings: rrState.standings,
    };
  });

  // 3. Aggregate rounds across all groups for easy round-by-round calendar display
  const maxRoundsCount = Math.max(...groups.map(g => g.rounds.length));
  const aggregatedRounds: Round[] = [];

  for (let r = 0; r < maxRoundsCount; r++) {
    const roundMatches: Match[] = [];
    for (const g of groups) {
      if (g.rounds[r]) {
        roundMatches.push(...g.rounds[r].matches);
      }
    }

    aggregatedRounds.push({
      index: r,
      name: `Round ${r + 1}`,
      matches: roundMatches,
    });
  }

  // 4. Calculate initial overall standings
  const standings = calculateOverallGroupsStandings(groups);

  return {
    id,
    format: 'groups',
    participants,
    rounds: aggregatedRounds,
    groups,
    status: 'active',
    standings,
  };
}

/**
 * Updates a match inside a Group Stage tournament, recalculates the specific group standings,
 * and updates overall rankings.
 */
export function updateGroupsMatch(
  state: TournamentState,
  matchId: string,
  p1Score: number,
  p2Score: number,
  options: { allowDraws?: boolean; winPoints?: number; drawPoints?: number; lossPoints?: number } = {}
): TournamentState {
  if (!state.groups) {
    return state;
  }

  let matchUpdated = false;

  // 1. Find which group this match belongs to and update it
  for (const group of state.groups) {
    const hasMatch = group.rounds.some(r => r.matches.some(m => m.id === matchId));
    if (hasMatch) {
      // Create a temporary RR state to run the update logic
      const tempRRState: TournamentState = {
        id: group.id,
        format: 'round_robin',
        participants: group.participants,
        rounds: group.rounds,
        status: 'active',
        standings: group.standings,
      };

      const updatedRR = updateRoundRobinMatch(tempRRState, matchId, p1Score, p2Score, options);
      
      group.rounds = updatedRR.rounds;
      group.standings = updatedRR.standings;
      matchUpdated = true;
      break;
    }
  }

  if (!matchUpdated) {
    return state;
  }

  // 2. Synchronize the global flat rounds list
  const maxRoundsCount = state.rounds.length;
  for (let r = 0; r < maxRoundsCount; r++) {
    const roundMatches: Match[] = [];
    for (const g of state.groups) {
      if (g.rounds[r]) {
        roundMatches.push(...g.rounds[r].matches);
      }
    }
    state.rounds[r].matches = roundMatches;
  }

  // 3. Recalculate overall standings
  state.standings = calculateOverallGroupsStandings(state.groups);

  // 4. Check if all groups are completed
  const allGroupsCompleted = state.groups.every(g => {
    const playableMatches = g.rounds.flatMap(r => r.matches).filter(m => m.p1 !== null && m.p2 !== null);
    return playableMatches.every(m => m.status === 'completed');
  });

  if (allGroupsCompleted) {
    state.status = 'completed';
  }

  return { ...state };
}
