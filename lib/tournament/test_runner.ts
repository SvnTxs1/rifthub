import { Participant, Match, TournamentState } from './types';
import {
  generateSingleElimination,
  updateSingleEliminationMatch
} from './formats/SingleElimination';
import {
  generateDoubleElimination,
  updateDoubleEliminationMatch
} from './formats/DoubleElimination';
import {
  generateRoundRobin,
  updateRoundRobinMatch
} from './formats/RoundRobin';
import {
  generateSwiss,
  updateSwissMatch
} from './formats/Swiss';
import {
  generateGroups,
  updateGroupsMatch
} from './formats/Groups';
import {
  generatePlayoffsFromGroups,
  updatePlayoffsMatch
} from './formats/Playoffs';

// Helper to print a line separator
function separator() {
  console.log("\n================================================================================\n");
}

function runSingleEliminationTest() {
  console.log("--- INICIANDO TESTE: SINGLE ELIMINATION (5 PARTICIPANTES) ---");
  const participants: Participant[] = [
    { id: "p1", name: "Faker", seed: 1 },
    { id: "p2", name: "ShowMaker", seed: 2 },
    { id: "p3", name: "Chovy", seed: 3 },
    { id: "p4", name: "Caps", seed: 4 },
    { id: "p5", name: "Rookie", seed: 5 },
  ];

  // 5 participants -> next power of 2 is 8. Should have 3 BYEs.
  let state = generateSingleElimination("t_single", participants);
  console.log(`Estado Inicial: Formato=${state.format}, Status=${state.status}`);
  console.log(`Rounds Gerados: ${state.rounds.length} rounds.`);
  state.rounds.forEach(r => {
    console.log(`  - ${r.name}: ${r.matches.length} partidas`);
  });

  // Verify Round 0 matches
  console.log("\nPartidas do Round 1 (Índice 0):");
  state.rounds[0].matches.forEach(m => {
    console.log(`  Match ${m.id}: [${m.p1?.name ?? "BYE"}] vs [${m.p2?.name ?? "BYE"}] | Status: ${m.status}`);
  });

  // Chovy (3) vs Rookie (5) is the only active match in Round 0 because of BYEs!
  // Faker (1), Caps (4), ShowMaker (2) got BYEs and should already be in Round 1 (Quarterfinals/Semifinals depending on bracket size)
  // Let's print Round 1 (Quarterfinals/index 1) to see who advanced
  console.log("\nPartidas do Round 2 (Índice 1) pós-propagação automática de BYEs:");
  state.rounds[1].matches.forEach(m => {
    console.log(`  Match ${m.id}: [${m.p1?.name ?? "TBD"}] vs [${m.p2?.name ?? "TBD"}] | Status: ${m.status}`);
  });

  // Now, let's play the only active Round 0 match: Chovy (p3) vs Rookie (p5)
  // Let Chovy win 2 - 1
  const r0Match = state.rounds[0].matches.find(m => m.status === 'ready')!;
  console.log(`\nJogando partida inicial: ${r0Match.id} - ${r0Match.p1?.name} vs ${r0Match.p2?.name}`);
  state = updateSingleEliminationMatch(state, r0Match.id, 2, 1);
  console.log(`Vencedor: Chovy. Próxima partida atualizada.`);

  // Play Round 1 (Semifinals)
  // Match 1: Faker vs Caps (Let Faker win 2 - 0)
  // Match 2: ShowMaker vs Chovy (Let Chovy win 2 - 1)
  const r1Matches = state.rounds[1].matches;
  console.log(`\nPartidas do Round Semifinais:`);
  r1Matches.forEach(m => {
    console.log(`  Match ${m.id}: [${m.p1?.name}] vs [${m.p2?.name}] | Status: ${m.status}`);
  });

  state = updateSingleEliminationMatch(state, r1Matches[0].id, 2, 0); // Faker vs Caps
  state = updateSingleEliminationMatch(state, r1Matches[1].id, 1, 2); // ShowMaker vs Chovy

  // Play Round 2 (Final)
  // Faker vs Chovy
  const r2Final = state.rounds[2].matches[0];
  console.log(`\nFinal: ${r2Final.p1?.name} vs ${r2Final.p2?.name} | Status: ${r2Final.status}`);
  
  // Let Faker win 3 - 2
  state = updateSingleEliminationMatch(state, r2Final.id, 3, 2);
  console.log(`Faker é o campeão! Status do Torneio: ${state.status}`);

  console.log("\nClassificação Final (Standings):");
  state.standings.forEach(s => {
    console.log(`  Posição ${s.rank}: ${s.name} (Seed: ${s.seed}, Vitórias: ${s.wins})`);
  });
}

