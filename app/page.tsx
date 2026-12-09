import { client, Work, Event, Song, MyMailArchive, MicroCMSListResponse } from '@/lib/microcms';
import Link from 'next/link';
import { getOnThisDayItems, formatOnThisDayDate } from '@/lib/on-this-day';

export const revalidate = 60;

// ▼ ここに代表作品として表示したいコンテンツIDを記入してください
const FEATURED_WORK_IDS: string[] = [
  '4t6xlmveb1x',
  'uryt7m-9jnq0',
  '9fwepl0mbp87'
];

async function getFeaturedWorks(ids: string[]): Promise<Work[]> {
  if (ids.length === 0) return [];
  try {
    const data = await client.get<MicroCMSListResponse<Work>>({
      endpoint: 'works',
      queries: {
        ids: ids.join(','),
        limit: ids.length,
      },
    });
    // 指定した順番通りに並び替え
    const worksMap = new Map(data.contents.map(w => [w.id, w]));
    return ids.map(id => worksMap.get(id)).filter((w): w is Work => w !== undefined);
  } catch (error) {
    console.error('Error fetching featured works:', error);
    return [];
  }
}

async function getLatestWorks(): Promise<Work[]> {
  try {
    const data = await client.get<MicroCMSListResponse<Work>>({
      endpoint: 'works',
      queries: {
        orders: '-releaseYear,-displayOrder',
        limit: 5,
      },
    });
    return data.contents;
  } catch (error) {
    console.error('Error fetching latest works:', error);
    return [];
  }
}

async function getUpcomingItems(): Promise<Event[]> {
  try {
    // 日本時間（JST）で現在日時を取得
    const now = new Date();
    const jstNow = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Tokyo' }));
    // 今日の日付の0時0分0秒を取得（当日終了まで表示するため）
    const today = new Date(jstNow.getFullYear(), jstNow.getMonth(), jstNow.getDate());
    
    // 全イベントを取得して、コード側でフィルタリング
    const eventsData = await client.get<MicroCMSListResponse<Event>>({
      endpoint: 'events',
      queries: {
        orders: '-eventDate', // 新しい順
        limit: 100, // 最新100件を取得
      },
    });
    
    const events = eventsData.contents || [];
    
    // 今日以降のイベントをフィルタ
    const upcomingEvents = events.filter(event => {
      const eventDate = new Date(event.eventDate);
      const jstEventDate = new Date(eventDate.toLocaleString('en-US', { timeZone: 'Asia/Tokyo' }));
      const eventDay = new Date(jstEventDate.getFullYear(), jstEventDate.getMonth(), jstEventDate.getDate());
      return eventDay >= today;
    }).sort((a: Event, b: Event) => {
      const dateA = new Date(a.eventDate);
      const dateB = new Date(b.eventDate);
      if (dateA.getTime() !== dateB.getTime()) {
        return dateA.getTime() - dateB.getTime();
      }
      const timeA = a.startTime || '99:99';
      const timeB = b.startTime || '99:99';
      return timeA.localeCompare(timeB);
    }).slice(0, 3);
    
    return upcomingEvents;
  } catch (error) {
    console.error('Error fetching upcoming items:', error);
    return [];
  }
}

/**
 * 「○年前の今日」用：全イベントを取得（ページング対応）
 */
async function getAllEventsForOnThisDay(): Promise<Event[]> {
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

    // 重複を除去
    const eventMap = new Map<string, Event>();
    allEvents.forEach((event: Event) => {
      const existing = eventMap.get(event.id);
      if (!existing || new Date(event.updatedAt) > new Date(existing.updatedAt)) {
        eventMap.set(event.id, event);
      }
    });

    return Array.from(eventMap.values());
  } catch (error) {
    console.error('Error fetching all events for on-this-day:', error);
    return [];
  }
}

/**
 * 「○年前の今日」用：全楽曲を取得（ページング対応）
 */
async function getAllSongsForOnThisDay(): Promise<Song[]> {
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

    // 重複を除去
    const songMap = new Map<string, Song>();
    allSongs.forEach((song: Song) => {
      const existing = songMap.get(song.id);
      if (!existing || new Date(song.updatedAt) > new Date(existing.updatedAt)) {
        songMap.set(song.id, song);
      }
    });

    return Array.from(songMap.values());
  } catch (error) {
    console.error('Error fetching all songs for on-this-day:', error);
    return [];
  }
}

/**
 * 「○年前の今日」用：全マイマイルド放送を取得（ページング対応）
 */
