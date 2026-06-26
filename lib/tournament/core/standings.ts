import { Participant, Match, Round, Standing } from '../types';

/**
 * Calculates standings for Round Robin or Swiss formats.
 */
export function calculateRobinStandings(
  participants: Participant[],
  matches: Match[],
  options: { winPoints?: number; drawPoints?: number; lossPoints?: number } = {}
): Standing[] {
  const winPoints = options.winPoints ?? 3;
  const drawPoints = options.drawPoints ?? 1;
  const lossPoints = options.lossPoints ?? 0;

  // Initialize standing for each participant
  const standingMap = new Map<string, Omit<Standing, 'rank'>>();
  for (const p of participants) {
    standingMap.set(p.id, {
      participantId: p.id,
      name: p.name,
      seed: p.seed,
      played: 0,
      wins: 0,
      losses: 0,
      draws: 0,
      points: 0,
      scoreFor: 0,
      scoreAgainst: 0,
      scoreDifference: 0,
    });
  }

  // Aggregate match results
  for (const match of matches) {
    if (match.status !== 'completed') continue;
    
    const p1Id = match.p1?.id;
    const p2Id = match.p2?.id;
    const p1Score = match.p1Score ?? 0;
    const p2Score = match.p2Score ?? 0;

    if (p1Id && standingMap.has(p1Id)) {
      const s1 = standingMap.get(p1Id)!;
      s1.played++;
      s1.scoreFor += p1Score;
      s1.scoreAgainst += p2Score;
      s1.scoreDifference = s1.scoreFor - s1.scoreAgainst;
      
      if (match.winnerId === p1Id) {
        s1.wins++;
        s1.points += winPoints;
      } else if (match.winnerId === null || match.winnerId === undefined) {
        s1.draws++;
        s1.points += drawPoints;
      } else {
        s1.losses++;
        s1.points += lossPoints;
      }
    }

    if (p2Id && standingMap.has(p2Id)) {
      const s2 = standingMap.get(p2Id)!;
      s2.played++;
      s2.scoreFor += p2Score;
      s2.scoreAgainst += p1Score;
      s2.scoreDifference = s2.scoreFor - s2.scoreAgainst;

      if (match.winnerId === p2Id) {
        s2.wins++;
        s2.points += winPoints;
      } else if (match.winnerId === null || match.winnerId === undefined) {
        s2.draws++;
        s2.points += drawPoints;
      } else {
        s2.losses++;
        s2.points += lossPoints;
      }
    }
  }

  // Convert map to array and sort
  const standings = Array.from(standingMap.values()) as Standing[];

  standings.sort((a, b) => {
    // 1. Points (descending)
    if (b.points !== a.points) return b.points - a.points;
    // 2. Wins (descending)
    if (b.wins !== a.wins) return b.wins - a.wins;
    // 3. Score Difference (descending)
    if (b.scoreDifference !== a.scoreDifference) return b.scoreDifference - a.scoreDifference;
    // 4. Score For (descending)
    if (b.scoreFor !== a.scoreFor) return b.scoreFor - a.scoreFor;
    // 5. Seed (ascending - lower seed is better/higher seed rank)
    return a.seed - b.seed;
  });

  // Assign ranks
  standings.forEach((s, idx) => {
    s.rank = idx + 1;
  });

  return standings;
}

/**
 * Calculates standings for Single Elimination or Double Elimination tournaments.
 */