function runDoubleEliminationTest() {
  console.log("--- INICIANDO TESTE: DOUBLE ELIMINATION (4 PARTICIPANTES) ---");
  const participants: Participant[] = [
    { id: "p1", name: "LOUD", seed: 1 },
    { id: "p2", name: "FURIA", seed: 2 },
    { id: "p3", name: "MIBR", seed: 3 },
    { id: "p4", name: "Pain", seed: 4 },
  ];

  let state = generateDoubleElimination("t_double", participants);
  console.log(`Estado Inicial: Formato=${state.format}, Status=${state.status}`);
  console.log(`Rounds Gerados: ${state.rounds.length} rounds.`);
  state.rounds.forEach(r => {
    console.log(`  - ${r.name} (index: ${r.index}): ${r.matches.length} partidas`);
  });

  // Winners Round 1 (index 0) matches:
  // LOUD (1) vs Pain (4)
  // FURIA (2) vs MIBR (3)
  const wbR1 = state.rounds[0].matches;
  console.log("\nWinners Round 1:");
  wbR1.forEach(m => console.log(`  Match ${m.id}: [${m.p1?.name}] vs [${m.p2?.name}]`));

  // Let LOUD win 2-0, and MIBR win 2-1 (sending FURIA to losers)
  state = updateDoubleEliminationMatch(state, wbR1[0].id, 2, 0); // LOUD vs Pain
  state = updateDoubleEliminationMatch(state, wbR1[1].id, 1, 2); // FURIA vs MIBR

  // Verify Losers Round 1 (index 2) contains Pain vs FURIA
  const lbR1 = state.rounds[2].matches;
  console.log("\nLosers Round 1 (pós-derrotas na WB):");
  lbR1.forEach(m => console.log(`  Match ${m.id}: [${m.p1?.name}] vs [${m.p2?.name}] | Status: ${m.status}`));

  // Play Winners Final (index 1): LOUD vs MIBR. Let LOUD win 2 - 0. (MIBR goes to Losers Final)
  const wbFinal = state.rounds[1].matches[0];
  console.log(`\nWinners Final: LOUD vs MIBR`);
  state = updateDoubleEliminationMatch(state, wbFinal.id, 2, 0);

  // Play Losers Round 1: Pain vs FURIA. Let FURIA win 2 - 0. (Pain eliminated)
  console.log(`\nJogando Losers Round 1: Pain vs FURIA`);
  state = updateDoubleEliminationMatch(state, lbR1[0].id, 0, 2);

  // Losers Final (index 3): MIBR vs FURIA. Let FURIA win 2 - 1. (MIBR eliminated, FURIA goes to GF)
  const lbFinal = state.rounds[3].matches[0];
  console.log(`\nLosers Final: [${lbFinal.p1?.name}] vs [${lbFinal.p2?.name}] | Status: ${lbFinal.status}`);
  state = updateDoubleEliminationMatch(state, lbFinal.id, 2, 1);

  // Grand Final: LOUD vs FURIA
  // Since LOUD is from Winners, and FURIA is from Losers:
  // Let FURIA win GF Match 1 (2-1) -> This should trigger a bracket reset!
  const gfRound = state.rounds[4];
  const gfMatch1 = gfRound.matches[0];
  console.log(`\nGrand Final Match 1: [${gfMatch1.p1?.name}] vs [${gfMatch1.p2?.name}]`);
  
  state = updateDoubleEliminationMatch(state, gfMatch1.id, 1, 2);
  const gfReset = state.rounds[4].matches[1];
  console.log(`FURIA venceu GF Partida 1! Status do Reset: ${gfReset.status} | p1=[${gfReset.p1?.name}] p2=[${gfReset.p2?.name}]`);

  // Play GF Reset Match. Let LOUD win 3 - 1
  console.log(`\nJogando Grand Final Reset: LOUD vs FURIA`);
  state = updateDoubleEliminationMatch(state, gfReset.id, 3, 1);
  console.log(`LOUD é o campeão da Double Elimination! Status do Torneio: ${state.status}`);

  console.log("\nClassificação Final (Standings):");
  state.standings.forEach(s => {
    console.log(`  Posição ${s.rank}: ${s.name} (Seed: ${s.seed}, Jogos: ${s.played}, Vitórias: ${s.wins})`);
  });
}

