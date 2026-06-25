import Link from 'next/link';

const tournaments = [
  { title: 'CS2 League', status: 'Inscrições abertas', prize: 'R$ 5.000' },
  { title: 'Tekken Showdown', status: 'Check-in em 30 min', prize: 'R$ 2.000' },
  { title: 'LoL Championship', status: 'Em andamento', prize: 'R$ 8.700' },
];

export default function TournamentsPage() {
  return (
    <main className="mx-auto min-h-screen max-w-6xl p-6 text-white sm:p-10">
      <div className="rounded-[2rem] border border-border bg-surface p-8 shadow-glow">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-muted">Torneios</p>
            <h1 className="mt-2 text-3xl font-semibold">Explore torneios ativos</h1>
          </div>
          <Link href="/tournaments/create" className="inline-flex items-center justify-center rounded-2xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primaryHover">
            Criar torneio
          </Link>
        </div>
        <div className="mt-8 grid gap-4">
          {tournaments.map((item) => (
            <div key={item.title} className="rounded-[1.75rem] border border-border bg-background/80 p-6">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-xl font-semibold">{item.title}</h2>
                  <p className="text-sm text-muted">{item.status}</p>
                </div>
                <div className="text-sm font-semibold text-primary">{item.prize}</div>
              </div>
              <div className="mt-5 flex flex-wrap gap-3 text-sm text-muted">
                <span className="rounded-2xl border border-border bg-surface px-3 py-2">Single Elimination</span>
                <span className="rounded-2xl border border-border bg-surface px-3 py-2">FPS</span>
                <span className="rounded-2xl border border-border bg-surface px-3 py-2">Brasil</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
