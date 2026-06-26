import { listGamesAction, getGameGenresAction } from '@/actions/admin/gameActions';
import { GamesClient } from './GamesClient';

interface PageProps {
  searchParams: Promise<{ q?: string; genre?: string; page?: string; sortBy?: string; sortDir?: string }>;
}

export const metadata = { title: 'Jogos — Admin RiftHub' };

export default async function GamesPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const page = parseInt(params.page ?? '1', 10);
  const search = params.q ?? '';
  const genre = params.genre ?? '';
  const sortBy = params.sortBy ?? 'created_at';
  const sortDir = (params.sortDir ?? 'desc') as 'asc' | 'desc';

  const [result, genres] = await Promise.all([
    listGamesAction(page, search, genre, sortBy, sortDir),
    getGameGenresAction(),
  ]);

  return <GamesClient result={result} genres={genres} currentPage={page} />;
}
