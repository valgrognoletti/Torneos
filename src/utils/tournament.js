import { shuffleArray } from './randomizer';

export function generateLeagueMatches(competitors) {
  if (!competitors || competitors.length < 2) {
    return [];
  }

  const ids = shuffleArray(competitors.map((c) => c.id));
  if (ids.length % 2 !== 0) {
    ids.push(null); // Virtual BYE for odd competitor counts
  }

  const total = ids.length;
  const totalRounds = total - 1;
  const half = total / 2;
  const matches = [];
  const rotation = [...ids];

  for (let roundIdx = 0; roundIdx < totalRounds; roundIdx += 1) {
    const roundNumber = roundIdx + 1;

    for (let i = 0; i < half; i += 1) {
      const sideA = rotation[i];
      const sideB = rotation[total - 1 - i];

      if (!sideA || !sideB) {
        continue; // Skip BYE match; LeagueView shows resting competitor
      }

      const flip = (roundIdx + i) % 2 === 1;
      const homeId = flip ? sideB : sideA;
      const awayId = flip ? sideA : sideB;

      matches.push({
        id: `league-r${roundNumber}-m${matches.length + 1}`,
        round: roundNumber,
        homeId,
        awayId,
        homeGoals: null,
        awayGoals: null,
        played: false,
      });
    }

    // Circle method rotation: keep index 0 fixed, rotate the rest clockwise
    const last = rotation.pop();
    rotation.splice(1, 0, last);
  }

  return matches;
}

export function calculateLeagueStandings(competitors, matches) {
  const table = new Map();

  for (const comp of competitors) {
    table.set(comp.id, {
      competitorId: comp.id,
      name: comp.name,
      team: comp.team,
      isSolo: comp.isSolo,
      PJ: 0,
      PG: 0,
      PE: 0,
      PP: 0,
      GF: 0,
      GC: 0,
      DIF: 0,
      PTS: 0,
    });
  }

  for (const match of matches) {
    if (!match.played || match.homeGoals === null || match.awayGoals === null) {
      continue;
    }

    const home = table.get(match.homeId);
    const away = table.get(match.awayId);
    if (!home || !away) continue;

    const hg = Number(match.homeGoals);
    const ag = Number(match.awayGoals);

    home.PJ += 1;
    away.PJ += 1;
    home.GF += hg;
    home.GC += ag;
    away.GF += ag;
    away.GC += hg;

    if (hg > ag) {
      home.PG += 1;
      home.PTS += 3;
      away.PP += 1;
    } else if (ag > hg) {
      away.PG += 1;
      away.PTS += 3;
      home.PP += 1;
    } else {
      home.PE += 1;
      away.PE += 1;
      home.PTS += 1;
      away.PTS += 1;
    }
  }

  const rows = Array.from(table.values()).map((row) => ({
    ...row,
    DIF: row.GF - row.GC,
  }));

  rows.sort((a, b) => {
    if (b.PTS !== a.PTS) return b.PTS - a.PTS;
    if (b.DIF !== a.DIF) return b.DIF - a.DIF;
    if (b.GF !== a.GF) return b.GF - a.GF;
    return a.name.localeCompare(b.name, 'es');
  });

  return rows;
}

function getBalancedMatchOrder(count) {
  if (count <= 1) return [0];
  const half = count / 2;
  const sub = getBalancedMatchOrder(half);
  const result = [];
  for (let i = 0; i < sub.length; i += 1) {
    result.push(sub[i]);
    result.push(sub[i] + half);
  }
  return result;
}

export function getRoundName(round, totalRounds) {
  const fromFinal = totalRounds - round;
  if (fromFinal === 0) return 'Final';
  if (fromFinal === 1) return 'Semifinal';
  if (fromFinal === 2) return 'Cuartos de final';
  if (fromFinal === 3) return 'Octavos de final';
  return `Ronda ${round}`;
}

