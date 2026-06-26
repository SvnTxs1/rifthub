import { ReactNode } from 'react';
import { AdminSidebar } from './_components/AdminSidebar';
import { Shield } from 'lucide-react';

export const metadata = {
  title: 'Admin — RiftHub',
  description: 'Painel administrativo do RiftHub',
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  // NOTE: In production, add server-side auth check here:
  // const session = await getServerSession(); if (!session || session.role !== 'admin') redirect('/login');

  return (
    <div className="flex h-screen overflow-hidden bg-[#0A0A0A]">
      {/* Sidebar */}
      <AdminSidebar />

      {/* Main content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top bar */}
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-white/[0.06] bg-[#0D0D0D] px-6">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-indigo-400" />
            <span className="text-sm font-medium text-white/60">Painel Administrativo</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/5 px-3 py-1.5">
              <div className="h-1.5 w-1.5 rounded-full bg-red-400 animate-pulse" />
              <span className="text-xs font-medium text-red-400">Admin</span>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}
