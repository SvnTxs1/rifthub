'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { Pencil, Trash2, Loader2 } from 'lucide-react';
import { DataTable, Column } from '../_components/DataTable';
import { DeleteDialog } from '../_components/DeleteDialog';
import { AdminFormModal } from '../_components/AdminFormModal';
import { SearchBar } from '../_components/SearchBar';
import { FilterBar } from '../_components/FilterBar';
import { Pagination } from '../_components/Pagination';
import { StatusBadge } from '../_components/StatusBadge';
import { updateTournamentAdminAction, deleteTournamentAdminAction } from '@/actions/admin/tournamentActions';
import type { TournamentAdmin, PaginatedResult } from '@/types/admin';

interface TournamentsClientProps {
  result: PaginatedResult<TournamentAdmin>;
  currentPage: number;
}

type TournForm = { name: string; status: string; region: string; entry_fee: string; max_participants: string };

const STATUS_OPTIONS = [
  { label: 'Rascunho', value: 'draft' },
  { label: 'Inscrições', value: 'registration' },
  { label: 'Check-in', value: 'checkin' },
  { label: 'Em curso', value: 'ongoing' },
  { label: 'Finalizado', value: 'finished' },
  { label: 'Cancelado', value: 'canceled' },
];

export function TournamentsClient({ result, currentPage }: TournamentsClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [editing, setEditing] = useState<TournamentAdmin | null>(null);
  const [deletingItem, setDeletingItem] = useState<TournamentAdmin | null>(null);
  const [error, setError] = useState('');

  const form = useForm<TournForm>({ defaultValues: { name: '', status: 'draft', region: '', entry_fee: '0', max_participants: '' } });

  const openEdit = (item: TournamentAdmin) => {
    setEditing(item);
    form.reset({
      name: item.name,
      status: item.status,
      region: item.region ?? '',
      entry_fee: String(item.entry_fee ?? 0),
      max_participants: String(item.max_participants ?? ''),
    });
    setError('');
  };

  const handleSubmit = form.handleSubmit((data) => {
    if (!editing) return;
    startTransition(async () => {
      const res = await updateTournamentAdminAction(editing.id, {
        name: data.name,
        status: data.status,
        region: data.region || undefined,
        entry_fee: parseFloat(data.entry_fee) || 0,
        max_participants: data.max_participants ? parseInt(data.max_participants) : undefined,
      });
      if (!res.success) { setError(res.error); return; }
      setEditing(null);
      router.refresh();
    });
  });

  const handleDelete = async () => {
    if (!deletingItem) return;
    const res = await deleteTournamentAdminAction(deletingItem.id);
    if (!res.success) throw new Error(res.error);
    router.refresh();
  };

  const columns: Column<TournamentAdmin>[] = [
    {
      key: 'name',
      header: 'Torneio',
      sortable: true,
      render: (row) => (
        <div>
          <p className="font-medium text-white">{row.name}</p>
          <p className="text-xs text-white/30 mt-0.5">{(row.game as { name: string } | undefined)?.name ?? row.game_id}</p>
        </div>
      ),
    },
    { key: 'status', header: 'Status', sortable: true, render: (row) => <StatusBadge status={row.status} /> },
    {
      key: 'type',
      header: 'Tipo',
      render: (row) => (
        <div className="flex gap-1.5">
          <StatusBadge status={row.format} />
          <StatusBadge status={row.type} />
        </div>
      ),
    },
    { key: 'entry_fee', header: 'Taxa', sortable: true, render: (row) => <span className="text-white/60">{row.entry_fee > 0 ? `R$ ${row.entry_fee.toFixed(2)}` : 'Grátis'}</span> },
    { key: 'start_at', header: 'Início', sortable: true, render: (row) => <span className="text-white/40 text-xs">{row.start_at ? new Date(row.start_at).toLocaleDateString('pt-BR') : '—'}</span> },
    { key: 'region', header: 'Região', render: (row) => <span className="text-white/50 text-xs">{row.region ?? '—'}</span> },
  ];

  const filterConfigs = [
    { paramName: 'status', label: 'Status', options: STATUS_OPTIONS },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Torneios</h1>
          <p className="mt-1 text-sm text-white/40">{result.total} torneios no sistema</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <SearchBar placeholder="Buscar torneio..." />
        <FilterBar filters={filterConfigs} />
      </div>
      <DataTable
        columns={columns}
        data={result.data}
        emptyMessage="Nenhum torneio encontrado."
        actions={(row) => (
          <>
            <button onClick={() => openEdit(row)} className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] text-white/40 hover:border-indigo-500/40 hover:bg-indigo-500/10 hover:text-indigo-400 transition">
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button onClick={() => setDeletingItem(row)} className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] text-white/40 hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-400 transition">
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </>
        )}
      />
      <Pagination total={result.total} pageSize={result.pageSize} currentPage={currentPage} />

      <AdminFormModal open={!!editing} onClose={() => setEditing(null)} title="Editar Torneio" subtitle={editing?.name} size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">{error}</div>}
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block mb-1.5 text-xs font-medium text-white/50">Nome *</label>
              <input {...form.register('name', { required: true })} className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-indigo-500/50" />
            </div>
            <div>
              <label className="block mb-1.5 text-xs font-medium text-white/50">Status</label>
              <select {...form.register('status')} className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-indigo-500/50">
                {STATUS_OPTIONS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block mb-1.5 text-xs font-medium text-white/50">Região</label>
              <input {...form.register('region')} className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-indigo-500/50" placeholder="BR, NA, EU..." />
            </div>
            <div>
              <label className="block mb-1.5 text-xs font-medium text-white/50">Taxa de Entrada (R$)</label>
              <input {...form.register('entry_fee')} type="number" step="0.01" min="0" className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-indigo-500/50" />
            </div>
            <div>
              <label className="block mb-1.5 text-xs font-medium text-white/50">Máx. Participantes</label>
              <input {...form.register('max_participants')} type="number" min="2" className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-indigo-500/50" placeholder="Sem limite" />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setEditing(null)} className="flex-1 rounded-xl border border-white/[0.08] py-2.5 text-sm font-medium text-white/60 hover:bg-white/[0.04] transition">Cancelar</button>
            <button type="submit" disabled={isPending} className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 transition disabled:opacity-50">
              {isPending && <Loader2 className="h-4 w-4 animate-spin" />}Salvar
            </button>
          </div>
        </form>
      </AdminFormModal>

      <DeleteDialog open={!!deletingItem} onClose={() => setDeletingItem(null)} onConfirm={handleDelete} title="Deletar Torneio" description={`Tem certeza que deseja deletar "${deletingItem?.name}"? Todos os dados de participantes e partidas serão removidos.`} requireType={deletingItem?.name} confirmLabel="Deletar Torneio" />
    </div>
  );
}