export function generateKnockoutBracket(competitors) {
  if (!competitors || competitors.length < 2) {
    return [];
  }

  const shuffled = shuffleArray(competitors);
  const n = shuffled.length;

  let bracketSize = 2;
  while (bracketSize < n) {
    bracketSize *= 2;
  }

  const totalRounds = Math.log2(bracketSize);
  const firstRoundMatchesCount = bracketSize / 2;
  const numByes = bracketSize - n;

  // Distribute BYEs symmetrically across bracket halves so no two BYEs face each other
  const balancedOrder = getBalancedMatchOrder(firstRoundMatchesCount);
  const byeMatchIndices = new Set(balancedOrder.slice(0, numByes));

  const matches = [];
  let compCursor = 0;

  // Build Round 1
  for (let i = 0; i < firstRoundMatchesCount; i += 1) {
    const isBye = byeMatchIndices.has(i);
    const home = shuffled[compCursor++] || null;
    const away = isBye ? null : shuffled[compCursor++] || null;

    const nextRound = totalRounds > 1 ? 2 : null;
    const nextMatchIndex = Math.floor(i / 2);

    matches.push({
      id: `ko-r1-m${i}`,
      round: 1,
      totalRounds,
      roundName: getRoundName(1, totalRounds),
      matchIndex: i,
      homeId: home?.id || null,
      awayId: away?.id || null,
      homeGoals: null,
      awayGoals: null,
      penaltyWinnerId: null,
      isBye,
      played: isBye,
      winnerId: isBye ? home?.id || null : null,
      nextMatchId: nextRound ? `ko-r${nextRound}-m${nextMatchIndex}` : null,
      nextSlot: i % 2 === 0 ? 'homeId' : 'awayId',
    });
  }

  // Build Round 2 .. Final
  for (let round = 2; round <= totalRounds; round += 1) {
    const matchesInRound = bracketSize / 2 ** round;
    for (let i = 0; i < matchesInRound; i += 1) {
      const nextRound = round < totalRounds ? round + 1 : null;
      const nextMatchIndex = Math.floor(i / 2);

      matches.push({
        id: `ko-r${round}-m${i}`,
        round,
        totalRounds,
        roundName: getRoundName(round, totalRounds),
        matchIndex: i,
        homeId: null,
        awayId: null,
        homeGoals: null,
        awayGoals: null,
        penaltyWinnerId: null,
        isBye: false,
        played: false,
        winnerId: null,
        nextMatchId: nextRound ? `ko-r${nextRound}-m${nextMatchIndex}` : null,
        nextSlot: i % 2 === 0 ? 'homeId' : 'awayId',
      });
    }
  }

  // Propagate Round 1 BYE winners into Round 2
  const byId = new Map(matches.map((m) => [m.id, m]));
  for (const m of matches) {
    if (m.round === 1 && m.isBye && m.winnerId && m.nextMatchId) {
      const nextMatch = byId.get(m.nextMatchId);
      if (nextMatch) {
        nextMatch[m.nextSlot] = m.winnerId;
      }
    }
  }

  return matches;
}

export function advanceWinnerInBracket(
  matches,
  matchId,
  homeGoals,
  awayGoals,
  penaltyWinnerId = null
) {
  const updated = matches.map((m) => ({ ...m }));
  const byId = new Map(updated.map((m) => [m.id, m]));

  const target = byId.get(matchId);
  if (!target || target.isBye) {
    return updated;
  }

  const hg = Number(homeGoals);
  const ag = Number(awayGoals);
  let winnerId = null;

  if (hg > ag) {
    winnerId = target.homeId;
  } else if (ag > hg) {
    winnerId = target.awayId;
  } else {
    winnerId = penaltyWinnerId;
  }

  target.homeGoals = hg;
  target.awayGoals = ag;
  target.penaltyWinnerId = hg === ag ? winnerId : null;
  target.played = true;
  target.winnerId = winnerId;

  // Propagate winner forward and reset downstream matches if the advancing competitor changed
  let current = target;
  while (current.nextMatchId) {
    const nextMatch = byId.get(current.nextMatchId);
    if (!nextMatch) break;

    const previousSlotOccupant = nextMatch[current.nextSlot];
    if (previousSlotOccupant === current.winnerId) {
      break;
    }

    nextMatch[current.nextSlot] = current.winnerId;
    nextMatch.homeGoals = null;
    nextMatch.awayGoals = null;
    nextMatch.penaltyWinnerId = null;
    nextMatch.played = false;
    nextMatch.winnerId = null;

    current = nextMatch;
  }

  return updated;
}