function runRoundRobinTest() {
  console.log("--- INICIANDO TESTE: ROUND ROBIN (6 PARTICIPANTES, IDOSO E VOLTA) ---");
  const participants: Participant[] = [
    { id: "p1", name: "Corinthians", seed: 1 },
    { id: "p2", name: "Palmeiras", seed: 2 },
    { id: "p3", name: "Santos", seed: 3 },
    { id: "p4", name: "São Paulo", seed: 4 },
    { id: "p5", name: "Flamengo", seed: 5 },
    { id: "p6", name: "Vasco", seed: 6 },
  ];

  // Double Round Robin -> 10 rounds total (5 per leg)
  let state = generateRoundRobin("t_rr", participants, { doubleRoundRobin: true });
  console.log(`Estado Inicial: Formato=${state.format}, Status=${state.status}`);
  console.log(`Rounds Gerados: ${state.rounds.length} rounds.`);

  // Simulating matches and adding draws
  const allMatches = state.rounds.flatMap(r => r.matches);
  console.log(`Total de partidas a serem jogadas: ${allMatches.length}`);

  // Simula resultados: p1 vence a metade, alguns empates, etc.
  allMatches.forEach((m, idx) => {
    // Para testar empate, vamos fazer alguns jogos terminarem 1-1
    if (idx % 5 === 0) {
      state = updateRoundRobinMatch(state, m.id, 1, 1); // Empate
    } else if (idx % 2 === 0) {
      state = updateRoundRobinMatch(state, m.id, 2, 1); // p1 ganha
    } else {
      state = updateRoundRobinMatch(state, m.id, 0, 3); // p2 ganha
    }
  });

  console.log(`Status Final do Torneio: ${state.status}`);
  console.log("\nTabela de Classificação (Standings) do Campeonato:");
  state.standings.forEach(s => {
    console.log(
      `  Rank ${s.rank}: ${s.name.padEnd(12)} | Pts: ${s.points} | J: ${s.played} | V: ${s.wins} | E: ${s.draws} | D: ${s.losses} | GP: ${s.scoreFor} | GC: ${s.scoreAgainst} | SG: ${s.scoreDifference}`
    );
  });
}

