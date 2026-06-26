'use client';

import Link from 'next/link';
import { ArrowRight, Trophy, ShieldCheck, Sparkles, Swords, Users, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';

const featureCards = [
  {
    title: 'Crie torneios rápidos',
    description: 'Configure inscrições pagas, tabelas e chaves de brackets automáticas em minutos.',
    icon: Trophy,
  },
  {
    title: 'Gerencie partidas ao vivo',
    description: 'Resultados em tempo real, controle de check-in, W.O. e atualizações automáticas.',
    icon: Swords,
  },
  {
    title: 'Divisão de grupos e playoffs',
    description: 'Divisão de grupos equilibrada por sementes (snake seeding) e fase final eliminatória.',
    icon: Users,
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } },
};

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-7xl flex-col gap-12 p-6 pb-20 lg:px-12">
      {/* Hero Section */}
      <section className="grid gap-12 pt-10 lg:grid-cols-[1.15fr_0.95fr] lg:items-center">
        <motion.div 
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="space-y-6"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-4 py-2 text-sm text-indigo-400 backdrop-blur-md">
            <Sparkles className="h-4 w-4 text-indigo-400" />
            RiftHub v2.0 • Motor de Torneios Avançado
          </span>
          <div className="space-y-5">
            <div className="space-y-4">
              <p className="text-sm font-bold uppercase tracking-[0.3em] text-indigo-500">Compita. Evolua. Vença.</p>
              <h1 className="text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-6xl">
                Crie torneios, gerencie brackets e entregue prêmios.
              </h1>
            </div>
            <p className="max-w-2xl text-lg text-white/60">
              A plataforma definitiva de eSports para organizadores de campeonatos de FPS, MOBAs e Fighting Games. Brackets, grupos e sistema suíço automatizados.
            </p>
          </div>
          <div className="flex flex-col gap-4 sm:flex-row">
            <Link href="/register" className="inline-flex items-center justify-center rounded-2xl bg-indigo-600 px-6 py-4 text-sm font-semibold text-white transition duration-200 hover:bg-indigo-500 hover:scale-[1.02] active:scale-[0.98]">
              Começar agora
              <ArrowRight className="ml-3 h-4 w-4" />
            </Link>
            <Link href="/tournaments" className="inline-flex items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.02] px-6 py-4 text-sm font-semibold text-white/90 backdrop-blur-md transition duration-200 hover:border-indigo-500 hover:bg-white/[0.04]">
              Explorar Torneios
            </Link>
          </div>
        </motion.div>

        {/* Featured Tournament Card */}
        <motion.div 
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="relative overflow-hidden rounded-[2rem] border border-white/[0.08] bg-white/[0.02] p-8 shadow-2xl backdrop-blur-xl"
        >
          <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-indigo-500/10 to-transparent" />
          <div className="relative grid gap-6">
            <div className="rounded-3xl border border-white/[0.08] bg-white/[0.03] p-6 backdrop-blur-md">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-wider text-indigo-400 font-bold">Torneio em Destaque</p>
                  <h2 className="text-2xl font-bold mt-1 text-white">Liga RiftHub • Valorant</h2>
                </div>
                <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs uppercase tracking-widest text-emerald-400 font-bold border border-emerald-500/20">
                  Ao vivo
                </span>
              </div>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl bg-white/[0.02] p-4 border border-white/[0.04]">
                  <p className="text-xs uppercase tracking-wider text-white/40">Participantes</p>
                  <p className="mt-1 text-3xl font-extrabold text-white">64 / 64</p>
                </div>
                <div className="rounded-2xl bg-white/[0.02] p-4 border border-white/[0.04]">
                  <p className="text-xs uppercase tracking-wider text-white/40">Premiação</p>
                  <p className="mt-1 text-3xl font-extrabold text-indigo-400">R$ 5.000</p>
                </div>
              </div>
            </div>

            {/* Quick stats / Features */}
            <div className="grid gap-4">
              <div className="flex items-center gap-4 rounded-2xl border border-white/[0.04] bg-white/[0.01] p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  <Calendar className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-white">Rodada Final Hoje</h4>
                  <p className="text-xs text-white/50">Disputas das semifinais e finais a partir das 19:00.</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Features Grid */}
      <motion.section 
        variants={containerVariants}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true }}
        className="grid gap-6 lg:grid-cols-3 pt-12"
      >
        {featureCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <motion.div 
              key={idx}
              variants={itemVariants}
              whileHover={{ y: -8, transition: { duration: 0.2 } }}
              className="rounded-3xl border border-white/[0.08] bg-white/[0.02] p-8 backdrop-blur-md transition hover:border-indigo-500/50 hover:bg-white/[0.04]"
            >
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                <Icon className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold text-white">{card.title}</h3>
              <p className="mt-3 text-sm text-white/60 leading-relaxed">{card.description}</p>
            </motion.div>
          );
        })}
      </motion.section>

      {/* Trust sections */}
      <motion.section 
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 pt-6"
      >
        <div className="rounded-3xl border border-white/[0.06] bg-white/[0.01] p-6">
          <ShieldCheck className="mb-4 h-8 w-8 text-emerald-400" />
          <h4 className="text-lg font-semibold text-white">Seguro e Justo</h4>
          <p className="mt-2 text-xs text-white/50">Algoritmo de seeding balanceado para evitar brackets injustos e trapaças de chaves.</p>
        </div>
        <div className="rounded-3xl border border-white/[0.06] bg-white/[0.01] p-6">
          <Trophy className="mb-4 h-8 w-8 text-amber-400" />
          <h4 className="text-lg font-semibold text-white">Todos os Formatos</h4>
          <p className="mt-2 text-xs text-white/50">Suporte a Eliminação Única/Dupla, Pontos Corridos, Suíço, Fase de Grupos e Playoffs.</p>
        </div>
        <div className="rounded-3xl border border-white/[0.06] bg-white/[0.01] p-6 sm:col-span-2 lg:col-span-1">
          <Sparkles className="mb-4 h-8 w-8 text-indigo-400" />
          <h4 className="text-lg font-semibold text-white">100% Responsivo</h4>
          <p className="mt-2 text-xs text-white/50">Gerencie e reporte resultados direto do celular, na arena do campeonato ou de casa.</p>
        </div>
      </motion.section>
    </main>
  );
}
