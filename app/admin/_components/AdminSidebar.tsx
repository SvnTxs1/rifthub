'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Gamepad2,
  Tags,
  Trophy,
  Users,
  UsersRound,
  Shield,
  Bell,
  Image,
  Settings,
  BarChart3,
  FileText,
  ChevronRight,
  Zap,
} from 'lucide-react';

const navGroups = [
  {
    label: 'Visão Geral',
    items: [
      { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
      { label: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
    ],
  },
  {
    label: 'Conteúdo',
    items: [
      { label: 'Jogos', href: '/admin/games', icon: Gamepad2 },
      { label: 'Categorias', href: '/admin/categories', icon: Tags },
      { label: 'Torneios', href: '/admin/tournaments', icon: Trophy },
      { label: 'Times', href: '/admin/teams', icon: UsersRound },
      { label: 'Banners', href: '/admin/banners', icon: Image },
    ],
  },
  {
    label: 'Usuários',
    items: [
      { label: 'Usuários', href: '/admin/users', icon: Users },
      { label: 'Moderadores', href: '/admin/moderators', icon: Shield },
      { label: 'Notificações', href: '/admin/notifications', icon: Bell },
    ],
  },
  {
    label: 'Sistema',
    items: [
      { label: 'Configurações', href: '/admin/settings', icon: Settings },
      { label: 'Logs', href: '/admin/logs', icon: FileText },
    ],
  },
];

export function AdminSidebar() {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === '/admin') return pathname === '/admin';
    return pathname.startsWith(href);
  };

  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-white/[0.06] bg-[#0D0D0D]">
      {/* Logo */}
      <div className="flex h-16 items-center gap-3 border-b border-white/[0.06] px-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600">
          <Zap className="h-4 w-4 text-white" />
        </div>
        <div>
          <p className="text-sm font-bold text-white leading-none">RiftHub</p>
          <p className="text-[10px] text-white/30 mt-0.5 font-medium uppercase tracking-widest">Admin</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3">
        {navGroups.map((group) => (
          <div key={group.label} className="mb-5">
            <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-widest text-white/25">
              {group.label}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 group ${
                        active
                          ? 'bg-indigo-500/10 text-indigo-300 border border-indigo-500/20'
                          : 'text-white/50 hover:bg-white/[0.04] hover:text-white/80'
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 shrink-0 transition-colors ${
                          active ? 'text-indigo-400' : 'text-white/30 group-hover:text-white/60'
                        }`}
                      />
                      <span className="flex-1">{item.label}</span>
                      {active && <ChevronRight className="h-3 w-3 text-indigo-400/50" />}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-white/[0.06] p-4">
        <Link
          href="/"
          className="flex items-center gap-2 text-xs text-white/30 hover:text-white/60 transition"
        >
          ← Voltar ao site
        </Link>
      </div>
    </aside>
  );
}
