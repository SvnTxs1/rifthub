'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Trophy, Calendar, DollarSign, Users, ArrowRight, Activity, Plus } from 'lucide-react';
import { motion } from 'framer-motion';
import { Skeleton, SkeletonCard } from '../components/Skeleton';

export default function DashboardPage() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  const stats = [
    { title: 'Torneios Inscritos', value: '4', icon: Trophy, change: '+1 este mês', color: 'text-indigo-400' },
    { title: 'Próximo Jogo', value: 'Hoje às 18:00', icon: Calendar, change: 'vs Team Liquid', color: 'text-amber-400' },
    { title: 'Saldo de Prêmios', value: 'R$ 1.250', icon: DollarSign, change: '+R$ 500 ontem', color: 'text-emerald-400' },
    { title: 'Integrantes do Time', value: '5', icon: Users, change: 'Time: RiftKings', color: 'text-purple-400' },
  ];

  const recentMatches = [
    { id: 1, tournament: 'Liga RiftHub • Valorant', opponent: 'Fúria Esports', time: '18:00', status: 'ready', round: 'Semifinal' },
    { id: 2, tournament: 'Tekken 8 Showdown', opponent: 'Chovy', time: 'Amanhã', status: 'pending', round: 'Round 2' },
  ];

  const activities = [
    { id: 1, text: 'Você se inscreveu no torneio CS2 Pro Cup', time: 'há 2 horas' },
    { id: 2, text: 'Resultado confirmado: Vitória contra LOUD (2-0)', time: 'há 1 dia' },
    { id: 3, text: 'Premiação de R$ 500 recebida por Tekken Showdown', time: 'há 3 dias' },
  ];

  if (isLoading) {
    return (
      <main className="mx-auto min-h-screen max-w-7xl p-6 pb-20 lg:px-12 space-y-8">
        <div className="flex justify-between items-center">
          <div className="space-y-2 w-1/3">
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-4 w-5/6" />
          </div>
          <Skeleton className="h-12 w-32 rounded-2xl" />
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-32 rounded-3xl" />
          <Skeleton className="h-32 rounded-3xl" />
          <Skeleton className="h-32 rounded-3xl" />
          <Skeleton className="h-32 rounded-3xl" />
        </div>
        <div className="grid gap-8 lg:grid-cols-[1.8fr_1.2fr]">
          <div className="space-y-4">
            <Skeleton className="h-6 w-1/4" />
            <SkeletonCard />
            <SkeletonCard />
          </div>
          <div className="space-y-4">
            <Skeleton className="h-6 w-1/4" />
            <Skeleton className="h-80 rounded-[2rem]" />
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-screen max-w-7xl p-6 pb-20 lg:px-12 text-white">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-10">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Dashboard</h1>
          <p className="text-sm text-white/50">Bem-vindo de volta! Acompanhe suas disputas e resultados.</p>
        </div>
        <Link
          href="/tournaments/create"
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 hover:scale-[1.02] active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" />
          Criar Torneio
        </Link>
      </div>

      {/* Stats Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-10"
      >
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div
              key={idx}
              className="rounded-3xl border border-white/[0.08] bg-white/[0.02] p-6 backdrop-blur-md relative overflow-hidden"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm text-white/50 font-medium">{stat.title}</span>
                <span className={`rounded-xl bg-white/[0.04] p-2 border border-white/[0.04] ${stat.color}`}>
                  <Icon className="h-5 w-5" />
                </span>
              </div>
              <p className="mt-4 text-2xl font-bold text-white leading-none">{stat.value}</p>
              <p className="mt-2 text-xs text-white/40">{stat.change}</p>
            </div>
          );
        })}
      </motion.div>

      {/* Main Content Grid */}
      <div className="grid gap-8 lg:grid-cols-[1.8fr_1.2fr]">
        {/* Left Column: Matches */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="space-y-6"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold">Partidas Pendentes</h3>
            <span className="text-xs text-indigo-400 font-semibold uppercase tracking-wider">Ao Vivo</span>
          </div>

          <div className="grid gap-4">
            {recentMatches.map((match) => (
              <div
                key={match.id}
                className="rounded-3xl border border-white/[0.08] bg-white/[0.02] p-6 backdrop-blur-md flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 hover:border-white/[0.15] transition"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-full border border-indigo-500/20">
                      {match.round}
                    </span>
                    <span className="text-xs text-white/40">{match.tournament}</span>
                  </div>
                  <h4 className="text-lg font-bold text-white">vs {match.opponent}</h4>
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-4 border-t border-white/[0.04] pt-4 sm:border-t-0 sm:pt-0">
                  <div className="text-sm font-medium text-white/60">Horário: {match.time}</div>
                  <Link
                    href={`/tournaments/liga-rifthub`}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-400 hover:text-indigo-300 group"
                  >
                    Lobby da Partida
                    <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Right Column: Activity log */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="rounded-[2rem] border border-white/[0.08] bg-white/[0.02] p-8 shadow-2xl backdrop-blur-xl h-fit space-y-6"
        >
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-indigo-400" />
            <h3 className="text-xl font-bold">Atividade Recente</h3>
          </div>

          <div className="space-y-6">
            {activities.map((act) => (
              <div key={act.id} className="relative pl-6 before:absolute before:left-0 before:top-2 before:h-2 before:w-2 before:rounded-full before:bg-indigo-500">
                <p className="text-sm text-white/80">{act.text}</p>
                <span className="text-xs text-white/40 block mt-1">{act.time}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </main>
  );
}
