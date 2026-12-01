import { Event, client, MicroCMSListResponse } from '@/lib/microcms';
import Link from 'next/link';
import Breadcrumb from '@/components/Breadcrumb';
import EventsPageClient from './client';

export const revalidate = 60;

async function getEvents(): Promise<Event[]> {
  try {
    const allEvents: Event[] = [];
    let offset = 0;
    const limit = 100;
    
    while (true) {
      const data = await client.get<MicroCMSListResponse<Event>>({
        endpoint: 'events',
        queries: {
          limit,
          offset,
        },
      });
      
      if (data.contents.length === 0) break;
      allEvents.push(...data.contents);
      
      if (data.contents.length < limit) break;
      offset += limit;
    }
    
    return allEvents;
  } catch (error) {
    console.error('Error fetching events:', error);
    return [];
  }
}

export default async function EventsPage() {
  const events = await getEvents();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-12">
        <Breadcrumb items={[{ label: 'イベント・スケジュール' }]} />
        
        <header className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            菅野真衣 イベント・スケジュール
          </h1>
          <p className="text-gray-600">
            出演イベント、ラジオ、生配信などのスケジュール情報
          </p>
        </header>

        <EventsPageClient initialEvents={events} initialSchedules={[]} />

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
