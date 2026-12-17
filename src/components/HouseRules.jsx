import { Pencil, ScrollText, X } from 'lucide-react';
import { useEffect, useState } from 'react';

const RULE_PRESETS = [
  'El último paga la coca y los hielos',
  'El último lava todo después de jugar',
  'El campeón elige equipos en la próxima ronda',
  'Último puesto: 10 flexiones por gol en contra',
];

export function HouseRulesBanner({ houseRule, onEdit }) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900 px-4 py-3 flex items-center justify-between gap-3">
      <div className="flex items-start gap-3 min-w-0">
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-400">
          <ScrollText className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-medium text-zinc-400">
            Regla de la casa / Penitencia
          </p>
          <p className="mt-0.5 text-sm font-medium text-zinc-100 break-words">
            {houseRule?.trim()
              ? houseRule
              : 'Sin penitencia definida — tocá editar para agregar una.'}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onEdit}
        className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-950 px-3 text-xs font-medium text-zinc-300 transition-colors hover:border-zinc-700 hover:text-zinc-100 active:scale-[0.98]"
        aria-label="Editar regla de la casa"
      >
        <Pencil className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Editar</span>
      </button>
    </div>
  );
}

export function HouseRulesModal({ isOpen, houseRule, onSave, onClose }) {
  const [draft, setDraft] = useState(houseRule || '');

  useEffect(() => {
    if (isOpen) {
      setDraft(houseRule || '');
    }
  }, [isOpen, houseRule]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(draft.trim());
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="house-rule-modal-title"
    >
      <div className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl border border-zinc-800 bg-zinc-900 p-5 sm:p-6 shadow-2xl">
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-zinc-700 sm:hidden" />

        <div className="flex items-center justify-between gap-3">
          <h2
            id="house-rule-modal-title"
            className="font-display text-2xl font-bold text-zinc-50"
          >
            Regla de la casa / Penitencia
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center rounded-xl text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
            aria-label="Cerrar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label
              htmlFor="house-rule-input"
              className="block text-xs font-medium text-zinc-400 mb-1.5"
            >
              ¿Qué paga el último o qué regla especial rige hoy?
            </label>
            <textarea
              id="house-rule-input"
              rows={2}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Ej: El último paga la coca y los hielos"
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <p className="text-xs font-medium text-zinc-400 mb-2">
              Ideas rápidas:
            </p>
            <div className="flex flex-wrap gap-2">
              {RULE_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setDraft(preset)}
                  className="min-h-[40px] rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-left text-xs text-zinc-300 transition-colors hover:border-emerald-500/50 hover:text-emerald-300"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col-reverse sm:flex-row gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex min-h-[48px] flex-1 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950 px-4 text-sm font-medium text-zinc-300 hover:bg-zinc-800"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex min-h-[48px] flex-1 items-center justify-center rounded-xl bg-emerald-500 px-4 text-sm font-semibold text-zinc-950 hover:bg-emerald-400 active:scale-[0.98]"
            >
              Guardar regla
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
