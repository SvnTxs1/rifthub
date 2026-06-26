import { Participant } from '../types';

/**
 * Returns the next power of 2 greater than or equal to n.
 * Minimum returned is 2.
 */
export function nextPowerOfTwo(n: number): number {
  if (n <= 2) return 2;
  return Math.pow(2, Math.ceil(Math.log2(n)));
}

/**
 * Generates the classic bracket seed ordering for a given power of 2 count.
 * E.g., for count = 8: [1, 8, 4, 5, 2, 7, 3, 6]
 * This ensures that high seeds don't play each other until the final rounds.
 */
export function getBracketSeeds(count: number): number[] {
  let seeds = [1];
  while (seeds.length < count) {
    const nextSeeds: number[] = [];
    const target = seeds.length * 2 + 1;
    for (const seed of seeds) {
      nextSeeds.push(seed);
      nextSeeds.push(target - seed);
    }
    seeds = nextSeeds;
  }
  return seeds;
}

/**
 * Takes a list of participants and returns a list of size P (next power of 2)
 * filled with participants in the correct bracket order.
 * Positions that do not have a participant (due to P > N) are filled with null (BYEs).
 */
export function distributeParticipantsForBracket(participants: Participant[]): (Participant | null)[] {
  const N = participants.length;
  const P = nextPowerOfTwo(N);
  
  // Sort participants by seed to ensure correct mapping
  const sortedParticipants = [...participants].sort((a, b) => a.seed - b.seed);
  
  // Create a map of seed -> Participant
  const participantMap = new Map<number, Participant>();
  sortedParticipants.forEach((p, idx) => {
    // If seeds are not normalized 1..N, we map them based on index (1-based)
    // to match standard seeding logic.
    participantMap.set(p.seed, p);
  });
  
  // Get seed order for bracket of size P
  const seedOrder = getBracketSeeds(P);
  
  // Map seed order to participants
  return seedOrder.map(seed => {
    // If the seed corresponds to a valid participant index (1-based)
    // we use it, otherwise it's a BYE.
    // If the participant's original seed is in the map, use it.
    // Fallback: If participants are not seeded 1..N, we use their position in the sorted list.
    const p = participantMap.get(seed) || (seed <= N ? sortedParticipants[seed - 1] : null);
    return p;
  });
}
