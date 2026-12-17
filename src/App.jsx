import { useEffect, useMemo, useState } from 'react';
import BracketView from './components/BracketView';
import Header from './components/Header';
import { HouseRulesBanner, HouseRulesModal } from './components/HouseRules';
import LeagueView from './components/LeagueView';
import MatchBanner from './components/MatchBanner';
import MatchEditModal from './components/MatchEditModal';
import SetupView from './components/SetupView';
import { loadTournamentState, saveTournamentState, clearTournamentState } from './utils/storage';
import {
  advanceWinnerInBracket,
  calculateLeagueStandings,
  generateKnockoutBracket,
  generateLeagueMatches,
} from './utils/tournament';

const DEFAULT_STATE = {
  phase: 'setup', // 'setup' | 'active'
  players: [],
  mode: '1v1', // '1v1' | '2v2'
  format: 'knockout', // 'knockout' | 'league'
  houseRule: 'El último paga la coca y los hielos',
  activeFilters: [],
  competitors: [],
  matches: [],
};

export default function App() {
  const [state, setState] = useState(() => {
    const saved = loadTournamentState();
    return saved ? { ...DEFAULT_STATE, ...saved } : DEFAULT_STATE;
  });

  const [houseRuleModalOpen, setHouseRuleModalOpen] = useState(false);
  const [editingMatch, setEditingMatch] = useState(null);

  useEffect(() => {
    saveTournamentState(state);
  }, [state]);

  const competitorsById = useMemo(
    () => new Map(state.competitors.map((c) => [c.id, c])),
    [state.competitors]
  );

  // Determine current match in play & next queued match
  const { currentMatch, nextMatch, champion, lastPlace } = useMemo(() => {
    if (state.phase !== 'active') {
      return {
        currentMatch: null,
        nextMatch: null,
        champion: null,
        lastPlace: null,
      };
    }

    if (state.format === 'league') {
      const unplayed = state.matches.filter((m) => !m.played);
      const curr = unplayed[0] || null;
      const next = unplayed[1] || null;

      if (!curr && state.matches.length > 0) {
        const standings = calculateLeagueStandings(
          state.competitors,
          state.matches
        );
        const top = standings[0]
          ? competitorsById.get(standings[0].competitorId)
          : null;
        const bottom =
          standings.length > 1
            ? competitorsById.get(standings[standings.length - 1].competitorId)
            : null;
        return {
          currentMatch: null,
          nextMatch: null,
          champion: top,
          lastPlace: bottom,
        };
      }

      return {
        currentMatch: curr,
        nextMatch: next,
        champion: null,
        lastPlace: null,
      };
    }

    // Knockout format: ready matches have both homeId & awayId and are not BYEs
    const readyUnplayed = state.matches.filter(
      (m) => !m.played && !m.isBye && m.homeId && m.awayId
    );
    const curr = readyUnplayed[0] || null;
    const next = readyUnplayed[1] || null;

    const finalMatch = state.matches.reduce(
      (acc, m) => (!acc || m.round > acc.round ? m : acc),
      null
    );

    if (finalMatch?.played && finalMatch.winnerId) {
      const champ = competitorsById.get(finalMatch.winnerId) || null;
      return {
        currentMatch: null,
        nextMatch: null,
        champion: champ,
        lastPlace: null,
      };
    }

    return {
      currentMatch: curr,
      nextMatch: next,
      champion: null,
      lastPlace: null,
    };
  }, [state.phase, state.format, state.matches, state.competitors, competitorsById]);

  const handleChangePlayers = (newPlayers) => {
    setState((prev) => ({
      ...prev,
      players: newPlayers,
      // Reset drawn competitors if player roster changes so teams/pairs stay consistent
      competitors: [],
    }));
  };

  const handleChangeMode = (newMode) => {
    setState((prev) => ({
      ...prev,
      mode: newMode,
      competitors: prev.mode === newMode ? prev.competitors : [],
    }));
  };

  const handleChangeFormat = (newFormat) => {
    setState((prev) => ({ ...prev, format: newFormat }));
  };

  const handleChangeHouseRule = (newRule) => {
    setState((prev) => ({ ...prev, houseRule: newRule }));
  };

  const handleToggleFilter = (filterId) => {
    setState((prev) => {
      const exists = prev.activeFilters.includes(filterId);
      return {
        ...prev,
        activeFilters: exists
          ? prev.activeFilters.filter((id) => id !== filterId)
          : [...prev.activeFilters, filterId],
      };
    });
  };

  const handleSetCompetitors = (competitors) => {
    setState((prev) => ({ ...prev, competitors }));
  };

  const handleStartTournament = () => {
    if (state.competitors.length < 2) return;
    const matches =
      state.format === 'league'
        ? generateLeagueMatches(state.competitors)
        : generateKnockoutBracket(state.competitors);

    setState((prev) => ({
      ...prev,
      phase: 'active',
      matches,
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveMatchResult = (
    matchId,
    homeGoals,
    awayGoals,
    penaltyWinnerId = null
  ) => {
    setState((prev) => {
      if (prev.format === 'league') {
        const updatedMatches = prev.matches.map((m) =>
          m.id === matchId
            ? {
                ...m,
                homeGoals: Number(homeGoals),
                awayGoals: Number(awayGoals),
                played: true,
              }
            : m
        );
        return { ...prev, matches: updatedMatches };
      }

      const updatedBracket = advanceWinnerInBracket(
        prev.matches,
        matchId,
        homeGoals,
        awayGoals,
        penaltyWinnerId
      );
      return { ...prev, matches: updatedBracket };
    });
  };

  const handleResetTournament = () => {
    setState((prev) => ({
      ...prev,
      phase: 'setup',
      matches: [],
    }));
  };

  const handleResetAll = () => {
    clearTournamentState();
    setState(DEFAULT_STATE);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <Header
        phase={state.phase}
        houseRule={state.houseRule}
        onOpenHouseRuleModal={() => setHouseRuleModalOpen(true)}
        onResetTournament={handleResetTournament}
        onResetAll={handleResetAll}
      />

      <main className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-6 space-y-5">
        {state.phase === 'active' && (
          <HouseRulesBanner
            houseRule={state.houseRule}
            onEdit={() => setHouseRuleModalOpen(true)}
          />
        )}

        {state.phase === 'setup' ? (
          <SetupView
            players={state.players}
            mode={state.mode}
            format={state.format}
            houseRule={state.houseRule}
            activeFilters={state.activeFilters}
            competitors={state.competitors}
            onChangePlayers={handleChangePlayers}
            onChangeMode={handleChangeMode}
            onChangeFormat={handleChangeFormat}
            onChangeHouseRule={handleChangeHouseRule}
            onToggleFilter={handleToggleFilter}
            onSetCompetitors={handleSetCompetitors}
            onStartTournament={handleStartTournament}
          />
        ) : (
          <div className="space-y-6 pb-8">
            <MatchBanner
              format={state.format}
              competitorsById={competitorsById}
              currentMatch={currentMatch}
              nextMatch={nextMatch}
              champion={champion}
              lastPlace={lastPlace}
              houseRule={state.houseRule}
              onFinishMatch={handleSaveMatchResult}
              onStartNewTournament={handleResetTournament}
            />

            {state.format === 'league' ? (
              <LeagueView
                competitors={state.competitors}
                matches={state.matches}
                competitorsById={competitorsById}
                currentMatchId={currentMatch?.id}
                onSelectMatch={(match) => setEditingMatch(match)}
              />
            ) : (
              <BracketView
                matches={state.matches}
                competitorsById={competitorsById}
                currentMatchId={currentMatch?.id}
                onSelectMatch={(match) => setEditingMatch(match)}
              />
            )}
          </div>
        )}
      </main>

      <HouseRulesModal
        isOpen={houseRuleModalOpen}
        houseRule={state.houseRule}
        onSave={handleChangeHouseRule}
        onClose={() => setHouseRuleModalOpen(false)}
      />

      <MatchEditModal
        match={editingMatch}
        format={state.format}
        competitorsById={competitorsById}
        onSave={handleSaveMatchResult}
        onClose={() => setEditingMatch(null)}
      />
    </div>
  );
}
