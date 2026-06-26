'use server';

import { supabaseAdmin } from '@/lib/supabaseAdmin';
import type { DashboardStats } from '@/types/admin';

export async function getDashboardStatsAction(): Promise<DashboardStats> {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

  const [
    { count: totalUsers },
    { count: totalTournaments },
    { count: totalTeams },
    { count: totalGames },
    { count: activeTournaments },
    { count: newUsers },
    { data: revenueData },
    { count: pendingReports },
  ] = await Promise.all([
    supabaseAdmin.from('profiles').select('*', { count: 'exact', head: true }),
    supabaseAdmin.from('tournaments').select('*', { count: 'exact', head: true }),
    supabaseAdmin.from('teams').select('*', { count: 'exact', head: true }),
    supabaseAdmin.from('games').select('*', { count: 'exact', head: true }),
    supabaseAdmin.from('tournaments').select('*', { count: 'exact', head: true }).in('status', ['ongoing', 'checkin', 'registration']),
    supabaseAdmin.from('profiles').select('*', { count: 'exact', head: true }).gte('created_at', startOfMonth),
    supabaseAdmin.from('transactions').select('amount').eq('status', 'paid'),
    supabaseAdmin.from('match_reports').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
  ]);

  const totalRevenue = (revenueData ?? []).reduce(
    (sum: number, t: { amount: number }) => sum + (t.amount ?? 0),
    0
  );

  return {
    totalUsers: totalUsers ?? 0,
    totalTournaments: totalTournaments ?? 0,
    totalTeams: totalTeams ?? 0,
    totalGames: totalGames ?? 0,
    activeTournaments: activeTournaments ?? 0,
    totalRevenue,
    newUsersThisMonth: newUsers ?? 0,
    pendingReports: pendingReports ?? 0,
  };
}

export async function getUserGrowthAction(): Promise<{ month: string; count: number }[]> {
  // Last 6 months
  const months: { month: string; count: number }[] = [];
  const now = new Date();

  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const start = d.toISOString();
    const end = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59).toISOString();

    const { count } = await supabaseAdmin
      .from('profiles')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', start)
      .lte('created_at', end);

    months.push({
      month: d.toLocaleString('pt-BR', { month: 'short', year: '2-digit' }),
      count: count ?? 0,
    });
  }

  return months;
}

export async function getTournamentStatusStatsAction(): Promise<{ status: string; count: number }[]> {
  const statuses = ['draft', 'registration', 'checkin', 'ongoing', 'finished', 'canceled'];
  const results = await Promise.all(
    statuses.map(async (status) => {
      const { count } = await supabaseAdmin
        .from('tournaments')
        .select('*', { count: 'exact', head: true })
        .eq('status', status);
      return { status, count: count ?? 0 };
    })
  );
  return results;
}