async function getAllMaimildForOnThisDay(): Promise<MyMailArchive[]> {
  try {
    const allMaimild: MyMailArchive[] = [];
    let offset = 0;
    const limit = 100;

    while (true) {
      const data = await client.get<MicroCMSListResponse<MyMailArchive>>({
        endpoint: 'maimild_archive',
        queries: {
          limit,
          offset,
        },
      });

      if (data.contents.length === 0) break;
      allMaimild.push(...data.contents);

      if (data.contents.length < limit) break;
      offset += limit;
    }

    // 重複を除去
    const maimildMap = new Map<string, MyMailArchive>();
    allMaimild.forEach((item: MyMailArchive) => {
      const existing = maimildMap.get(item.id);
      if (!existing || new Date(item.updatedAt) > new Date(existing.updatedAt)) {
        maimildMap.set(item.id, item);
      }
    });

    return Array.from(maimildMap.values());
  } catch (error) {
    console.error('Error fetching all maimild for on-this-day:', error);
    return [];
  }
}

export default async function HomePage() {
  // JST での今日を計算
  const now = new Date();
  const jstNow = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Tokyo' }));
  const today = new Date(jstNow.getFullYear(), jstNow.getMonth(), jstNow.getDate());

  const [latestWorks, upcomingEvents, featuredWorks, allEventsForOnThisDay, allSongsForOnThisDay, allMaimildForOnThisDay] = await Promise.all([
    getLatestWorks(),
    getUpcomingItems(),
    getFeaturedWorks(FEATURED_WORK_IDS),
    getAllEventsForOnThisDay(),
    getAllSongsForOnThisDay(),
    getAllMaimildForOnThisDay(),
  ]);

  // 「○年前の今日」のアイテムを取得
  const allOnThisDayItems = getOnThisDayItems(today, allEventsForOnThisDay, allSongsForOnThisDay, allMaimildForOnThisDay);
  const onThisDayItems = allOnThisDayItems.slice(0, 3); // 最大3件まで

  // 日付をフォーマット
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ja-JP', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'short',
      timeZone: 'Asia/Tokyo',
    });
  };

  // 構造化データ（JSON-LD）
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: '菅野真衣非公式ファンサイト',
    alternateName: ['菅野真衣ファンサイト', '菅野真衣'],
    url: 'https://mai-kanno-fansite.net',
    description: '声優・俳優 菅野真衣さんの非公式ファンサイト。出演作品、イベント情報、プロフィールなどを掲載しています。',
    inLanguage: 'ja-JP',
    about: {
      '@type': 'Person',
      name: '菅野真衣',
      alternateName: ['かんの まい', 'Mai Kanno'],
      jobTitle: ['声優', '俳優'],
      sameAs: [
        'https://twitter.com/may_0324',
        'https://www.instagram.com/mai_kanno_/',
      ],
    },
    publisher: {
      '@type': 'Organization',
      name: '菅野真衣非公式ファンサイト',
      url: 'https://mai-kanno-fansite.net',
    },
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'ホーム',
        item: 'https://mai-kanno-fansite.net',
      },
    ],
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
      {/* 構造化データの埋め込み */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      
      <div className="max-w-5xl mx-auto px-4 py-12">
        {/* ヘッダー */}
        <header className="text-center mb-16 py-12">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 mb-4 leading-tight">
            菅野真衣 ファンサイト
          </h1>
          <p className="text-lg sm:text-xl text-gray-600 mb-2">
            Mai Kanno Fan Site
          </p>
          <p className="text-sm text-gray-500">
            非公式ファンサイトです<br/>
            菅野真衣さん及び所属事務所とは一切関係ありません
          </p>
        </header>

        {/* メインコンテンツ */}
        <div className="space-y-12">
          {/* ○年前の今日 */}
          {onThisDayItems.length > 0 && (
            <section className="bg-white rounded-lg shadow-md p-8 border-l-4 border-pink-400">
              <h2 className="text-3xl font-bold text-gray-800 mb-2">
                今日の菅野真衣
              </h2>
              <p className="text-gray-600 text-sm mb-6">
                過去の同じ月日に起きた出来事。リリース・イベントなどを新しい年から順に。
              </p>
              
              <div className="space-y-4">
                {onThisDayItems.map((item) => (
                  <Link
                    key={item.id}
                    href={item.href}
                    className="block bg-gray-50 hover:bg-pink-50 rounded-lg p-6 transition-colors border border-pink-100"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex gap-2 items-center mb-2 flex-wrap">
                          <span className="inline-block bg-pink-100 text-pink-700 text-xs font-semibold px-3 py-1 rounded-full">
                            {item.yearsAgo}年前の今日
                          </span>
                          <span className="inline-block bg-gray-200 text-gray-700 text-xs font-medium px-3 py-1 rounded-full">
                            {item.kind}
                          </span>
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 mb-1">
                          {item.title}
                        </h3>
                        <p className="text-sm text-gray-600 mb-2">
                          📅 {formatOnThisDayDate(item.date)}
                        </p>
                        {item.sub && (
                          <p className="text-sm text-gray-500">
                            {item.sub}
                          </p>
                        )}
                      </div>
                      <div className="text-pink-600 font-medium text-sm flex-shrink-0">
                        詳細を見る →
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              {/* ほか○件の記念日があります表示 */}
              {allOnThisDayItems.length > 3 && (
                <p className="text-xs text-gray-500 mt-4">
                  ほか{allOnThisDayItems.length - 3}件の記念日があります
                </p>
              )}
            </section>
          )}

          {/* プロフィール概要 */}
          <section className="bg-white rounded-lg shadow-md p-8">
            <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center border-b-4 border-pink-400 pb-3">
              Profile
            </h2>
            <div className="text-center space-y-4">
              <div className="text-lg">
                <p className="font-bold text-2xl text-gray-900 mb-2">
                  菅野 真衣
                </p>
                <p className="text-gray-600">かんの まい / Mai Kanno</p>
              </div>
              <div className="text-gray-700 leading-relaxed max-w-2xl mx-auto">
                <p>声優として活動中</p>
              </div>
              <div className="pt-4">
                <Link
                  href="/profile"
                  className="inline-block bg-pink-500 hover:bg-pink-600 text-white font-semibold px-8 py-3 rounded-full transition-colors shadow-md"
                >
                  プロフィール詳細 →
                </Link>
              </div>
            </div>
          </section>

          {/* 直近のイベント・スケジュール */}
          {upcomingEvents.length > 0 && (
            <section className="bg-gradient-to-r from-pink-500 to-purple-500 rounded-lg shadow-lg p-8 text-white">
              <div className="flex items-center gap-2 mb-6">
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                <h2 className="text-2xl font-bold">
                  直近のイベント・スケジュール
                </h2>
              </div>
              
              <div className="space-y-4">
                {upcomingEvents.map((event) => (
                  <div key={event.id} className="bg-white/10 backdrop-blur-sm rounded-lg p-6">
                    <div className="mb-3">
                      <span className="inline-block bg-white/20 px-3 py-1 rounded-full text-sm font-medium mb-2">
                        {event.eventType}
                      </span>
                      <h3 className="text-xl font-bold mb-2">
                        {event.eventName}
                      </h3>
                    </div>
                    <div className="space-y-2 text-white/90 text-sm">
                      <div>📅 {formatDate(event.eventDate)}</div>
                      {(event.openTime || event.startTime) && (
                        <div>
                          🕒 {event.openTime && `開場 ${event.openTime}`}
                          {event.openTime && event.startTime && ' / '}
                          {event.startTime && `開演 ${event.startTime}`}
                        </div>
                      )}
                      {event.venueName && <div>📍 {event.venueName}</div>}
                      {event.platform && <div>🎙️ {event.platform}</div>}
                      {event.performers && <div>👥 {event.performers}</div>}
                    </div>
                    <div className="mt-4 flex gap-3">
                      <Link
                        href={`/events#${event.id}`}
                        className="inline-block bg-white text-pink-600 hover:bg-pink-50 font-semibold px-6 py-2 rounded-full transition-colors text-sm"
                      >
                        詳細を見る →
                      </Link>
                      {event.broadcastPageUrl && (
                        <Link
                          href={event.broadcastPageUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-block bg-white text-blue-600 hover:bg-blue-50 font-semibold px-6 py-2 rounded-full transition-colors text-sm"
                        >
                          配信
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 text-center">
                <Link
                  href="/events"
                  className="inline-block bg-white text-pink-600 hover:bg-pink-50 font-semibold px-8 py-3 rounded-full transition-colors"
                >
                  すべてのイベント・スケジュールを見る →
                </Link>
              </div>
            </section>
          )}

          {/* 代表作品 */}
          {featuredWorks.length > 0 && (
            <section className="bg-white rounded-lg shadow-md p-8">
              <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center border-b-4 border-pink-400 pb-3">
                Featured Works
              </h2>
              <p className="text-center text-gray-500 text-sm mb-6">代表作品</p>
              <div className="grid sm:grid-cols-3 gap-6">
                {featuredWorks.map((work) => (
                  <Link
                    key={work.id}
                    href={`/works#${work.id}`}
                    className="group border border-pink-100 rounded-lg p-5 hover:shadow-md hover:border-pink-300 transition-all text-center"
                  >
                    <div className="flex flex-wrap justify-center gap-1 mb-3">
                      {work.workType.map((type) => (
                        <span
                          key={type}
                          className="text-xs bg-pink-100 text-pink-700 px-2 py-1 rounded"
                        >
                          {type}
                        </span>
                      ))}
                    </div>
                    <h3 className="text-base font-bold text-gray-900 mb-2 group-hover:text-pink-600 transition-colors">
                      {work.title}
                    </h3>
                    <p className="text-sm text-pink-600 font-medium mb-1">{work.roleName}</p>
                    <p className="text-xs text-gray-400">{work.releaseYear}年</p>
                  </Link>
                ))}
              </div>
              <div className="text-center mt-6">
                <Link
                  href="/works"
                  className="inline-block bg-white hover:bg-gray-50 text-pink-600 font-semibold px-8 py-3 rounded-full border-2 border-pink-500 transition-colors"
                >
                  出演作品一覧を見る →
                </Link>
              </div>
            </section>
          )}

          {/* 最新出演作品 */}
          <section className="bg-white rounded-lg shadow-md p-8">
            <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center border-b-4 border-pink-400 pb-3">
              Latest Works
            </h2>
            {latestWorks.length > 0 ? (
              <div className="space-y-4">
                {latestWorks.map((work, index) => (
                  <Link
                    key={`${work.id}-${index}`}
                    href={`/works#${work.id}`}
                    className="block border-l-4 border-pink-300 pl-4 py-3 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-baseline gap-2 sm:gap-3">
                      <span className="text-sm font-medium text-gray-500 sm:min-w-[60px]">
                        {work.releaseYear}年
                      </span>
                      <span className="text-xs bg-pink-100 text-pink-700 px-2 py-1 rounded">
                        {work.workType}
                      </span>
                      <h3 className="text-lg font-semibold text-gray-900 sm:flex-1 break-words">
                        {work.title}
                      </h3>
                      <span className="text-sm text-pink-600 font-medium">
                        {work.roleName}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-center text-gray-500">
                作品情報は準備中です
              </p>
            )}
            <div className="text-center mt-6">
              <Link
                href="/works"
                className="inline-block bg-white hover:bg-gray-50 text-pink-600 font-semibold px-8 py-3 rounded-full border-2 border-pink-500 transition-colors"
              >
                出演作品一覧を見る →
              </Link>
            </div>
          </section>

          {/* ナビゲーション */}
          <section className="grid md:grid-cols-3 lg:grid-cols-6 gap-6">
            <Link
              href="/profile"
              className="block bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow text-center"
            >
              <div className="text-4xl mb-3">👤</div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">
                プロフィール
              </h3>
              <p className="text-sm text-gray-600">
                詳細なプロフィール情報
              </p>
            </Link>

            <Link
              href="/works"
              className="block bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow text-center"
            >
              <div className="text-4xl mb-3">🎬</div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">
                出演作品
              </h3>
              <p className="text-sm text-gray-600">
                アニメ・ゲーム・吹き替えなど
              </p>
            </Link>

            <Link
              href="/songs"
              className="block bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow text-center"
            >
              <div className="text-4xl mb-3">🎵</div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">
                参加楽曲
              </h3>
              <p className="text-sm text-gray-600">
                楽曲データベース
              </p>
            </Link>

            <Link
              href="/events"
              className="block bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow text-center"
            >
              <div className="text-4xl mb-3">📅</div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">
                イベント・スケジュール
              </h3>
              <p className="text-sm text-gray-600">
                出演イベント・スケジュール情報
              </p>
            </Link>

            <Link
              href="/maimild-archive"
              className="block bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow text-center"
            >
              <div className="text-4xl mb-3">📻</div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">
                マイマイルド
              </h3>
              <p className="text-sm text-gray-600">
                番組アーカイブ
              </p>
            </Link>

            <Link
              href="/articles"
              className="block bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow text-center"
            >
              <div className="text-4xl mb-3">📰</div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">
                Web記事
              </h3>
              <p className="text-sm text-gray-600">
                インタビュー・特集記事の一覧
              </p>
            </Link>

            <Link
              href="/news"
              className="block bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow text-center"
            >
              <div className="text-4xl mb-3">📢</div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">
                更新履歴
              </h3>
              <p className="text-sm text-gray-600">
                サイトの更新情報
              </p>
            </Link>
          </section>
        </div>

        {/* フッター */}
        <footer className="mt-16 text-center text-gray-500 text-sm border-t border-gray-200 pt-8">
          <p className="mb-2">
            このサイトは菅野真衣さんの非公式ファンサイトです。
          </p>
          <p className="mb-4">
            所属事務所・公式サイトとは一切関係ありません。
          </p>
          <p className="text-xs text-gray-400">
            © 2026 Mai Kanno Fan Site. All rights reserved.
          </p>
        </footer>
      </div>
    </div>
  );
}

