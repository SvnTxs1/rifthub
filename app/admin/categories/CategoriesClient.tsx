'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { Plus, Pencil, Trash2, Loader2 } from 'lucide-react';
import { DataTable, Column } from '../_components/DataTable';
import { DeleteDialog } from '../_components/DeleteDialog';
import { AdminFormModal } from '../_components/AdminFormModal';
import { SearchBar } from '../_components/SearchBar';
import { Pagination } from '../_components/Pagination';
import { createCategoryAction, updateCategoryAction, deleteCategoryAction } from '@/actions/admin/categoryActions';
import type { CategoryAdmin, PaginatedResult } from '@/types/admin';

interface CategoriesClientProps {
  result: PaginatedResult<CategoryAdmin>;
  currentPage: number;
}

type CatForm = { name: string; slug: string; description: string; color: string };

const PRESET_COLORS = ['#6366F1', '#8B5CF6', '#EC4899', '#F59E0B', '#10B981', '#3B82F6', '#EF4444', '#06B6D4'];

export function CategoriesClient({ result, currentPage }: CategoriesClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CategoryAdmin | null>(null);
  const [deletingItem, setDeletingItem] = useState<CategoryAdmin | null>(null);
  const [error, setError] = useState('');

  const form = useForm<CatForm>({ defaultValues: { name: '', slug: '', description: '', color: '#6366F1' } });

  const openCreate = () => {
    setEditing(null);
    form.reset({ name: '', slug: '', description: '', color: '#6366F1' });
    setError('');
    setModalOpen(true);
  };

  const openEdit = (item: CategoryAdmin) => {
    setEditing(item);
    form.reset({ name: item.name, slug: item.slug, description: item.description ?? '', color: item.color });
    setError('');
    setModalOpen(true);
  };

  const handleSubmit = form.handleSubmit((data) => {
    startTransition(async () => {
      const res = editing
        ? await updateCategoryAction(editing.id, data)
        : await createCategoryAction(data);
      if (!res.success) { setError(res.error); return; }
      setModalOpen(false);
      router.refresh();
    });
  });

  const handleDelete = async () => {
    if (!deletingItem) return;
    const res = await deleteCategoryAction(deletingItem.id);
    if (!res.success) throw new Error(res.error);
    router.refresh();
  };

  const columns: Column<CategoryAdmin>[] = [
    {
      key: 'name',
      header: 'Nome',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <div className="h-3 w-3 rounded-full flex-shrink-0" style={{ backgroundColor: row.color }} />
          <span className="font-medium text-white">{row.name}</span>
        </div>
      ),
    },
    { key: 'slug', header: 'Slug', render: (row) => <code className="text-xs text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded">{row.slug}</code> },
    { key: 'description', header: 'Descrição', render: (row) => <span className="text-white/50 text-xs">{row.description ?? '—'}</span> },
    { key: 'created_at', header: 'Criado em', sortable: true, render: (row) => <span className="text-white/40 text-xs">{new Date(row.created_at).toLocaleDateString('pt-BR')}</span> },
  ];

  const currentColor = form.watch('color');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Categorias</h1>
          <p className="mt-1 text-sm text-white/40">{result.total} categorias cadastradas</p>
        </div>
        <button onClick={openCreate} className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 transition">
          <Plus className="h-4 w-4" /> Nova Categoria
        </button>
      </div>
      <SearchBar placeholder="Buscar por nome..." />
      <DataTable
        columns={columns}
        data={result.data}
        emptyMessage="Nenhuma categoria encontrada."
        actions={(row) => (
          <>
            <button onClick={() => openEdit(row)} className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] text-white/40 hover:border-indigo-500/40 hover:bg-indigo-500/10 hover:text-indigo-400 transition" title="Editar">
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button onClick={() => setDeletingItem(row)} className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] text-white/40 hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-400 transition" title="Deletar">
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </>
        )}
      />
      <Pagination total={result.total} pageSize={result.pageSize} currentPage={currentPage} />

      <AdminFormModal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Editar Categoria' : 'Nova Categoria'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">{error}</div>}
          <div>
            <label className="block mb-1.5 text-xs font-medium text-white/50">Nome *</label>
            <input {...form.register('name', { required: true })} className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5 text-sm text-white placeholder:text-white/20 focus:outline-none focus:ring-1 focus:ring-indigo-500/50" placeholder="Ex: FPS" />
          </div>
          <div>
            <label className="block mb-1.5 text-xs font-medium text-white/50">Slug *</label>
            <input {...form.register('slug', { required: true })} className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5 text-sm text-white placeholder:text-white/20 focus:outline-none focus:ring-1 focus:ring-indigo-500/50" placeholder="Ex: fps" />
          </div>
          <div>
            <label className="block mb-1.5 text-xs font-medium text-white/50">Descrição</label>
            <textarea {...form.register('description')} rows={2} className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5 text-sm text-white placeholder:text-white/20 focus:outline-none focus:ring-1 focus:ring-indigo-500/50 resize-none" placeholder="Breve descrição..." />
          </div>
          <div>
            <label className="block mb-2 text-xs font-medium text-white/50">Cor</label>
            <div className="flex flex-wrap gap-2">
              {PRESET_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => form.setValue('color', color)}
                  className={`h-7 w-7 rounded-lg transition ${currentColor === color ? 'ring-2 ring-white ring-offset-1 ring-offset-[#111]' : 'opacity-70 hover:opacity-100'}`}
                  style={{ backgroundColor: color }}
                />
              ))}
              <input {...form.register('color')} type="color" className="h-7 w-7 rounded-lg cursor-pointer border-0 bg-transparent" />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="flex-1 rounded-xl border border-white/[0.08] py-2.5 text-sm font-medium text-white/60 hover:bg-white/[0.04] transition">Cancelar</button>
            <button type="submit" disabled={isPending} className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 transition disabled:opacity-50">
              {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              {editing ? 'Salvar' : 'Criar'}
            </button>
          </div>
        </form>
      </AdminFormModal>

      <DeleteDialog open={!!deletingItem} onClose={() => setDeletingItem(null)} onConfirm={handleDelete} title="Deletar Categoria" description={`Tem certeza que deseja deletar "${deletingItem?.name}"?`} requireType={deletingItem?.name} confirmLabel="Deletar Categoria" />
    </div>
  );
}
