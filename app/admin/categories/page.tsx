import { listCategoriesAction } from '@/actions/admin/categoryActions';
import { CategoriesClient } from './CategoriesClient';

interface PageProps {
  searchParams: Promise<{ q?: string; page?: string; sortBy?: string; sortDir?: string }>;
}

export const metadata = { title: 'Categorias — Admin RiftHub' };

export default async function CategoriesPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const page = parseInt(params.page ?? '1', 10);
  const search = params.q ?? '';
  const sortBy = params.sortBy ?? 'created_at';
  const sortDir = (params.sortDir ?? 'desc') as 'asc' | 'desc';

  const result = await listCategoriesAction(page, search, sortBy, sortDir);
  return <CategoriesClient result={result} currentPage={page} />;
}
