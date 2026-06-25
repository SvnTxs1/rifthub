import { Metadata } from 'next';

type TournamentPageProps = {
  params?: Promise<{ slug: string | string[] | undefined }>;
  searchParams?: Promise<any>;
};

export async function generateMetadata({ params }: TournamentPageProps): Promise<Metadata> {
  const resolvedParams = await params;
  const slug = typeof resolvedParams?.slug === 'string' ? resolvedParams.slug : Array.isArray(resolvedParams?.slug) ? resolvedParams.slug[0] ?? '' : '';

  return {
    title: `${slug} • RiftHub`,
    description: 'Detalhes do torneio, inscrições, bracket e partidas.',
  };
}

export default async function TournamentDetailPage({ params }: TournamentPageProps) {
  const resolvedParams = await params;
  const slug = typeof resolvedParams?.slug === 'string' ? resolvedParams.slug : Array.isArray(resolvedParams?.slug) ? resolvedParams.slug[0] ?? '' : '';

  return (
    <main className="mx-auto min-h-screen max-w-6xl p-6 text-white sm:p-10">
      <div className="rounded-[2rem] border border-border bg-surface p-8 shadow-glow">
        <div className="space-y-4">
          <p className="text-sm uppercase tracking-[0.25em] text-muted">Torneio</p>
          <h1 className="text-4xl font-semibold">{slug.replace(/-/g, ' ')}</h1>
          <p className="max-w-3xl text-sm text-muted">
            Plataforma de torneios com inscrição paga, bracket automático, check-in e resultados.
          </p>
        </div>
        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          <div className="rounded-3xl border border-border bg-background/80 p-6">
            <p className="text-sm uppercase tracking-[0.25em] text-muted">Partidas</p>
            <p className="mt-4 text-3xl font-semibold">24</p>
          </div>
          <div className="rounded-3xl border border-border bg-background/80 p-6">
            <p className="text-sm uppercase tracking-[0.25em] text-muted">Inscritos</p>
            <p className="mt-4 text-3xl font-semibold">32</p>
          </div>
          <div className="rounded-3xl border border-border bg-background/80 p-6">
            <p className="text-sm uppercase tracking-[0.25em] text-muted">Premiação</p>
            <p className="mt-4 text-3xl font-semibold">R$ 4.200</p>
          </div>
        </div>
      </div>
    </main>
  );
}
