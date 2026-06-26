type StatusVariant =
  | 'draft' | 'registration' | 'checkin' | 'ongoing' | 'finished' | 'canceled'
  | 'pending' | 'paid' | 'failed' | 'refunded'
  | 'active' | 'inactive' | 'banned'
  | 'info' | 'warning' | 'error' | 'admin' | 'match' | 'payment'
  | 'user' | 'organizer' | 'captain' | 'admin_role'
  | 'single' | 'double' | 'solo' | 'team';

const variantConfig: Record<string, { label: string; classes: string }> = {
  draft: { label: 'Rascunho', classes: 'bg-white/[0.06] text-white/50 border-white/[0.08]' },
  registration: { label: 'Inscrições', classes: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
  checkin: { label: 'Check-in', classes: 'bg-purple-500/10 text-purple-400 border-purple-500/20' },
  ongoing: { label: 'Em curso', classes: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
  finished: { label: 'Finalizado', classes: 'bg-white/[0.05] text-white/40 border-white/[0.06]' },
  canceled: { label: 'Cancelado', classes: 'bg-red-500/10 text-red-400 border-red-500/20' },
  pending: { label: 'Pendente', classes: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
  paid: { label: 'Pago', classes: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
  failed: { label: 'Falhou', classes: 'bg-red-500/10 text-red-400 border-red-500/20' },
  refunded: { label: 'Reembolsado', classes: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' },
  active: { label: 'Ativo', classes: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
  inactive: { label: 'Inativo', classes: 'bg-white/[0.05] text-white/40 border-white/[0.06]' },
  banned: { label: 'Banido', classes: 'bg-red-500/10 text-red-400 border-red-500/20' },
  info: { label: 'Info', classes: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
  warning: { label: 'Aviso', classes: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
  error: { label: 'Erro', classes: 'bg-red-500/10 text-red-400 border-red-500/20' },
  admin: { label: 'Admin', classes: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' },
  match: { label: 'Partida', classes: 'bg-purple-500/10 text-purple-400 border-purple-500/20' },
  payment: { label: 'Pagamento', classes: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
  user: { label: 'Usuário', classes: 'bg-white/[0.05] text-white/50 border-white/[0.08]' },
  organizer: { label: 'Organizador', classes: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
  captain: { label: 'Capitão', classes: 'bg-purple-500/10 text-purple-400 border-purple-500/20' },
  admin_role: { label: 'Admin', classes: 'bg-red-500/10 text-red-400 border-red-500/20' },
  single: { label: 'Eliminação Simples', classes: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' },
  double: { label: 'Dupla Eliminação', classes: 'bg-purple-500/10 text-purple-400 border-purple-500/20' },
  solo: { label: 'Solo', classes: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' },
  team: { label: 'Times', classes: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
};

interface StatusBadgeProps {
  status: string;
  customLabel?: string;
}

export function StatusBadge({ status, customLabel }: StatusBadgeProps) {
  const config = variantConfig[status] ?? {
    label: status,
    classes: 'bg-white/[0.05] text-white/40 border-white/[0.06]',
  };

  return (
    <span
      className={`inline-flex items-center rounded-lg border px-2 py-0.5 text-xs font-medium ${config.classes}`}
    >
      {customLabel ?? config.label}
    </span>
  );
}
