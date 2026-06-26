'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { Pencil, Trash2, Loader2 } from 'lucide-react';
import { DataTable, Column } from '../_components/DataTable';
import { DeleteDialog } from '../_components/DeleteDialog';
import { AdminFormModal } from '../_components/AdminFormModal';
import { SearchBar } from '../_components/SearchBar';
import { Pagination } from '../_components/Pagination';
import { updateTeamAdminAction, deleteTeamAdminAction } from '@/actions/admin/teamActions';
import type { TeamAdmin, PaginatedResult } from '@/types/admin';

interface TeamsClientProps {
  result: PaginatedResult<TeamAdmin>;
  currentPage: number;
}

type TeamForm = { name: string; tag: string; logo_url: string };

export function TeamsClient({ result, currentPage }: TeamsClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [editing, setEditing] = useState<TeamAdmin | null>(null);
  const [deletingItem, setDeletingItem] = useState<TeamAdmin | null>(null);
  const [error, setError] = useState('');

  const form = useForm<TeamForm>({ defaultValues: { name: '', tag: '', logo_url: '' } });

  const openEdit = (item: TeamAdmin) => {
    setEditing(item);
    form.reset({ name: item.name, tag: item.tag ?? '', logo_url: item.logo_url ?? '' });
    setError('');
  };

  const handleSubmit = form.handleSubmit((data) => {
    if (!editing) return;
    startTransition(async () => {
      const res = await updateTeamAdminAction(editing.id, data);
      if (!res.success) { setError(res.error); return; }
      setEditing(null);
      router.refresh();
    });
  });

  const handleDelete = async () => {
    if (!deletingItem) return;
    const res = await deleteTeamAdminAction(deletingItem.id);
    if (!res.success) throw new Error(res.error);
    router.refresh();
  };

  const columns: Column<TeamAdmin>[] = [
    {
      key: 'name',
      header: 'Time',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2.5">
          {row.logo_url ? (
            <img src={row.logo_url} alt={row.name} className="h-7 w-7 rounded-lg object-cover" />
          ) : (
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/[0.06] text-xs font-bold text-white/40">
              {row.name.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <p className="font-medium text-white">{row.name}</p>
            {row.tag && <p className="text-xs text-white/30">[{row.tag}]</p>}
          </div>
        </div>
      ),
    },
    { key: 'slug', header: 'Slug', render: (row) => <code className="text-xs text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded">{row.slug}</code> },
    { key: 'owner', header: 'Capitão', render: (row) => <span className="text-white/60 text-xs">{(row.owner as { username: string } | undefined)?.username ?? '—'}</span> },
    { key: 'created_at', header: 'Criado em', sortable: true, render: (row) => <span className="text-white/40 text-xs">{new Date(row.created_at).toLocaleDateString('pt-BR')}</span> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Times</h1>
          <p className="mt-1 text-sm text-white/40">{result.total} times cadastrados</p>
        </div>
      </div>
      <SearchBar placeholder="Buscar time..." />
      <DataTable columns={columns} data={result.data} emptyMessage="Nenhum time encontrado."
        actions={(row) => (
          <>
            <button onClick={() => openEdit(row)} className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] text-white/40 hover:border-indigo-500/40 hover:bg-indigo-500/10 hover:text-indigo-400 transition"><Pencil className="h-3.5 w-3.5" /></button>
            <button onClick={() => setDeletingItem(row)} className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] text-white/40 hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-400 transition"><Trash2 className="h-3.5 w-3.5" /></button>
          </>
        )}
      />
      <Pagination total={result.total} pageSize={result.pageSize} currentPage={currentPage} />

      <AdminFormModal open={!!editing} onClose={() => setEditing(null)} title="Editar Time" subtitle={editing?.name}>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">{error}</div>}
          <div>
            <label className="block mb-1.5 text-xs font-medium text-white/50">Nome *</label>
            <input {...form.register('name', { required: true })} className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-indigo-500/50" />
          </div>
          <div>
            <label className="block mb-1.5 text-xs font-medium text-white/50">Tag</label>
            <input {...form.register('tag')} maxLength={5} className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-indigo-500/50" placeholder="Ex: RFT" />
          </div>
          <div>
            <label className="block mb-1.5 text-xs font-medium text-white/50">URL do Logo</label>
            <input {...form.register('logo_url')} type="url" className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-indigo-500/50" placeholder="https://..." />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setEditing(null)} className="flex-1 rounded-xl border border-white/[0.08] py-2.5 text-sm font-medium text-white/60 hover:bg-white/[0.04] transition">Cancelar</button>
            <button type="submit" disabled={isPending} className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 transition disabled:opacity-50">
              {isPending && <Loader2 className="h-4 w-4 animate-spin" />}Salvar
            </button>
          </div>
        </form>
      </AdminFormModal>

      <DeleteDialog open={!!deletingItem} onClose={() => setDeletingItem(null)} onConfirm={handleDelete} title="Deletar Time" description={`Tem certeza que deseja deletar "${deletingItem?.name}"? Todos os membros serão removidos.`} requireType={deletingItem?.name} confirmLabel="Deletar Time" />
    </div>
  );
}
