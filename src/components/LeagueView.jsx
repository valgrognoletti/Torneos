import { CalendarDays, Pencil, Table2 } from 'lucide-react';
import { useMemo } from 'react';
import { calculateLeagueStandings } from '../utils/tournament';

export default function LeagueView({
  competitors,
  matches,
  competitorsById,
  currentMatchId,
  onSelectMatch,
}) {
  const standings = useMemo(
    () => calculateLeagueStandings(competitors, matches),
    [competitors, matches]
  );

  const rounds = useMemo(() => {
    const grouped = new Map();
    for (const match of matches) {
      if (!grouped.has(match.round)) {
        grouped.set(match.round, []);
      }
      grouped.get(match.round).push(match);
    }

    return Array.from(grouped.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([roundNumber, roundMatches]) => {
        const playingIds = new Set();
        for (const m of roundMatches) {
          playingIds.add(m.homeId);
          playingIds.add(m.awayId);
        }
        const byeCompetitor =
          competitors.find((c) => !playingIds.has(c.id)) || null;
        return {
          roundNumber,
          matches: roundMatches,
          byeCompetitor,
        };
      });
  }, [competitors, matches]);

  const anyPlayed = matches.some((m) => m.played);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
      {/* Tabla de posiciones */}
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900 overflow-hidden lg:col-span-7">
        <div className="flex items-center justify-between gap-3 border-b border-zinc-800 px-4 py-3.5 sm:px-5">
          <div className="flex items-center gap-2">
            <Table2 className="h-5 w-5 text-emerald-400 shrink-0" />
            <h2 className="font-display text-xl font-bold tracking-wide text-zinc-50">
              Tabla de posiciones
            </h2>
          </div>
          <span className="text-xs text-zinc-400 tabular-nums">
            {matches.filter((m) => m.played).length}/{matches.length} jugados
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-950/60 text-zinc-400">
                <th className="py-2.5 pl-4 pr-2 font-semibold w-8">#</th>
                <th className="py-2.5 px-2 font-semibold min-w-[130px]">
                  Jugador / Equipo
                </th>
                <th className="py-2.5 px-1.5 text-center font-semibold">PJ</th>
                <th className="py-2.5 px-1.5 text-center font-semibold">PG</th>
                <th className="py-2.5 px-1.5 text-center font-semibold">PE</th>
                <th className="py-2.5 px-1.5 text-center font-semibold">PP</th>
                <th className="py-2.5 px-1.5 text-center font-semibold">GF</th>
                <th className="py-2.5 px-1.5 text-center font-semibold">GC</th>
                <th className="py-2.5 px-1.5 text-center font-semibold">DIF</th>
                <th className="py-2.5 pl-1.5 pr-4 text-center font-bold text-zinc-200">
                  PTS
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/80 tabular-nums">
              {standings.map((row, index) => {
                const isLeader = anyPlayed && index === 0;
                const isLast = anyPlayed && index === standings.length - 1;

                let rowBg = 'bg-transparent';
                if (isLeader) rowBg = 'bg-emerald-500/10';
                else if (isLast) rowBg = 'bg-rose-500/10';

                return (
                  <tr key={row.competitorId} className={rowBg}>
                    <td className="py-3 pl-4 pr-2 font-mono font-bold">
                      <span
                        className={
                          isLeader
                            ? 'text-emerald-400'
                            : isLast
                              ? 'text-rose-400'
                              : 'text-zinc-400'
                        }
                      >
                        {index + 1}
                      </span>
                    </td>
                    <td className="py-3 px-2">
                      <div className="font-semibold text-zinc-100 truncate max-w-[160px] sm:max-w-[220px]">
                        {row.name}
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
                        {row.team && (
                          <span className="font-mono text-emerald-400/90">
                            {row.team.short}
                          </span>
                        )}
                        {isLeader && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-medium text-emerald-400">
                              Líder
                            </span>
                          </>
                        )}
                        {isLast && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-medium text-rose-400">
                              Último
                            </span>
                          </>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-1.5 text-center text-zinc-300">
                      {row.PJ}
                    </td>
                    <td className="py-3 px-1.5 text-center text-zinc-300">
                      {row.PG}
                    </td>
                    <td className="py-3 px-1.5 text-center text-zinc-300">
                      {row.PE}
                    </td>
                    <td className="py-3 px-1.5 text-center text-zinc-300">
                      {row.PP}
                    </td>
                    <td className="py-3 px-1.5 text-center text-zinc-300">
                      {row.GF}
                    </td>
                    <td className="py-3 px-1.5 text-center text-zinc-300">
                      {row.GC}
                    </td>
                    <td
                      className={`py-3 px-1.5 text-center font-medium ${
                        row.DIF > 0
                          ? 'text-emerald-400'
                          : row.DIF < 0
                            ? 'text-rose-400'
                            : 'text-zinc-400'
                      }`}
                    >
                      {row.DIF > 0 ? `+${row.DIF}` : row.DIF}
                    </td>
                    <td className="py-3 pl-1.5 pr-4 text-center font-mono text-sm font-bold text-zinc-50">
                      {row.PTS}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Fixture por fechas */}
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900 overflow-hidden lg:col-span-5">
        <div className="flex items-center justify-between gap-3 border-b border-zinc-800 px-4 py-3.5 sm:px-5">
          <div className="flex items-center gap-2">
            <CalendarDays className="h-5 w-5 text-emerald-400 shrink-0" />
            <h2 className="font-display text-xl font-bold tracking-wide text-zinc-50">
              Fixture por fechas
            </h2>
          </div>
          <span className="text-xs text-zinc-400">Tocá para editar</span>
        </div>

        <div className="divide-y divide-zinc-800">
          {rounds.map((group) => (
            <div key={group.roundNumber} className="p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-semibold text-zinc-400">
                  Fecha {group.roundNumber}
                </h3>
                {group.byeCompetitor && (
                  <span className="text-xs text-zinc-500">
                    Libre: {group.byeCompetitor.name}
                  </span>
                )}
              </div>

              <div className="space-y-2">
                {group.matches.map((match) => {
                  const home = competitorsById.get(match.homeId);
                  const away = competitorsById.get(match.awayId);
                  const isCurrent = match.id === currentMatchId;

                  return (
                    <button
                      key={match.id}
                      type="button"
                      onClick={() => onSelectMatch(match)}
                      className={`w-full min-h-[56px] rounded-xl border px-3.5 py-2.5 text-left transition-colors active:scale-[0.99] ${
                        isCurrent
                          ? 'border-emerald-500/50 bg-emerald-500/10'
                          : 'border-zinc-800 bg-zinc-950 hover:border-zinc-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-zinc-100">
                            {home?.name}
                          </p>
                          <p className="text-[11px] font-mono text-zinc-400">
                            {home?.team?.short}
                          </p>
                        </div>

                        <div className="shrink-0 px-2 text-center">
                          {match.played ? (
                            <span className="font-mono text-base font-bold text-zinc-50 tabular-nums">
                              {match.homeGoals} - {match.awayGoals}
                            </span>
                          ) : (
                            <span
                              className={`text-xs font-semibold ${
                                isCurrent ? 'text-emerald-400' : 'text-zinc-500'
                              }`}
                            >
                              {isCurrent ? 'En juego' : 'vs'}
                            </span>
                          )}
                        </div>

                        <div className="min-w-0 flex-1 text-right">
                          <p className="truncate text-sm font-medium text-zinc-100">
                            {away?.name}
                          </p>
                          <p className="text-[11px] font-mono text-zinc-400">
                            {away?.team?.short}
                          </p>
                        </div>

                        <Pencil className="h-3.5 w-3.5 shrink-0 text-zinc-500 ml-1" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
