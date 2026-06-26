'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { Plus, Pencil, Trash2, Loader2 } from 'lucide-react';
import { DataTable, Column } from '../_components/DataTable';
import { DeleteDialog } from '../_components/DeleteDialog';
import { AdminFormModal } from '../_components/AdminFormModal';
import { SearchBar } from '../_components/SearchBar';
import { FilterBar } from '../_components/FilterBar';
import { Pagination } from '../_components/Pagination';
import { createGameAction, updateGameAction, deleteGameAction } from '@/actions/admin/gameActions';
import type { GameAdmin, PaginatedResult } from '@/types/admin';

interface GamesClientProps {
  result: PaginatedResult<GameAdmin>;
  genres: string[];
  currentPage: number;
}

type GameForm = { name: string; slug: string; genre: string; banner_url: string };

export function GamesClient({ result, genres, currentPage }: GamesClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<GameAdmin | null>(null);
  const [deletingItem, setDeletingItem] = useState<GameAdmin | null>(null);
  const [error, setError] = useState('');

  const form = useForm<GameForm>({ defaultValues: { name: '', slug: '', genre: '', banner_url: '' } });

  const openCreate = () => {
    setEditing(null);
    form.reset({ name: '', slug: '', genre: '', banner_url: '' });
    setError('');
    setModalOpen(true);
  };

  const openEdit = (item: GameAdmin) => {
    setEditing(item);
    form.reset({ name: item.name, slug: item.slug, genre: item.genre ?? '', banner_url: item.banner_url ?? '' });
    setError('');
    setModalOpen(true);
  };

  const handleSubmit = form.handleSubmit((data) => {
    startTransition(async () => {
      const result = editing
        ? await updateGameAction(editing.id, data)
        : await createGameAction(data);

      if (!result.success) {
        setError(result.error);
        return;
      }
      setModalOpen(false);
      router.refresh();
    });
  });

  const handleDelete = async () => {
    if (!deletingItem) return;
    const result = await deleteGameAction(deletingItem.id);
    if (!result.success) throw new Error(result.error);
    router.refresh();
  };

  const columns: Column<GameAdmin>[] = [
    {
      key: 'name',
      header: 'Nome',
      sortable: true,
      render: (row) => <span className="font-medium text-white">{row.name}</span>,
    },
    { key: 'slug', header: 'Slug', render: (row) => <code className="text-xs text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded">{row.slug}</code> },
    { key: 'genre', header: 'Gênero', sortable: true, render: (row) => <span className="text-white/60">{row.genre ?? '—'}</span> },
    {
      key: 'created_at',
      header: 'Criado em',
      sortable: true,
      render: (row) => <span className="text-white/40 text-xs">{new Date(row.created_at).toLocaleDateString('pt-BR')}</span>,
    },
  ];

  const filterConfigs = [
    {
      paramName: 'genre',
      label: 'Gênero',
      options: genres.map((g) => ({ label: g, value: g })),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Jogos</h1>
          <p className="mt-1 text-sm text-white/40">{result.total} jogos cadastrados</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 transition"
        >
          <Plus className="h-4 w-4" />
          Novo Jogo
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <SearchBar placeholder="Buscar por nome..." />
        <FilterBar filters={filterConfigs} />
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={result.data}
        emptyMessage="Nenhum jogo encontrado."
        actions={(row) => (
          <>
            <button
              onClick={() => openEdit(row)}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] text-white/40 hover:border-indigo-500/40 hover:bg-indigo-500/10 hover:text-indigo-400 transition"
              title="Editar"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setDeletingItem(row)}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] text-white/40 hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-400 transition"
              title="Deletar"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </>
        )}
      />

      {/* Pagination */}
      <Pagination total={result.total} pageSize={result.pageSize} currentPage={currentPage} />

      {/* Form Modal */}
      <AdminFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar Jogo' : 'Novo Jogo'}
        subtitle={editing ? `Editando: ${editing.name}` : 'Adicionar novo jogo ao catálogo'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
              {error}
            </div>
          )}
          <div>
            <label className="block mb-1.5 text-xs font-medium text-white/50">Nome *</label>
            <input
              {...form.register('name', { required: true })}
              className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5 text-sm text-white placeholder:text-white/20 focus:outline-none focus:ring-1 focus:ring-indigo-500/50"
              placeholder="Ex: Counter-Strike 2"
            />
          </div>
          <div>
            <label className="block mb-1.5 text-xs font-medium text-white/50">Slug *</label>
            <input
              {...form.register('slug', { required: true })}
              className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5 text-sm text-white placeholder:text-white/20 focus:outline-none focus:ring-1 focus:ring-indigo-500/50"
              placeholder="Ex: counter-strike-2"
            />
          </div>
          <div>
            <label className="block mb-1.5 text-xs font-medium text-white/50">Gênero</label>
            <input
              {...form.register('genre')}
              className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5 text-sm text-white placeholder:text-white/20 focus:outline-none focus:ring-1 focus:ring-indigo-500/50"
              placeholder="Ex: FPS, MOBA, RTS"
            />
          </div>
          <div>
            <label className="block mb-1.5 text-xs font-medium text-white/50">URL do Banner</label>
            <input
              {...form.register('banner_url')}
              type="url"
              className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5 text-sm text-white placeholder:text-white/20 focus:outline-none focus:ring-1 focus:ring-indigo-500/50"
              placeholder="https://..."
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="flex-1 rounded-xl border border-white/[0.08] py-2.5 text-sm font-medium text-white/60 hover:bg-white/[0.04] transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 transition disabled:opacity-50"
            >
              {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              {editing ? 'Salvar' : 'Criar Jogo'}
            </button>
          </div>
        </form>
      </AdminFormModal>

      {/* Delete Dialog */}
      <DeleteDialog
        open={!!deletingItem}
        onClose={() => setDeletingItem(null)}
        onConfirm={handleDelete}
        title="Deletar Jogo"
        description={`Tem certeza que deseja deletar "${deletingItem?.name}"? Esta ação não pode ser desfeita e pode afetar torneios vinculados.`}
        requireType={deletingItem?.name}
        confirmLabel="Deletar Jogo"
      />
    </div>
  );
}
