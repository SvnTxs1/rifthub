import Link from 'next/link';
import { ArrowRight, Trophy, ShieldCheck, Sparkles } from 'lucide-react';

const featureCards = [
  {
    title: 'Crie torneios rápidos',
    description: 'Configuração de torneios com inscrição paga, jogos e brackets em minutos.',
  },
  {
    title: 'Gerencie partidas',
    description: 'Status ao vivo, resultado colaborativo e painel do organizador.',
  },
  {
    title: 'Cobrança e premiação',
    description: 'Fluxo completo de pagamento, cupom e cálculo automático de premiação.',
  },
];

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-7xl flex-col gap-10 p-6 lg:px-12">
      <section className="grid gap-10 pt-10 lg:grid-cols-[1.25fr_0.95fr] lg:items-center">
        <div className="space-y-6">
          <span className="inline-flex items-center rounded-full border border-border bg-surface px-4 py-2 text-sm text-muted">
            RiftHub MVP • Plataforma de torneios eSports
          </span>
          <div className="space-y-5 text-white">
            <div className="space-y-4">
              <p className="text-sm uppercase tracking-[0.3em] text-primary">Compita. Evolua. Vença.</p>
              <h1 className="max-w-3xl text-5xl font-semibold leading-[1.05] tracking-[-0.03em] sm:text-6xl">
                Crie torneios pago, gerencie brackets e entregue prêmios automaticamente.
              </h1>
            </div>
            <p className="max-w-2xl text-lg text-muted">
              Uma plataforma mobile-first para organizadores, equipes e jogadores de Fighting Games, FPS e MOBAs.
            </p>
          </div>
          <div className="flex flex-col gap-4 sm:flex-row">
            <Link href="/register" className="inline-flex items-center justify-center rounded-2xl bg-primary px-6 py-4 text-sm font-semibold text-white transition hover:bg-primaryHover">
              Começar agora
              <ArrowRight className="ml-3 h-4 w-4" />
            </Link>
            <Link href="/dashboard" className="inline-flex items-center justify-center rounded-2xl border border-border bg-transparent px-6 py-4 text-sm font-semibold text-white/90 transition hover:border-primary">
              Ver dashboard
            </Link>
          </div>
        </div>
        <div className="relative overflow-hidden rounded-[2rem] border border-border bg-[#0F0F16] p-8 shadow-glow">
          <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-primary/30 to-transparent" />
          <div className="relative grid gap-6">
            <div className="rounded-3xl border border-border bg-[#14141D] p-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm text-muted">Torneio em destaque</p>
                  <h2 className="text-xl font-semibold">Liga RiftHub • Valorant</h2>
                </div>
                <span className="rounded-full bg-primary/10 px-3 py-1 text-xs uppercase tracking-[0.25em] text-primary">
                  Ao vivo
                </span>
              </div>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <div className="rounded-3xl bg-background/70 p-4">
                  <p className="text-xs uppercase tracking-[0.22em] text-muted">Participantes</p>
                  <p className="mt-2 text-2xl font-semibold">64</p>
                </div>
                <div className="rounded-3xl bg-background/70 p-4">
                  <p className="text-xs uppercase tracking-[0.22em] text-muted">Premiação</p>
                  <p className="mt-2 text-2xl font-semibold">R$ 4.200</p>
                </div>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {featureCards.map((card) => (
                <div key={card.title} className="rounded-3xl border border-border bg-surface p-5">
                  <h3 className="text-lg font-semibold text-white">{card.title}</h3>
                  <p className="mt-3 text-sm text-muted">{card.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-8 lg:grid-cols-3">
        <div className="rounded-[2rem] border border-border bg-surface p-8 shadow-glow">
          <ShieldCheck className="mb-5 h-10 w-10 text-primary" />
          <h2 className="text-2xl font-semibold">Autenticação segura</h2>
          <p className="mt-4 text-sm text-muted">
            Login e cadastro com email, avatar e OAuth via Discord para times e organizações.
          </p>
        </div>
        <div className="rounded-[2rem] border border-border bg-surface p-8 shadow-glow">
          <Trophy className="mb-5 h-10 w-10 text-primary" />
          <h2 className="text-2xl font-semibold">Brackets automáticos</h2>
          <p className="mt-4 text-sm text-muted">
            Single e Double elimination para torneios solo ou em equipe com check-in e W.O.
          </p>
        </div>
        <div className="rounded-[2rem] border border-border bg-surface p-8 shadow-glow">
          <Sparkles className="mb-5 h-10 w-10 text-primary" />
          <h2 className="text-2xl font-semibold">Painéis inteligentes</h2>
          <p className="mt-4 text-sm text-muted">
            Dashboards para organizadores e jogadores com estatísticas, torneios e histórico.
          </p>
        </div>
      </section>
    </main>
  );
}