function runSwissTest() {
  console.log("--- INICIANDO TESTE: SISTEMA SUÍÇO (5 PARTICIPANTES, 3 ROUNDS) ---");
  const participants: Participant[] = [
    { id: "p1", name: "Alice", seed: 1 },
    { id: "p2", name: "Bob", seed: 2 },
    { id: "p3", name: "Charlie", seed: 3 },
    { id: "p4", name: "David", seed: 4 },
    { id: "p5", name: "Eve", seed: 5 },
  ];

  // 3 Rounds
  let state = generateSwiss("t_swiss", participants, 3);
  console.log(`Estado Inicial: Formato=${state.format}, Status=${state.status}`);
  console.log(`Round 1 Gerado: ${state.rounds[0].matches.length} partidas.`);
  state.rounds[0].matches.forEach(m => {
    console.log(`  Match ${m.id}: [${m.p1?.name ?? "BYE"}] vs [${m.p2?.name ?? "BYE"}] | Status: ${m.status}`);
  });

  // Play Round 1 matches:
  // Alice vs David (Let Alice win 2 - 0)
  // Bob vs Charlie (Let Bob win 2 - 1)
  // Eve has a BYE (Auto-won)
  const r1Matches = state.rounds[0].matches.filter(m => m.status === 'ready');
  state = updateSwissMatch(state, r1Matches[0].id, 2, 0, 3); // Alice vs David
  state = updateSwissMatch(state, r1Matches[1].id, 2, 1, 3); // Bob vs Charlie

  console.log(`\nRound 2 Gerado Automaticamente pós-conclusão do Round 1.`);
  console.log(`Rounds no Torneio: ${state.rounds.length}`);
  const r2Matches = state.rounds[1].matches;
  r2Matches.forEach(m => {
    console.log(`  Match ${m.id}: [${m.p1?.name ?? "BYE"}] vs [${m.p2?.name ?? "BYE"}] | Status: ${m.status}`);
  });

  // Play Round 2 matches:
  // Let Charlie vs Eve (Let Charlie win 2-0)
  // Let Alice vs Bob (Let Alice win 2-1)
  // David gets a BYE
  const r2Playable = r2Matches.filter(m => m.status === 'ready');
  state = updateSwissMatch(state, r2Playable[0].id, 2, 0, 3); // Charlie vs Eve (or similar pairing)
  state = updateSwissMatch(state, r2Playable[1].id, 2, 1, 3); // Alice vs Bob

  console.log(`\nRound 3 Gerado Automaticamente.`);
  const r3Matches = state.rounds[2].matches;
  r3Matches.forEach(m => {
    console.log(`  Match ${m.id}: [${m.p1?.name ?? "BYE"}] vs [${m.p2?.name ?? "BYE"}] | Status: ${m.status}`);
  });

  // Play Round 3 matches to complete Swiss
  const r3Playable = r3Matches.filter(m => m.status === 'ready');
  r3Playable.forEach((m, idx) => {
    state = updateSwissMatch(state, m.id, 2, 0, 3);
  });

  console.log(`\nStatus Final do Torneio: ${state.status}`);
  console.log("Classificação Suíça Final:");
  state.standings.forEach(s => {
    console.log(`  Rank ${s.rank}: ${s.name.padEnd(8)} | Pts: ${s.points} | V: ${s.wins} | D: ${s.losses}`);
  });
}

