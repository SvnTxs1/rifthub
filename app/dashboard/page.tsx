export default function DashboardPage() {
  return (
    <main className="mx-auto min-h-screen max-w-6xl p-6 text-white sm:p-10">
      <section className="grid gap-8 lg:grid-cols-[1.7fr_1fr]">
        <div className="rounded-[2rem] border border-border bg-surface p-8 shadow-glow">
          <h1 className="text-3xl font-semibold">Dashboard</h1>
          <p className="mt-4 text-sm text-muted">Visão geral de torneios, receita e atividade recente.</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl border border-border bg-background/80 p-6">
              <p className="text-sm text-muted">Torneios criados</p>
              <p className="mt-4 text-3xl font-semibold">12</p>
            </div>
            <div className="rounded-3xl border border-border bg-background/80 p-6">
              <p className="text-sm text-muted">Receita</p>
              <p className="mt-4 text-3xl font-semibold">R$ 18.400</p>
            </div>
          </div>
        </div>
        <div className="space-y-4">
          <div className="rounded-[2rem] border border-border bg-surface p-8 shadow-glow">
            <p className="text-sm uppercase tracking-[0.25em] text-muted">Próximo check-in</p>
            <p className="mt-4 text-2xl font-semibold">CS2 League • Hoje às 18:00</p>
          </div>
          <div className="rounded-[2rem] border border-border bg-surface p-8 shadow-glow">
            <p className="text-sm uppercase tracking-[0.25em] text-muted">Status do torneio</p>
            <ul className="mt-4 space-y-3 text-sm text-muted">
              <li>64 participantes em inscrição</li>
              <li>23 partidas pendentes</li>
              <li>8 jogos em disputa</li>
            </ul>
          </div>
        </div>
      </section>
    </main>
  );
}
