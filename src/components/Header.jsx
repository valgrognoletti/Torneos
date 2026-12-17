import { RotateCcw, ScrollText, Trophy } from 'lucide-react';
import { useState } from 'react';

export default function Header({
  phase,
  houseRule,
  onOpenHouseRuleModal,
  onResetTournament,
  onResetAll,
}) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-zinc-800 bg-zinc-950/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
              <Trophy className="h-4.5 w-4.5" />
            </div>
            <span className="font-display text-xl font-bold tracking-wide text-zinc-50 whitespace-nowrap truncate">
              EA FC Couch Cup
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenHouseRuleModal}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900 px-3 text-xs font-medium text-zinc-200 transition-colors hover:border-zinc-700 hover:bg-zinc-800 active:scale-[0.98] whitespace-nowrap shrink-0"
              title="Editar regla de la casa"
            >
              <ScrollText className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>{houseRule?.trim() ? 'Regla' : 'Agregar regla'}</span>
            </button>

            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900 px-3 text-xs font-medium text-zinc-300 transition-colors hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-200 active:scale-[0.98] whitespace-nowrap shrink-0"
              title="Reiniciar torneo"
            >
              <RotateCcw className="h-4 w-4 shrink-0" />
              <span className="hidden xs:inline sm:inline">Reiniciar</span>
            </button>
          </div>
        </div>
      </header>

      {confirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
        >
          <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl border border-zinc-800 bg-zinc-900 p-5 sm:p-6 shadow-2xl">
            <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-zinc-700 sm:hidden" />
            <h2
              id="reset-dialog-title"
              className="font-display text-2xl font-bold text-zinc-50"
            >
              ¿Reiniciar torneo?
            </h2>
            <p className="mt-1.5 text-sm text-zinc-400">
              {phase === 'active'
                ? 'Se perderán los resultados actuales. Podés volver al sorteador con los mismos amigos o empezar de cero.'
                : 'Podés limpiar los equipos sorteados o borrar toda la lista de participantes.'}
            </p>

            <div className="mt-5 flex flex-col gap-2.5">
              {phase === 'active' && (
                <button
                  type="button"
                  onClick={() => {
                    onResetTournament();
                    setConfirmOpen(false);
                  }}
                  className="flex min-h-[48px] w-full items-center justify-center rounded-xl bg-emerald-500 px-4 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-400 active:scale-[0.98]"
                >
                  Volver al sorteador (mantener jugadores)
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  onResetAll();
                  setConfirmOpen(false);
                }}
                className="flex min-h-[48px] w-full items-center justify-center rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 text-sm font-semibold text-rose-200 transition-colors hover:bg-rose-500/25 active:scale-[0.98]"
              >
                Borrar todo y empezar de cero
              </button>

              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="flex min-h-[48px] w-full items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950 px-4 text-sm font-medium text-zinc-300 transition-colors hover:bg-zinc-800 active:scale-[0.98]"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