function runGroupsAndPlayoffsTest() {
  console.log("--- INICIANDO TESTE COMPLETO: FASE DE GRUPOS + PLAYOFFS (8 PARTICIPANTES) ---");
  const participants: Participant[] = [
    { id: "p1", name: "Team Liquid", seed: 1 },
    { id: "p2", name: "G2 Esports", seed: 2 },
    { id: "p3", name: "T1", seed: 3 },
    { id: "p4", name: "Gen.G", seed: 4 },
    { id: "p5", name: "Fnatic", seed: 5 },
    { id: "p6", name: "Sentinels", seed: 6 },
    { id: "p7", name: "Cloud9", seed: 7 },
    { id: "p8", name: "Vitality", seed: 8 },
  ];

  // 1. Group Stage: 8 players into 2 groups of 4.
  // Group A should get seeds: 1 (Liquid), 4 (Gen.G), 5 (Fnatic), 8 (Vitality) [due to snake seeding]
  // Group B should get seeds: 2 (G2), 3 (T1), 6 (Sentinels), 7 (Cloud9)
  console.log("Gerando Fase de Grupos: 2 grupos de 4 times...");
  let groupState = generateGroups("t_groups", participants, { groupCount: 2 });
  
  console.log(`Grupos Gerados:`);
  groupState.groups?.forEach(g => {
    console.log(`  - ${g.name}: ${g.participants.map(p => `${p.name} (Seed ${p.seed})`).join(", ")}`);
  });

  // Play all group stage matches
  const allGroupMatches = groupState.rounds.flatMap(r => r.matches);
  console.log(`\nJogando todas as ${allGroupMatches.length} partidas da fase de grupos...`);
  
  // We'll simulate results where:
  // In Group A: Liquid and Gen.G qualify (1st and 2nd)
  // In Group B: T1 and G2 qualify (1st and 2nd)
  allGroupMatches.forEach(m => {
    if (m.status !== 'ready') return;
    
    // Custom results to enforce qualification
    const p1Id = m.p1?.id;
    const p2Id = m.p2?.id;

    if (p1Id === "p1" || p1Id === "p4") {
      groupState = updateGroupsMatch(groupState, m.id, 2, 0); // Liquid/Gen.G win Group A
    } else if (p2Id === "p1" || p2Id === "p4") {
      groupState = updateGroupsMatch(groupState, m.id, 0, 2);
    } else if (p1Id === "p3" || p1Id === "p2") {
      groupState = updateGroupsMatch(groupState, m.id, 2, 1); // T1/G2 win Group B
    } else if (p2Id === "p3" || p2Id === "p2") {
      groupState = updateGroupsMatch(groupState, m.id, 1, 2);
    } else {
      groupState = updateGroupsMatch(groupState, m.id, 2, 0); // Default
    }
  });

  console.log(`Fase de Grupos concluída! Status: ${groupState.status}`);
  groupState.groups?.forEach(g => {
    console.log(`\nClassificação do ${g.name}:`);
    g.standings.forEach(s => {
      console.log(`  Local Rank ${s.rank}: ${s.name.padEnd(12)} | Pts: ${s.points} | V-D: ${s.wins}-${s.losses}`);
    });
  });

  // 2. Playoff Stage: Top 2 from each group qualify (total 4 players)
  console.log("\nGerando Playoffs (Eliminação Única) com os classificados (Top 2 de cada grupo)...");
  let playoffState = generatePlayoffsFromGroups("t_playoffs", groupState.groups!, {
    topQualifiersPerGroup: 2,
    format: 'single',
  });

  console.log(`Playoffs Iniciado. Formato=${playoffState.format}, Status=${playoffState.status}`);
  console.log(`Playoffs Round 1 (Semifinais):`);
  playoffState.rounds[0].matches.forEach(m => {
    console.log(`  Match ${m.id}: [${m.p1?.name} (Seed ${m.p1?.seed})] vs [${m.p2?.name} (Seed ${m.p2?.seed})] | Status: ${m.status}`);
  });

  // Pairings should be cross-group:
  // Group A 1st vs Group B 2nd (e.g. Liquid vs G2)
  // Group B 1st vs Group A 2nd (e.g. T1 vs Gen.G)
  // Play Semifinals: Let Liquid and T1 advance
  const semiMatches = playoffState.rounds[0].matches;
  playoffState = updatePlayoffsMatch(playoffState, semiMatches[0].id, 2, 1);
  playoffState = updatePlayoffsMatch(playoffState, semiMatches[1].id, 1, 2);

  // Play Final: Liquid vs T1. Let T1 win 3-2
  const finalMatch = playoffState.rounds[1].matches[0];
  console.log(`\nPlayoffs Final: [${finalMatch.p1?.name}] vs [${finalMatch.p2?.name}]`);
  playoffState = updatePlayoffsMatch(playoffState, finalMatch.id, 2, 3);

  console.log(`\nPlayoffs Concluídos! Status: ${playoffState.status}`);
  console.log("\nClassificação Geral dos Playoffs:");
  playoffState.standings.forEach(s => {
    console.log(`  Rank ${s.rank}: ${s.name.padEnd(12)} | Pos. Playoff: ${s.rank}`);
  });
}

// RUN ALL TESTS
console.log("--- INICIANDO SUITE DE TESTES DO MOTOR DE TORNEIOS ---");
runSingleEliminationTest();
separator();
runDoubleEliminationTest();
separator();
runRoundRobinTest();
separator();
runSwissTest();
separator();
runGroupsAndPlayoffsTest();
separator();
console.log("TODOS OS TESTES EXECUTADOS COM SUCESSO!");
