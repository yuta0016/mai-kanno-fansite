import { Event, Schedule, client, MicroCMSListResponse } from '@/lib/microcms';
import Breadcrumb from '@/components/Breadcrumb';
import EventsPageClient from './client';

export const revalidate = 60;

async function getEventsAndSchedules(): Promise<{events: Event[], schedules: Schedule[]}> {
  try {
    const fetchAll = async <T,>(endpoint: string): Promise<T[]> => {
      const allItems: T[] = [];
      let offset = 0;
      const limit = 100;
      
      while (true) {
        const data = await client.get<MicroCMSListResponse<T>>({
          endpoint,
          queries: { limit, offset },
        });
        
        if (data.contents.length === 0) break;
        allItems.push(...data.contents);
        
        if (data.contents.length < limit) break;
        offset += limit;
      }
      
      return allItems;
    };
    
    const [events, schedules] = await Promise.all([
      fetchAll<Event>('events'),
      fetchAll<Schedule>('schedules'),
    ]);
    
    return { events, schedules };
  } catch (error) {
    console.error('Error fetching events/schedules:', error);
    return { events: [], schedules: [] };
  }
}

export default async function EventsPage() {
  const { events, schedules } = await getEventsAndSchedules();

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

        <EventsPageClient initialEvents={events} initialSchedules={schedules} />
      </div>
    </div>
  );
}