export function calculateEliminationStandings(
  participants: Participant[],
  rounds: Round[],
  format: 'single' | 'double'
): Standing[] {
  // We want to determine final position for each participant.
  const standingMap = new Map<string, Standing>();
  for (const p of participants) {
    standingMap.set(p.id, {
      participantId: p.id,
      name: p.name,
      seed: p.seed,
      played: 0,
      wins: 0,
      losses: 0,
      draws: 0,
      points: 0,
      scoreFor: 0,
      scoreAgainst: 0,
      scoreDifference: 0,
      rank: 9999, // Will be set
    });
  }

  // Count matches played, wins, losses, etc.
  for (const r of rounds) {
    for (const m of r.matches) {
      if (m.status !== 'completed' && m.status !== 'bye') continue;

      const p1Id = m.p1?.id;
      const p2Id = m.p2?.id;

      if (p1Id && standingMap.has(p1Id)) {
        const s = standingMap.get(p1Id)!;
        if (m.status === 'completed') {
          s.played++;
          s.scoreFor += m.p1Score ?? 0;
          s.scoreAgainst += m.p2Score ?? 0;
          s.scoreDifference = s.scoreFor - s.scoreAgainst;
        }
        if (m.winnerId === p1Id || m.status === 'bye') {
          s.wins++;
        } else {
          s.losses++;
        }
      }

      if (p2Id && standingMap.has(p2Id)) {
        const s = standingMap.get(p2Id)!;
        if (m.status === 'completed') {
          s.played++;
          s.scoreFor += m.p2Score ?? 0;
          s.scoreAgainst += m.p1Score ?? 0;
          s.scoreDifference = s.scoreFor - s.scoreAgainst;
        }
        if (m.winnerId === p2Id) {
          s.wins++;
        } else {
          s.losses++;
        }
      }
    }
  }

  if (format === 'single') {
    // Rank in Single Elimination:
    // Determine the round in which each player lost.
    // The final round has the champion (winner) and runner-up (loser).
    // The previous round (semifinals) has 2 losers (3rd-4th).
    // The round before (quarterfinals) has 4 losers (5th-8th), etc.
    const lastRound = rounds[rounds.length - 1];
    if (lastRound && lastRound.matches.length > 0) {
      const finalMatch = lastRound.matches[0];
      if (finalMatch.status === 'completed') {
        const winnerId = finalMatch.winnerId;
        const loserId = finalMatch.loserId;
        if (winnerId && standingMap.has(winnerId)) standingMap.get(winnerId)!.rank = 1;
        if (loserId && standingMap.has(loserId)) standingMap.get(loserId)!.rank = 2;
      }
    }

    // Process all losers per round
    // We go backwards from the second to last round to round 0
    let rankOffset = 3;
    for (let rIdx = rounds.length - 2; rIdx >= 0; rIdx--) {
      const roundMatches = rounds[rIdx].matches;
      // Get all losers in this round
      const roundLosers: string[] = [];
      for (const m of roundMatches) {
        if (m.loserId) {
          roundLosers.push(m.loserId);
        }
      }

      // Sort round losers by their stats or seed to break ties within the same rank tier
      roundLosers.sort((idA, idB) => {
        const sA = standingMap.get(idA)!;
        const sB = standingMap.get(idB)!;
        if (sB.wins !== sA.wins) return sB.wins - sA.wins;
        if (sB.scoreDifference !== sA.scoreDifference) return sB.scoreDifference - sA.scoreDifference;
        return sA.seed - sB.seed;
      });

      // Assign ranks in this tier
      for (let i = 0; i < roundLosers.length; i++) {
        const loserId = roundLosers[i];
        if (standingMap.has(loserId)) {
          standingMap.get(loserId)!.rank = rankOffset + i;
        }
      }
      rankOffset += roundLosers.length;
    }

    // Set rank for players who haven't lost and aren't the champion (e.g. if tournament is in progress)
    let currentRank = 1;
    const sortedRemaining = Array.from(standingMap.values())
      .filter(s => s.rank === 9999)
      .sort((a, b) => {
        if (b.wins !== a.wins) return b.wins - a.wins;
        if (b.scoreDifference !== a.scoreDifference) return b.scoreDifference - a.scoreDifference;
        return a.seed - b.seed;
      });

    sortedRemaining.forEach(s => {
      s.rank = currentRank++;
    });

  } else {
    // Double Elimination standings
    // We find the Grand Final match (can be Grand Final reset)
    // The champion is the winner of Grand Final (or reset).
    // The runner-up is the loser of Grand Final (or reset).
    // The 3rd place is the loser of Losers Final.
    // The rest are determined by the Losers Bracket round they lost in, working backwards.
    
    // First, let's identify all matches in the tournament to easily find Grand Final and Losers rounds
    const allMatches = rounds.flatMap(r => r.matches);
    const grandFinalMatches = allMatches.filter(m => m.bracketType === 'grand_final' || m.bracketType === 'grand_final_reset');
    
    // Sort grand final matches by round index (reset matches come after)
    grandFinalMatches.sort((a, b) => {
      if (a.roundIndex !== b.roundIndex) return a.roundIndex - b.roundIndex;
      return a.bracketType === 'grand_final_reset' ? 1 : -1;
    });

    const lastGF = grandFinalMatches[grandFinalMatches.length - 1];
    if (lastGF && lastGF.status === 'completed') {
      const winnerId = lastGF.winnerId;
      const loserId = lastGF.loserId;
      if (winnerId && standingMap.has(winnerId)) standingMap.get(winnerId)!.rank = 1;
      if (loserId && standingMap.has(loserId)) standingMap.get(loserId)!.rank = 2;
    } else if (grandFinalMatches[0] && grandFinalMatches[0].status === 'completed') {
      // If it completed and there's no reset, or we are in between
      const gf1 = grandFinalMatches[0];
      const winnerId = gf1.winnerId;
      const loserId = gf1.loserId;
      // If winner was from Winners Bracket, tournament is done.
      // We'll set them as 1 and 2.
      if (winnerId && standingMap.has(winnerId)) standingMap.get(winnerId)!.rank = 1;
      if (loserId && standingMap.has(loserId)) standingMap.get(loserId)!.rank = 2;
    }

    // Now track Losers Bracket rounds.
    // Let's filter rounds that contain Losers Bracket matches.
    // In our DoubleElimination implementation, we put Losers matches in separate Rounds or we mark them.
    // Let's find all Losers matches, group them by their roundIndex, and process them in reverse.
    const losersMatches = allMatches.filter(m => m.bracketType === 'loser');
    const losersRoundsMap = new Map<number, Match[]>();
    for (const m of losersMatches) {
      if (!losersRoundsMap.has(m.roundIndex)) {
        losersRoundsMap.set(m.roundIndex, []);
      }
      losersRoundsMap.get(m.roundIndex)!.push(m);
    }

    const sortedLoserRoundIndices = Array.from(losersRoundsMap.keys()).sort((a, b) => b - a); // reverse order

    let rankOffset = 3;
    for (const rIdx of sortedLoserRoundIndices) {
      const rMatches = losersRoundsMap.get(rIdx)!;
      const roundLosers: string[] = [];
      for (const m of rMatches) {
        if (m.status === 'completed' && m.loserId) {
          roundLosers.push(m.loserId);
        }
      }

      // Sort losers of this round to resolve ties
      roundLosers.sort((idA, idB) => {
        const sA = standingMap.get(idA)!;
        const sB = standingMap.get(idB)!;
        if (sB.wins !== sA.wins) return sB.wins - sA.wins;
        if (sB.scoreDifference !== sA.scoreDifference) return sB.scoreDifference - sA.scoreDifference;
        return sA.seed - sB.seed;
      });

      for (let i = 0; i < roundLosers.length; i++) {
        const loserId = roundLosers[i];
        if (standingMap.has(loserId)) {
          standingMap.get(loserId)!.rank = rankOffset + i;
        }
      }
      rankOffset += roundLosers.length;
    }

    // Set rank for players who haven't lost or are still active
    let currentRank = 1;
    const sortedRemaining = Array.from(standingMap.values())
      .filter(s => s.rank === 9999)
      .sort((a, b) => {
        if (b.wins !== a.wins) return b.wins - a.wins;
        if (b.scoreDifference !== a.scoreDifference) return b.scoreDifference - a.scoreDifference;
        return a.seed - b.seed;
      });

    sortedRemaining.forEach(s => {
      s.rank = currentRank++;
    });
  }

  // Return sorted standings by rank
  return Array.from(standingMap.values()).sort((a, b) => a.rank - b.rank);
}
