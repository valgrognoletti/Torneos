import {
  Check,
  Crown,
  Gamepad2,
  Minus,
  Plus,
  RotateCcw,
  ScrollText,
  Trophy,
} from 'lucide-react';
import { useEffect, useState } from 'react';

export default function MatchBanner({
  format,
  competitorsById,
  currentMatch,
  nextMatch,
  champion,
  lastPlace,
  houseRule,
  onFinishMatch,
  onStartNewTournament,
}) {
  const [homeGoals, setHomeGoals] = useState(0);
  const [awayGoals, setAwayGoals] = useState(0);
  const [penaltyWinnerId, setPenaltyWinnerId] = useState(null);

  useEffect(() => {
    setHomeGoals(0);
    setAwayGoals(0);
    setPenaltyWinnerId(null);
  }, [currentMatch?.id]);

  // Clear penalty choice if score is no longer tied
  useEffect(() => {
    if (homeGoals !== awayGoals && penaltyWinnerId !== null) {
      setPenaltyWinnerId(null);
    }
  }, [homeGoals, awayGoals, penaltyWinnerId]);

  if (!currentMatch && champion) {
    return (
      <section className="rounded-2xl border border-emerald-500/40 bg-zinc-900 p-5 sm:p-6">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
            <Crown className="h-7 w-7" />
          </div>

          <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-emerald-400">
            ¡Torneo finalizado!
          </p>
          <h2 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-zinc-50 text-balance">
            {champion.name}
          </h2>
          {champion.team && (
            <p className="mt-1 text-sm text-zinc-300">
              Campeón con{' '}
              <span className="font-mono font-bold text-emerald-400">
                {champion.team.short}
              </span>{' '}
              · {champion.team.name}
            </p>
          )}

          {houseRule?.trim() && (
            <div className="mt-5 w-full max-w-lg rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-left">
              <div className="flex items-start gap-2.5">
                <ScrollText className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <div className="text-xs sm:text-sm">
                  <p className="font-semibold text-amber-300">
                    Regla de la casa
                    {lastPlace ? ` · Paga ${lastPlace.name}` : ''}
                  </p>
                  <p className="mt-0.5 text-zinc-200">{houseRule}</p>
                </div>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={onStartNewTournament}
            className="mt-5 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 text-sm font-bold text-zinc-950 transition-colors hover:bg-emerald-400 active:scale-[0.98]"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Armar otro torneo</span>
          </button>
        </div>
      </section>
    );
  }

  if (!currentMatch) {
    return null;
  }

  const home = competitorsById.get(currentMatch.homeId);
  const away = competitorsById.get(currentMatch.awayId);
  const isKnockoutTie = format === 'knockout' && homeGoals === awayGoals;
  const canFinish = !isKnockoutTie || Boolean(penaltyWinnerId);

  const matchLabel =
    format === 'knockout'
      ? currentMatch.roundName
      : `Fecha ${currentMatch.round}`;

  const nextHome = nextMatch ? competitorsById.get(nextMatch.homeId) : null;
  const nextAway = nextMatch ? competitorsById.get(nextMatch.awayId) : null;

  return (
    <div className="space-y-3">
      {/* Partido en juego */}
      <section className="rounded-2xl border border-emerald-500/35 bg-zinc-900 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-zinc-800">
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-emerald-400 shrink-0" />
            <h2 className="font-display text-lg sm:text-xl font-bold tracking-wide text-zinc-50">
              Partido en juego
            </h2>
          </div>
          <span className="text-xs font-semibold text-emerald-400">
            {matchLabel}
          </span>
        </div>

        {/* Marcador táctil */}
        <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-4">
          {/* Local */}
          <div className="flex flex-col items-center text-center min-w-0">
            <p className="w-full truncate text-sm sm:text-base font-bold text-zinc-50">
              {home?.name || 'Local'}
            </p>
            {home?.team && (
              <p className="mt-0.5 w-full truncate text-xs text-zinc-400">
                <span className="font-mono font-bold text-emerald-400">
                  {home.team.short}
                </span>{' '}
                · {home.team.name}
              </p>
            )}

            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setHomeGoals((g) => Math.max(0, g - 1))}
                disabled={homeGoals === 0}
                className="flex h-12 w-12 items-center justify-center rounded-xl border border-zinc-700 bg-zinc-950 text-zinc-200 transition-colors hover:border-zinc-600 disabled:opacity-40 active:scale-[0.95]"
                aria-label={`Restar gol a ${home?.name || 'Local'}`}
              >
                <Minus className="h-5 w-5" />
              </button>
              <span className="w-10 text-center font-mono text-3xl sm:text-4xl font-bold text-zinc-50 tabular-nums">
                {homeGoals}
              </span>
              <button
                type="button"
                onClick={() => setHomeGoals((g) => g + 1)}
                className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 transition-colors hover:bg-emerald-500/30 active:scale-[0.95]"
                aria-label={`Sumar gol a ${home?.name || 'Local'}`}
              >
                <Plus className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="font-display text-xl font-bold text-zinc-500 px-1">
            VS
          </div>

          {/* Visitante */}
          <div className="flex flex-col items-center text-center min-w-0">
            <p className="w-full truncate text-sm sm:text-base font-bold text-zinc-50">
              {away?.name || 'Visitante'}
            </p>
            {away?.team && (
              <p className="mt-0.5 w-full truncate text-xs text-zinc-400">
                <span className="font-mono font-bold text-emerald-400">
                  {away.team.short}
                </span>{' '}
                · {away.team.name}
              </p>
            )}

            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setAwayGoals((g) => Math.max(0, g - 1))}
                disabled={awayGoals === 0}
                className="flex h-12 w-12 items-center justify-center rounded-xl border border-zinc-700 bg-zinc-950 text-zinc-200 transition-colors hover:border-zinc-600 disabled:opacity-40 active:scale-[0.95]"
                aria-label={`Restar gol a ${away?.name || 'Visitante'}`}
              >
                <Minus className="h-5 w-5" />
              </button>
              <span className="w-10 text-center font-mono text-3xl sm:text-4xl font-bold text-zinc-50 tabular-nums">
                {awayGoals}
              </span>
              <button
                type="button"
                onClick={() => setAwayGoals((g) => g + 1)}
                className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 transition-colors hover:bg-emerald-500/30 active:scale-[0.95]"
                aria-label={`Sumar gol a ${away?.name || 'Visitante'}`}
              >
                <Plus className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Selector de penales si está empatado en eliminación directa */}
        {isKnockoutTie && (
          <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5">
            <p className="text-xs font-semibold text-amber-300 text-center">
              Empate en llaves — ¿Quién pasó por penales?
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPenaltyWinnerId(home?.id)}
                className={`flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border px-3 text-xs sm:text-sm font-semibold transition-colors active:scale-[0.98] ${
                  penaltyWinnerId === home?.id
                    ? 'border-emerald-500 bg-emerald-500 text-zinc-950'
                    : 'border-zinc-700 bg-zinc-950 text-zinc-200 hover:border-zinc-600'
                }`}
              >
                <span className="truncate">{home?.name}</span>
              </button>
              <button
                type="button"
                onClick={() => setPenaltyWinnerId(away?.id)}
                className={`flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border px-3 text-xs sm:text-sm font-semibold transition-colors active:scale-[0.98] ${
                  penaltyWinnerId === away?.id
                    ? 'border-emerald-500 bg-emerald-500 text-zinc-950'
                    : 'border-zinc-700 bg-zinc-950 text-zinc-200 hover:border-zinc-600'
                }`}
              >
                <span className="truncate">{away?.name}</span>
              </button>
            </div>
          </div>
        )}

        <button
          type="button"
          disabled={!canFinish}
          onClick={() =>
            onFinishMatch(currentMatch.id, homeGoals, awayGoals, penaltyWinnerId)
          }
          className="mt-4 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 text-base font-bold text-zinc-950 transition-colors hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500 active:scale-[0.98]"
        >
          <Check className="h-5 w-5" />
          <span>Finalizar partido</span>
        </button>
      </section>

      {/* Próximo partido */}
      {nextMatch && (
        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/90 px-4 py-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Gamepad2 className="h-4 w-4 text-emerald-400 shrink-0" />
              <span className="text-xs font-semibold text-zinc-200">
                Próximo partido
              </span>
              <span aria-hidden="true" className="text-zinc-600">
                ·
              </span>
              <span className="text-xs text-emerald-400 font-medium">
                Vayan agarrando el joystick
              </span>
            </div>
            <span className="text-xs text-zinc-400">
              {format === 'knockout'
                ? nextMatch.roundName
                : `Fecha ${nextMatch.round}`}
            </span>
          </div>

          <div className="mt-2 flex items-center justify-between gap-3 text-sm">
            <div className="min-w-0 flex-1 truncate font-medium text-zinc-100">
              {nextHome ? (
                <>
                  {nextHome.name}{' '}
                  <span className="font-mono text-xs text-zinc-400">
                    ({nextHome.team?.short})
                  </span>
                </>
              ) : (
                <span className="text-zinc-500">Por definir</span>
              )}
            </div>
            <span className="text-xs font-bold text-zinc-500 shrink-0">vs</span>
            <div className="min-w-0 flex-1 truncate text-right font-medium text-zinc-100">
              {nextAway ? (
                <>
                  <span className="font-mono text-xs text-zinc-400">
                    ({nextAway.team?.short})
                  </span>{' '}
                  {nextAway.name}
                </>
              ) : (
                <span className="text-zinc-500">Por definir</span>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
