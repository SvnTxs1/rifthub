import { getDashboardStatsAction, getUserGrowthAction, getTournamentStatusStatsAction } from '@/actions/admin/analyticsActions';
import { StatCard } from './_components/StatCard';
import {
  Users, Trophy, UsersRound, Gamepad2, Zap, DollarSign, UserPlus, Flag,
} from 'lucide-react';
import Link from 'next/link';

function formatCurrency(value: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}

const statusLabels: Record<string, string> = {
  draft: 'Rascunho',
  registration: 'Inscrições',
  checkin: 'Check-in',
  ongoing: 'Em curso',
  finished: 'Finalizado',
  canceled: 'Cancelado',
};

const statusColors: Record<string, string> = {
  draft: 'bg-white/[0.04]',
  registration: 'bg-blue-500/10',
  checkin: 'bg-purple-500/10',
  ongoing: 'bg-emerald-500/10',
  finished: 'bg-white/[0.03]',
  canceled: 'bg-red-500/10',
};

export default async function AdminDashboard() {
  const [stats, growth, tournamentStats] = await Promise.all([
    getDashboardStatsAction().catch(() => null),
    getUserGrowthAction().catch(() => []),
    getTournamentStatusStatsAction().catch(() => []),
  ]);

  const maxGrowth = Math.max(...growth.map((g) => g.count), 1);

  const quickLinks = [
    { label: 'Criar Jogo', href: '/admin/games', icon: Gamepad2, color: 'text-indigo-400' },
    { label: 'Novo Torneio', href: '/admin/tournaments', icon: Trophy, color: 'text-amber-400' },
    { label: 'Gerenciar Usuários', href: '/admin/users', icon: Users, color: 'text-emerald-400' },
    { label: 'Configurações', href: '/admin/settings', icon: Zap, color: 'text-purple-400' },
    { label: 'Ver Logs', href: '/admin/logs', icon: Flag, color: 'text-red-400' },
    { label: 'Notificações', href: '/admin/notifications', icon: UserPlus, color: 'text-cyan-400' },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="mt-1 text-sm text-white/40">Bem-vindo ao painel administrativo do RiftHub.</p>
      </div>

      {/* Stats Grid */}
      {stats && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard
            title="Usuários Totais"
            value={stats.totalUsers.toLocaleString('pt-BR')}
            icon={<Users className="h-5 w-5" />}
            color="indigo"
            subtitle={`+${stats.newUsersThisMonth} este mês`}
          />
          <StatCard
            title="Torneios"
            value={stats.totalTournaments.toLocaleString('pt-BR')}
            icon={<Trophy className="h-5 w-5" />}
            color="yellow"
            subtitle={`${stats.activeTournaments} ativos`}
          />
          <StatCard
            title="Times"
            value={stats.totalTeams.toLocaleString('pt-BR')}
            icon={<UsersRound className="h-5 w-5" />}
            color="purple"
          />
          <StatCard
            title="Receita Total"
            value={formatCurrency(stats.totalRevenue)}
            icon={<DollarSign className="h-5 w-5" />}
            color="green"
          />
          <StatCard
            title="Jogos Cadastrados"
            value={stats.totalGames.toLocaleString('pt-BR')}
            icon={<Gamepad2 className="h-5 w-5" />}
            color="cyan"
          />
          <StatCard
            title="Novos Usuários"
            value={stats.newUsersThisMonth.toLocaleString('pt-BR')}
            icon={<UserPlus className="h-5 w-5" />}
            color="indigo"
            subtitle="Mês atual"
          />
          <StatCard
            title="Reportes Pendentes"
            value={stats.pendingReports.toLocaleString('pt-BR')}
            icon={<Flag className="h-5 w-5" />}
            color="red"
          />
          <StatCard
            title="Torneios Ativos"
            value={stats.activeTournaments.toLocaleString('pt-BR')}
            icon={<Zap className="h-5 w-5" />}
            color="green"
          />
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* User Growth Chart */}
        <div className="lg:col-span-2 rounded-2xl border border-white/[0.06] bg-[#111] p-6">
          <h2 className="mb-5 text-sm font-semibold text-white">Crescimento de Usuários</h2>
          {growth.length > 0 ? (
            <div className="flex items-end gap-3 h-36">
              {growth.map((g) => (
                <div key={g.month} className="flex flex-1 flex-col items-center gap-2">
                  <span className="text-xs font-medium text-white/60">{g.count}</span>
                  <div
                    className="w-full rounded-t-lg bg-indigo-500/30 border-t border-indigo-500/60 transition-all hover:bg-indigo-500/50"
                    style={{ height: `${Math.max((g.count / maxGrowth) * 100, 4)}%` }}
                    title={`${g.month}: ${g.count} usuários`}
                  />
                  <span className="text-[10px] text-white/30">{g.month}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex h-36 items-center justify-center text-sm text-white/30">
              Sem dados disponíveis
            </div>
          )}
        </div>

        {/* Tournament Status Breakdown */}
        <div className="rounded-2xl border border-white/[0.06] bg-[#111] p-6">
          <h2 className="mb-5 text-sm font-semibold text-white">Torneios por Status</h2>
          <div className="space-y-2.5">
            {tournamentStats.map((s) => (
              <div key={s.status} className="flex items-center gap-3">
                <div className={`h-2 w-2 rounded-full ${statusColors[s.status] || 'bg-white/20'}`} />
                <span className="flex-1 text-xs text-white/50">{statusLabels[s.status] || s.status}</span>
                <span className="text-xs font-semibold text-white">{s.count}</span>
              </div>
            ))}
            {tournamentStats.length === 0 && (
              <p className="text-xs text-white/30">Sem torneios registrados.</p>
            )}
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div className="rounded-2xl border border-white/[0.06] bg-[#111] p-6">
        <h2 className="mb-5 text-sm font-semibold text-white">Ações Rápidas</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {quickLinks.map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                className="flex flex-col items-center gap-2.5 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 text-center transition hover:border-white/[0.10] hover:bg-white/[0.05] group"
              >
                <div className={`${link.color} transition-transform group-hover:scale-110`}>
                  <Icon className="h-6 w-6" />
                </div>
                <span className="text-xs font-medium text-white/60 group-hover:text-white/80 transition">
                  {link.label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
