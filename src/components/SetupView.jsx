import {
  Dices,
  Play,
  Plus,
  RefreshCw,
  ScrollText,
  SlidersHorizontal,
  Star,
  Swords,
  Trophy,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { TEAM_FILTERS, TEAMS } from '../data/teams';
import {
  assignRandomTeams,
  generateCompetitors,
  getFilteredTeams,
  rerollSingleCompetitorTeam,
} from '../utils/randomizer';

export default function SetupView({
  players,
  mode,
  format,
  houseRule,
  activeFilters,
  competitors,
  onChangePlayers,
  onChangeMode,
  onChangeFormat,
  onChangeHouseRule,
  onToggleFilter,
  onSetCompetitors,
  onStartTournament,
}) {
  const [nameInput, setNameInput] = useState('');
  const [inputFeedback, setInputFeedback] = useState('');
  const [isRolling, setIsRolling] = useState(false);
  const [rollingPreview, setRollingPreview] = useState([]);
  const rollIntervalRef = useRef(null);
  const rollTimeoutRef = useRef(null);

  useEffect(() => {
    return () => {
      if (rollIntervalRef.current) clearInterval(rollIntervalRef.current);
      if (rollTimeoutRef.current) clearTimeout(rollTimeoutRef.current);
    };
  }, []);

  const filteredTeams = useMemo(
    () => getFilteredTeams(activeFilters),
    [activeFilters]
  );

  const addNamesFromRaw = (rawText) => {
    const parts = rawText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (parts.length === 0) {
      setInputFeedback('Escribí al menos un nombre válido.');
      return;
    }

    const existingLower = new Set(players.map((p) => p.toLowerCase()));
    const added = [];
    const skipped = [];

    for (const part of parts) {
      const lower = part.toLowerCase();
      if (existingLower.has(lower)) {
        skipped.push(part);
      } else {
        existingLower.add(lower);
        added.push(part);
      }
    }

    if (added.length > 0) {
      onChangePlayers([...players, ...added]);
      setNameInput('');
      if (skipped.length > 0) {
        setInputFeedback(
          `Agregados: ${added.length}. Repetidos omitidos: ${skipped.join(', ')}.`
        );
      } else {
        setInputFeedback('');
      }
    } else {
      setInputFeedback(
        skipped.length === 1
          ? `"${skipped[0]}" ya está en la lista.`
          : 'Todos esos nombres ya estaban cargados.'
      );
    }
  };

  const handleAddSubmit = (e) => {
    e.preventDefault();
    addNamesFromRaw(nameInput);
  };

  const handleRemovePlayer = (playerToRemove) => {
    onChangePlayers(players.filter((p) => p !== playerToRemove));
    setInputFeedback('');
  };

  const canDraw = players.length >= 2;
  const expectedCompetitorCount =
    mode === '2v2' ? Math.ceil(players.length / 2) : players.length;

  const handleDrawAll = () => {
    if (!canDraw || isRolling) return;

    if (rollIntervalRef.current) clearInterval(rollIntervalRef.current);
    if (rollTimeoutRef.current) clearTimeout(rollTimeoutRef.current);

    setIsRolling(true);
    const pool = filteredTeams.length > 0 ? filteredTeams : TEAMS;
    const baseCompetitors = generateCompetitors(players, mode);

    // Rapid roulette cycling for ~800ms
    const updateSpinFrame = () => {
      const preview = baseCompetitors.map((comp) => ({
        ...comp,
        team: pool[Math.floor(Math.random() * pool.length)],
      }));
      setRollingPreview(preview);
    };

    updateSpinFrame();
    rollIntervalRef.current = setInterval(updateSpinFrame, 80);

    rollTimeoutRef.current = setTimeout(() => {
      if (rollIntervalRef.current) clearInterval(rollIntervalRef.current);
      const finalDraw = assignRandomTeams(baseCompetitors, activeFilters);
      onSetCompetitors(finalDraw);
      setRollingPreview([]);
      setIsRolling(false);
    }, 820);
  };

  const handleRerollOne = (competitorId) => {
    if (isRolling) return;
    const updated = rerollSingleCompetitorTeam(
      competitors,
      competitorId,
      activeFilters
    );
    onSetCompetitors(updated);
  };

  const displayedCompetitors = isRolling ? rollingPreview : competitors;
  const canStart = !isRolling && competitors.length >= 2;

  return (
    <div className="space-y-6 pb-24 lg:pb-10">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Columna izquierda: Configuración */}
        <div className="space-y-5 lg:col-span-7">
          {/* 1. Participantes */}
          <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <UserPlus className="h-5 w-5 text-emerald-400 shrink-0" />
                <h2 className="font-display text-xl font-bold tracking-wide text-zinc-50">
                  Participantes
                </h2>
              </div>
              <span className="text-xs font-medium text-zinc-400 tabular-nums">
                {players.length} {players.length === 1 ? 'jugador' : 'jugadores'}
              </span>
            </div>

            <form onSubmit={handleAddSubmit} className="mt-3.5 flex gap-2">
              <input
                type="text"
                value={nameInput}
                onChange={(e) => {
                  setNameInput(e.target.value);
                  if (inputFeedback) setInputFeedback('');
                }}
                placeholder="Nombre o lista: Valen, Juan, Franco, Toti"
                className="min-h-[48px] flex-1 rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
                aria-label="Agregar participante o lista separada por comas"
              />
              <button
                type="submit"
                className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-xl bg-emerald-500 px-4 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-400 active:scale-[0.97]"
                aria-label="Agregar jugador"
              >
                <Plus className="h-5 w-5" />
              </button>
            </form>

            <p className="mt-2 text-xs text-zinc-400">
              Escribí uno y apretá Enter, o pegá varios separados por coma.
            </p>

            {inputFeedback && (
              <p className="mt-2 text-xs font-medium text-amber-400">
                {inputFeedback}
              </p>
            )}

            {players.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {players.map((player) => (
                  <button
                    key={player}
                    type="button"
                    onClick={() => handleRemovePlayer(player)}
                    className="group inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-950 pl-3.5 pr-2.5 text-sm font-medium text-zinc-100 transition-colors hover:border-rose-500/40 hover:bg-rose-500/10 active:scale-[0.97]"
                    title={`Quitar a ${player}`}
                  >
                    <span>{player}</span>
                    <X className="h-4 w-4 text-zinc-500 transition-colors group-hover:text-rose-300" />
                  </button>
                ))}
              </div>
            ) : (
              <div className="mt-4 rounded-xl border border-dashed border-zinc-800 bg-zinc-950/60 px-4 py-5 text-center text-sm text-zinc-400">
                Todavía no hay jugadores cargados. Agregá al menos 2 para sortear.
              </div>
            )}
          </section>

          {/* 2. Modo y Formato */}
          <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4 sm:p-5 space-y-5">
            <div>
              <div className="flex items-center gap-2.5 mb-3">
                <Users className="h-5 w-5 text-emerald-400 shrink-0" />
                <h2 className="font-display text-xl font-bold tracking-wide text-zinc-50">
                  Modo de juego
                </h2>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => onChangeMode('1v1')}
                  className={`flex min-h-[48px] items-center justify-center rounded-xl border px-4 text-sm font-semibold transition-colors active:scale-[0.98] whitespace-nowrap ${
                    mode === '1v1'
                      ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300'
                      : 'border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-700'
                  }`}
                >
                  1v1 Individual
                </button>
                <button
                  type="button"
                  onClick={() => onChangeMode('2v2')}
                  className={`flex min-h-[48px] items-center justify-center rounded-xl border px-4 text-sm font-semibold transition-colors active:scale-[0.98] whitespace-nowrap ${
                    mode === '2v2'
                      ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300'
                      : 'border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-700'
                  }`}
                >
                  Parejas 2v2
                </button>
              </div>
              {mode === '2v2' && players.length >= 3 && players.length % 2 !== 0 && (
                <p className="mt-2 text-xs text-zinc-400">
                  Con {players.length} jugadores se arman{' '}
                  {Math.floor(players.length / 2)} parejas y 1 queda{' '}
                  <span className="text-amber-400 font-medium">(Solo)</span>.
                </p>
              )}
              {mode === '2v2' && players.length === 2 && (
                <p className="mt-2 text-xs text-amber-400">
                  Con 2 jugadores en 2v2 se formaría 1 sola pareja. Agregá 3 o más para competir.
                </p>
              )}
            </div>

            <div className="border-t border-zinc-800 pt-5">
              <div className="flex items-center gap-2.5 mb-3">
                <Swords className="h-5 w-5 text-emerald-400 shrink-0" />
                <h2 className="font-display text-xl font-bold tracking-wide text-zinc-50">
                  Formato del torneo
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => onChangeFormat('knockout')}
                  className={`flex min-h-[52px] flex-col items-start justify-center rounded-xl border px-4 py-2.5 text-left transition-colors active:scale-[0.98] ${
                    format === 'knockout'
                      ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300'
                      : 'border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-700'
                  }`}
                >
                  <span className="text-sm font-semibold">
                    Eliminación directa
                  </span>
                  <span className="text-xs text-zinc-400">
                    Llaves mata-mata con penales
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onChangeFormat('league')}
                  className={`flex min-h-[52px] flex-col items-start justify-center rounded-xl border px-4 py-2.5 text-left transition-colors active:scale-[0.98] ${
                    format === 'league'
                      ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300'
                      : 'border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-700'
                  }`}
                >
                  <span className="text-sm font-semibold">
                    Liga (Todos contra todos)
                  </span>
                  <span className="text-xs text-zinc-400">
                    Tabla en vivo y fixture por fechas
                  </span>
                </button>
              </div>
            </div>
          </section>

          {/* 3. Filtros de equipos */}
          <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3 mb-3">
              <div className="flex items-center gap-2.5">
                <SlidersHorizontal className="h-5 w-5 text-emerald-400 shrink-0" />
                <h2 className="font-display text-xl font-bold tracking-wide text-zinc-50">
                  Filtros de equipos
                </h2>
              </div>
              <span className="text-xs text-zinc-400 tabular-nums">
                {activeFilters.length === 0
                  ? `Todos (${TEAMS.length})`
                  : `${filteredTeams.length} disponibles`}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {TEAM_FILTERS.map((filter) => {
                const isActive = activeFilters.includes(filter.id);
                return (
                  <button
                    key={filter.id}
                    type="button"
                    onClick={() => onToggleFilter(filter.id)}
                    className={`flex min-h-[46px] items-center justify-center rounded-xl border px-3 text-sm font-medium transition-colors active:scale-[0.98] ${
                      isActive
                        ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300'
                        : 'border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-700'
                    }`}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>
            <p className="mt-2.5 text-xs text-zinc-400">
              Podés marcar varios filtros. Si no marcás ninguno, entran todos los equipos.
            </p>
          </section>

          {/* 4. Regla de la casa / Penitencia */}
          <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4 sm:p-5">
            <div className="flex items-center gap-2.5 mb-2.5">
              <ScrollText className="h-5 w-5 text-amber-400 shrink-0" />
              <label
                htmlFor="setup-house-rule"
                className="font-display text-xl font-bold tracking-wide text-zinc-50"
              >
                Regla de la casa / Penitencia
              </label>
            </div>
            <input
              id="setup-house-rule"
              type="text"
              value={houseRule}
              onChange={(e) => onChangeHouseRule(e.target.value)}
              placeholder="Ej: El último paga la coca y los hielos"
              className="min-h-[48px] w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
            />
          </section>
        </div>

        {/* Columna derecha: Sorteo y Arranque */}
        <div className="space-y-4 lg:col-span-5 lg:sticky lg:top-20">
          <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-wide text-zinc-50">
                  Sorteo del torneo
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Equipos sin repetir ·{' '}
                  {mode === '2v2' ? 'Parejas aleatorias' : 'Cruces 1v1'}
                </p>
              </div>
              {competitors.length > 0 && !isRolling && (
                <button
                  type="button"
                  onClick={handleDrawAll}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-950 px-3 text-xs font-medium text-zinc-300 hover:border-zinc-700 hover:text-zinc-100 active:scale-[0.98]"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Re-sortear</span>
                </button>
              )}
            </div>

            <button
              type="button"
              disabled={!canDraw || isRolling || (mode === '2v2' && expectedCompetitorCount < 2)}
              onClick={handleDrawAll}
              className="mt-4 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 text-base font-semibold text-emerald-300 transition-colors hover:bg-emerald-500/25 disabled:cursor-not-allowed disabled:border-zinc-800 disabled:bg-zinc-950 disabled:text-zinc-500 active:scale-[0.98]"
            >
              <Dices className={`h-5 w-5 ${isRolling ? 'animate-spin' : ''}`} />
              <span>
                {isRolling
                  ? 'Sorteando...'
                  : mode === '2v2'
                    ? 'Sortear parejas y equipos'
                    : 'Sortear equipos'}
              </span>
            </button>

            {/* Resultados del sorteo */}
            <div className="mt-4 space-y-2.5">
              {displayedCompetitors.length === 0 ? (
                <div className="rounded-xl border border-dashed border-zinc-800 bg-zinc-950/60 px-4 py-8 text-center">
                  <Trophy className="mx-auto h-8 w-8 text-zinc-600" />
                  <p className="mt-2.5 text-sm font-medium text-zinc-300">
                    Listo para el sorteo
                  </p>
                  <p className="mt-1 text-xs text-zinc-400">
                    Cargá al menos 2 competidores y tocá el botón de sorteo para asignar equipos.
                  </p>
                </div>
              ) : (
                displayedCompetitors.map((comp) => (
                  <div
                    key={comp.id}
                    className={`flex items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-3 ${
                      isRolling ? 'animate-roulette' : ''
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-semibold text-zinc-100">
                          {comp.name}
                        </p>
                      </div>
                      {comp.team && (
                        <div className="mt-1 flex items-center gap-1.5 text-xs text-zinc-400">
                          <span className="font-mono font-bold text-emerald-400">
                            {comp.team.short}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate text-zinc-200 font-medium">
                            {comp.team.name}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-0.5 text-amber-400 shrink-0 tabular-nums">
                            {comp.team.stars}
                            <Star className="h-3 w-3 fill-amber-400" />
                          </span>
                        </div>
                      )}
                    </div>

                    {!isRolling && (
                      <button
                        type="button"
                        onClick={() => handleRerollOne(comp.id)}
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 text-zinc-300 transition-colors hover:border-emerald-500/50 hover:text-emerald-300 active:scale-[0.95]"
                        title={`Cambiar equipo de ${comp.name}`}
                        aria-label={`Cambiar equipo de ${comp.name}`}
                      >
                        <RefreshCw className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>

            {/* Desktop CTA */}
            <div className="mt-5 hidden lg:block">
              <button
                type="button"
                disabled={!canStart}
                onClick={onStartTournament}
                className="flex min-h-[54px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 text-base font-bold text-zinc-950 shadow-lg shadow-emerald-500/10 transition-colors hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500 disabled:shadow-none active:scale-[0.98]"
              >
                <Play className="h-5 w-5 fill-current" />
                <span>¡Arrancar torneo!</span>
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* Mobile Sticky Bottom CTA (<=15% viewport height) */}
      <div className="fixed bottom-0 left-0 right-0 z-20 border-t border-zinc-800 bg-zinc-950/95 p-3 backdrop-blur-md lg:hidden">
        <button
          type="button"
          disabled={!canStart}
          onClick={onStartTournament}
          className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 text-base font-bold text-zinc-950 shadow-lg shadow-emerald-500/15 transition-colors hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500 disabled:shadow-none active:scale-[0.98]"
        >
          <Play className="h-5 w-5 fill-current" />
          <span>¡Arrancar torneo!</span>
        </button>
      </div>
    </div>
  );
}
