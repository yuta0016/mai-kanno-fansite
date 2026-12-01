import { Work, client, MicroCMSListResponse } from '@/lib/microcms';
import Link from 'next/link';
import Breadcrumb from '@/components/Breadcrumb';
import WorksPageClient from './client';

export const revalidate = 60;

async function getWorks(): Promise<Work[]> {
  try {
    const allWorks: Work[] = [];
    let offset = 0;
    const limit = 100;
    
    while (true) {
      const data = await client.get<MicroCMSListResponse<Work>>({
        endpoint: 'works',
        queries: {
          limit,
          offset,
        },
      });
      
      if (data.contents.length === 0) break;
      allWorks.push(...data.contents);
      
      if (data.contents.length < limit) break;
      offset += limit;
    }
    
    // 重複を除去（IDでユニーク化、最新のものを残す）
    const workMap = new Map<string, Work>();
    allWorks.forEach((work: Work) => {
      const existing = workMap.get(work.id);
      if (!existing || new Date(work.updatedAt) > new Date(existing.updatedAt)) {
        workMap.set(work.id, work);
      }
    });
    
    return Array.from(workMap.values());
  } catch (error) {
    console.error('Error fetching works:', error);
    return [];
  }
}

export default async function WorksPage() {
  const works = await getWorks();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* パンくずリスト */}
        <Breadcrumb items={[{ label: '出演作品' }]} />
        
        {/* ヘッダー */}
        <header className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            菅野真衣 出演作品一覧
          </h1>
          <p className="text-gray-600">
            菅野真衣さんの出演作品をご紹介します
          </p>
        </header>

        <WorksPageClient initialWorks={works} />

        {/* フッター */}
        <footer className="mt-12 text-center">
          <Link
            href="/"
            className="text-blue-600 hover:text-blue-800 hover:underline"
          >
            ← トップページに戻る
          </Link>
        </footer>
      </div>
    </div>
  );
}
