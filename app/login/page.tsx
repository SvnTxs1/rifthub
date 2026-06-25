import Link from 'next/link';

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col justify-center p-6 text-white sm:p-10">
      <div className="rounded-[2rem] border border-border bg-surface/95 p-10 shadow-glow backdrop-blur-xl">
        <div className="mb-8">
          <p className="text-sm uppercase tracking-[0.35em] text-primary">Entrar</p>
          <h1 className="mt-4 text-3xl font-semibold">Acesse sua conta RiftHub.</h1>
        </div>
        <form className="grid gap-6">
          <label className="space-y-2 text-sm text-muted">
            <span>Email</span>
            <input type="email" placeholder="seu@email.com" className="w-full rounded-3xl border border-border bg-background px-4 py-3 text-white outline-none transition focus:border-primary" />
          </label>
          <label className="space-y-2 text-sm text-muted">
            <span>Senha</span>
            <input type="password" placeholder="••••••••" className="w-full rounded-3xl border border-border bg-background px-4 py-3 text-white outline-none transition focus:border-primary" />
          </label>
          <button type="submit" className="rounded-3xl bg-primary px-5 py-4 text-sm font-semibold text-white transition hover:bg-primaryHover">
            Entrar
          </button>
          <p className="text-sm text-muted">
            Não tem conta?{' '}
            <Link href="/register" className="text-primary hover:underline">
              Criar agora
            </Link>
          </p>
        </form>
      </div>
    </main>
  );
}
