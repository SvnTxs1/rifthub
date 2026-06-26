import { listTournamentsAdminAction } from '@/actions/admin/tournamentActions';
import { TournamentsClient } from './TournamentsClient';

interface PageProps {
  searchParams: Promise<{ q?: string; status?: string; page?: string; sortBy?: string; sortDir?: string }>;
}

export const metadata = { title: 'Torneios — Admin RiftHub' };

export default async function TournamentsAdminPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const page = parseInt(params.page ?? '1', 10);
  const result = await listTournamentsAdminAction(
    page,
    params.q ?? '',
    params.status ?? '',
    '',
    params.sortBy ?? 'created_at',
    (params.sortDir ?? 'desc') as 'asc' | 'desc'
  );
  return <TournamentsClient result={result} currentPage={page} />;
}
