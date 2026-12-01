import { Song, client, MicroCMSListResponse } from '@/lib/microcms';
import Breadcrumb from '@/components/Breadcrumb';
import SongsPageClient from './client';

export const revalidate = 60;

async function getSongs(): Promise<Song[]> {
  try {
    const allSongs: Song[] = [];
    let offset = 0;
    const limit = 100;
    
    while (true) {
      const data = await client.get<MicroCMSListResponse<Song>>({
        endpoint: 'songs',
        queries: {
          limit,
          offset,
        },
      });
      
      if (data.contents.length === 0) break;
      allSongs.push(...data.contents);
      
      if (data.contents.length < limit) break;
      offset += limit;
    }
    
    return allSongs;
  } catch (error) {
    console.error('Error fetching songs:', error);
    return [];
  }
}

export default async function SongsPage() {
  const songs = await getSongs();

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
      <div className="max-w-5xl mx-auto px-4 py-12">
        <Breadcrumb items={[{ label: '参加楽曲データベース', href: '/songs' }]} />

        <header className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
            参加楽曲データベース
          </h1>
          <p className="text-gray-500 text-sm">
            Song Database
            {songs.length > 0 && (
              <span className="ml-2 text-pink-500 font-medium">{songs.length}曲収録</span>
            )}
          </p>
        </header>

        <SongsPageClient initialSongs={songs} />
      </div>
    </div>
  );
}
