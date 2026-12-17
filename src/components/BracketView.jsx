import { GitBranch, Pencil } from 'lucide-react';
import { useMemo } from 'react';

export default function BracketView({
  matches,
  competitorsById,
  currentMatchId,
  onSelectMatch,
}) {
  const rounds = useMemo(() => {
    const grouped = new Map();
    for (const match of matches) {
      if (!grouped.has(match.round)) {
        grouped.set(match.round, {
          round: match.round,
          roundName: match.roundName,
          matches: [],
        });
      }
      grouped.get(match.round).matches.push(match);
    }

    return Array.from(grouped.values())
      .sort((a, b) => a.round - b.round)
      .map((r) => ({
        ...r,
        matches: r.matches.sort((a, b) => a.matchIndex - b.matchIndex),
      }));
  }, [matches]);

  return (
    <section className="rounded-2xl border border-zinc-800 bg-zinc-900 overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-zinc-800 px-4 py-3.5 sm:px-5">
        <div className="flex items-center gap-2">
          <GitBranch className="h-5 w-5 text-emerald-400 shrink-0" />
          <h2 className="font-display text-xl font-bold tracking-wide text-zinc-50">
            Llaves de eliminación
          </h2>
        </div>
        <span className="text-xs text-zinc-400">
          Deslizá para ver rondas · Tocá para editar
        </span>
      </div>

      <div className="p-4 sm:p-5">
        <div className="flex gap-4 overflow-x-auto snap-x snap-mandatory bracket-scroll pb-2">
          {rounds.map((roundGroup) => (
            <div
              key={roundGroup.round}
              className="snap-start shrink-0 w-[280px] sm:w-[300px] flex flex-col"
            >
              <div className="mb-3 flex items-center justify-between px-1">
                <h3 className="text-xs font-semibold text-emerald-400">
                  {roundGroup.roundName}
                </h3>
                <span className="text-xs text-zinc-500 tabular-nums">
                  {roundGroup.matches.length}{' '}
                  {roundGroup.matches.length === 1 ? 'cruce' : 'cruces'}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-around gap-3">
                {roundGroup.matches.map((match) => {
                  const home = match.homeId
                    ? competitorsById.get(match.homeId)
                    : null;
                  const away = match.awayId
                    ? competitorsById.get(match.awayId)
                    : null;
                  const isReady = Boolean(home && away) && !match.isBye;
                  const isCurrent = match.id === currentMatchId;
                  const homeWon = match.played && match.winnerId === match.homeId;
                  const awayWon = match.played && match.winnerId === match.awayId;
                  const penaltyWinner = match.penaltyWinnerId
                    ? competitorsById.get(match.penaltyWinnerId)
                    : null;

                  if (match.isBye) {
                    return (
                      <div
                        key={match.id}
                        className="rounded-xl border border-zinc-800/80 bg-zinc-950/60 p-3"
                      >
                        <div className="flex items-center justify-between gap-2 text-sm">
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-zinc-100">
                              {home?.name || 'Por definir'}
                            </p>
                            {home?.team && (
                              <p className="text-[11px] font-mono text-emerald-400">
                                {home.team.short} · {home.team.name}
                              </p>
                            )}
                          </div>
                          <span className="text-[11px] font-semibold text-emerald-400 shrink-0">
                            Avanza
                          </span>
                        </div>
                        <div className="my-2 border-t border-zinc-800/70" />
                        <p className="text-xs text-zinc-500">Libre (BYE)</p>
                      </div>
                    );
                  }

                  const CardTag = isReady ? 'button' : 'div';

                  return (
                    <CardTag
                      key={match.id}
                      {...(isReady
                        ? {
                            type: 'button',
                            onClick: () => onSelectMatch(match),
                          }
                        : {})}
                      className={`w-full rounded-xl border p-3 text-left transition-colors ${
                        isCurrent
                          ? 'border-emerald-500/60 bg-emerald-500/10'
                          : isReady
                            ? 'border-zinc-800 bg-zinc-950 hover:border-zinc-700 active:scale-[0.99]'
                            : 'border-zinc-800/70 bg-zinc-950/50'
                      }`}
                    >
                      <div className="space-y-2">
                        {/* Local */}
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <p
                              className={`truncate text-sm ${
                                homeWon
                                  ? 'font-bold text-emerald-300'
                                  : home
                                    ? 'font-medium text-zinc-100'
                                    : 'text-zinc-500'
                              }`}
                            >
                              {home ? home.name : 'Por definir'}
                            </p>
                            {home?.team && (
                              <p className="text-[11px] font-mono text-zinc-400">
                                {home.team.short}
                              </p>
                            )}
                          </div>
                          <span
                            className={`font-mono text-base font-bold tabular-nums ${
                              homeWon ? 'text-emerald-400' : 'text-zinc-200'
                            }`}
                          >
                            {match.played ? match.homeGoals : '-'}
                          </span>
                        </div>

                        <div className="border-t border-zinc-800/80" />

                        {/* Visitante */}
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <p
                              className={`truncate text-sm ${
                                awayWon
                                  ? 'font-bold text-emerald-300'
                                  : away
                                    ? 'font-medium text-zinc-100'
                                    : 'text-zinc-500'
                              }`}
                            >
                              {away ? away.name : 'Por definir'}
                            </p>
                            {away?.team && (
                              <p className="text-[11px] font-mono text-zinc-400">
                                {away.team.short}
                              </p>
                            )}
                          </div>
                          <span
                            className={`font-mono text-base font-bold tabular-nums ${
                              awayWon ? 'text-emerald-400' : 'text-zinc-200'
                            }`}
                          >
                            {match.played ? match.awayGoals : '-'}
                          </span>
                        </div>
                      </div>

                      {/* Pie de cruce */}
                      {(penaltyWinner || isCurrent || (isReady && match.played)) && (
                        <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-zinc-800/70 pt-2 text-[11px]">
                          {penaltyWinner ? (
                            <span className="font-semibold text-amber-400">
                              Penales: {penaltyWinner.name}
                            </span>
                          ) : isCurrent ? (
                            <span className="font-semibold text-emerald-400">
                              En juego
                            </span>
                          ) : (
                            <span className="text-zinc-500">Finalizado</span>
                          )}

                          {isReady && (
                            <span className="inline-flex items-center gap-1 text-zinc-400">
                              <Pencil className="h-3 w-3" />
                              <span>{match.played ? 'Editar' : 'Cargar'}</span>
                            </span>
                          )}
                        </div>
                      )}
                    </CardTag>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
