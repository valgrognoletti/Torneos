import { TEAMS } from '../data/teams';

export function shuffleArray(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function getFilteredTeams(activeFilters = []) {
  if (!activeFilters || activeFilters.length === 0) {
    return TEAMS;
  }

  return TEAMS.filter((team) => {
    if (activeFilters.includes('national') && team.type === 'national') {
      return true;
    }
    if (activeFilters.includes('five_stars') && team.stars === 5) {
      return true;
    }
    if (activeFilters.includes('liga_argentina') && team.league === 'Liga Argentina') {
      return true;
    }
    if (activeFilters.includes('mid_stars') && team.stars >= 4 && team.stars <= 4.5) {
      return true;
    }
    return false;
  });
}

export function generateCompetitors(playerNames, mode = '1v1') {
  const cleaned = playerNames
    .map((name) => name.trim())
    .filter(Boolean);

  if (mode === '2v2') {
    const shuffled = shuffleArray(cleaned);
    const competitors = [];
    for (let i = 0; i < shuffled.length; i += 2) {
      const p1 = shuffled[i];
      const p2 = shuffled[i + 1];
      if (p2) {
        competitors.push({
          id: `comp-${competitors.length + 1}`,
          name: `${p1} & ${p2}`,
          players: [p1, p2],
          isSolo: false,
          team: null,
        });
      } else {
        competitors.push({
          id: `comp-${competitors.length + 1}`,
          name: `${p1} (Solo)`,
          players: [p1],
          isSolo: true,
          team: null,
        });
      }
    }
    return competitors;
  }

  return cleaned.map((player, index) => ({
    id: `comp-${index + 1}`,
    name: player,
    players: [player],
    isSolo: false,
    team: null,
  }));
}

export function assignRandomTeams(competitors, activeFilters = []) {
  const filteredPool = shuffleArray(getFilteredTeams(activeFilters));
  const usedNames = new Set(filteredPool.map((t) => t.name));

  // If there are more competitors than teams in the selected filters,
  // pad the pool with remaining teams without duplicates.
  if (filteredPool.length < competitors.length) {
    const fallback = shuffleArray(TEAMS.filter((t) => !usedNames.has(t.name)));
    filteredPool.push(...fallback);
  }

  return competitors.map((comp, index) => ({
    ...comp,
    team: filteredPool[index % filteredPool.length],
  }));
}

export function rerollSingleCompetitorTeam(competitors, competitorId, activeFilters = []) {
  const currentComp = competitors.find((c) => c.id === competitorId);
  const currentTeamName = currentComp?.team?.name;
  const takenByOthers = new Set(
    competitors
      .filter((c) => c.id !== competitorId && c.team)
      .map((c) => c.team.name)
  );

  const filteredPool = getFilteredTeams(activeFilters);
  let candidates = filteredPool.filter(
    (team) => !takenByOthers.has(team.name) && team.name !== currentTeamName
  );

  if (candidates.length === 0) {
    candidates = TEAMS.filter(
      (team) => !takenByOthers.has(team.name) && team.name !== currentTeamName
    );
  }

  if (candidates.length === 0) {
    candidates = filteredPool.filter((team) => team.name !== currentTeamName);
  }

  if (candidates.length === 0) {
    return competitors;
  }

  const nextTeam = candidates[Math.floor(Math.random() * candidates.length)];

  return competitors.map((comp) =>
    comp.id === competitorId ? { ...comp, team: nextTeam } : comp
  );
}
