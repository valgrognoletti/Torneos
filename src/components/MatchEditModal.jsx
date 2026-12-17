import { Calendar, Check, Minus, Plus, X } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function MatchEditModal({
  match,
  format,
  competitorsById,
  onSave,
  onClose,
}) {
  const [homeGoals, setHomeGoals] = useState(0);
  const [awayGoals, setAwayGoals] = useState(0);
  const [penaltyWinnerId, setPenaltyWinnerId] = useState(null);

  useEffect(() => {
    if (match) {
      setHomeGoals(match.homeGoals ?? 0);
      setAwayGoals(match.awayGoals ?? 0);
      setPenaltyWinnerId(match.penaltyWinnerId ?? null);
    }
  }, [match]);

  useEffect(() => {
    if (homeGoals !== awayGoals && penaltyWinnerId !== null) {
      setPenaltyWinnerId(null);
    }
  }, [homeGoals, awayGoals, penaltyWinnerId]);

  if (!match) return null;

  const home = competitorsById.get(match.homeId);
  const away = competitorsById.get(match.awayId);
  const isKnockoutTie = format === 'knockout' && homeGoals === awayGoals;
  const canSave = !isKnockoutTie || Boolean(penaltyWinnerId);

  const label =
    format === 'knockout' ? match.roundName : `Fecha ${match.round}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-match-title"
    >
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl border border-zinc-800 bg-zinc-900 p-5 sm:p-6 shadow-2xl">
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-zinc-700 sm:hidden" />

        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-400">
              <Calendar className="h-3.5 w-3.5" />
              <span>{label}</span>
            </div>
            <h2
              id="edit-match-title"
              className="font-display text-2xl font-bold text-zinc-50 mt-0.5"
            >
              {match.played ? 'Editar resultado' : 'Cargar resultado'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center rounded-xl text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
            aria-label="Cerrar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          <div className="flex flex-col items-center text-center min-w-0">
            <p className="w-full truncate text-sm font-bold text-zinc-100">
              {home?.name}
            </p>
            {home?.team && (
              <p className="mt-0.5 text-xs text-zinc-400 truncate w-full">
                {home.team.short} · {home.team.name}
              </p>
            )}
            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setHomeGoals((g) => Math.max(0, g - 1))}
                disabled={homeGoals === 0}
                className="flex h-12 w-12 items-center justify-center rounded-xl border border-zinc-700 bg-zinc-950 text-zinc-200 disabled:opacity-40"
                aria-label="Restar gol local"
              >
                <Minus className="h-5 w-5" />
              </button>
              <span className="w-9 text-center font-mono text-3xl font-bold text-zinc-50 tabular-nums">
                {homeGoals}
              </span>
              <button
                type="button"
                onClick={() => setHomeGoals((g) => g + 1)}
                className="flex h-12 w-12 items-center justify-center rounded-xl border border-emerald-500/40 bg-emerald-500/20 text-emerald-300"
                aria-label="Sumar gol local"
              >
                <Plus className="h-5 w-5" />
              </button>
            </div>
          </div>

          <span className="font-display text-lg font-bold text-zinc-500">
            VS
          </span>

          <div className="flex flex-col items-center text-center min-w-0">
            <p className="w-full truncate text-sm font-bold text-zinc-100">
              {away?.name}
            </p>
            {away?.team && (
              <p className="mt-0.5 text-xs text-zinc-400 truncate w-full">
                {away.team.short} · {away.team.name}
              </p>
            )}
            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setAwayGoals((g) => Math.max(0, g - 1))}
                disabled={awayGoals === 0}
                className="flex h-12 w-12 items-center justify-center rounded-xl border border-zinc-700 bg-zinc-950 text-zinc-200 disabled:opacity-40"
                aria-label="Restar gol visitante"
              >
                <Minus className="h-5 w-5" />
              </button>
              <span className="w-9 text-center font-mono text-3xl font-bold text-zinc-50 tabular-nums">
                {awayGoals}
              </span>
              <button
                type="button"
                onClick={() => setAwayGoals((g) => g + 1)}
                className="flex h-12 w-12 items-center justify-center rounded-xl border border-emerald-500/40 bg-emerald-500/20 text-emerald-300"
                aria-label="Sumar gol visitante"
              >
                <Plus className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        {isKnockoutTie && (
          <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5">
            <p className="text-xs font-semibold text-amber-300 text-center">
              Empate en llaves — ¿Quién pasó por penales?
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPenaltyWinnerId(home?.id)}
                className={`flex min-h-[46px] items-center justify-center rounded-xl border px-3 text-xs font-semibold ${
                  penaltyWinnerId === home?.id
                    ? 'border-emerald-500 bg-emerald-500 text-zinc-950'
                    : 'border-zinc-700 bg-zinc-950 text-zinc-200'
                }`}
              >
                <span className="truncate">{home?.name}</span>
              </button>
              <button
                type="button"
                onClick={() => setPenaltyWinnerId(away?.id)}
                className={`flex min-h-[46px] items-center justify-center rounded-xl border px-3 text-xs font-semibold ${
                  penaltyWinnerId === away?.id
                    ? 'border-emerald-500 bg-emerald-500 text-zinc-950'
                    : 'border-zinc-700 bg-zinc-950 text-zinc-200'
                }`}
              >
                <span className="truncate">{away?.name}</span>
              </button>
            </div>
          </div>
        )}

        <div className="mt-5 flex flex-col-reverse sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="flex min-h-[48px] flex-1 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950 px-4 text-sm font-medium text-zinc-300 hover:bg-zinc-800"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={!canSave}
            onClick={() => {
              onSave(match.id, homeGoals, awayGoals, penaltyWinnerId);
              onClose();
            }}
            className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 text-sm font-bold text-zinc-950 hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500"
          >
            <Check className="h-4 w-4" />
            <span>Guardar resultado</span>
          </button>
        </div>
      </div>
    </div>
  );
}
