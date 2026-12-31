import { Event, Song, MyMailArchive } from '@/lib/microcms';

// 「○年前の今日」に表示するアイテムの型
export interface OnThisDayItem {
  kind: 'イベント' | '発売' | '楽曲' | 'マイマイルド';
  title: string;
  date: string;
  yearsAgo: number;
  href: string;
  sub?: string;
  id: string;
}

/**
 * 日付文字列（ISO8601 形式、例: 2024-12-09T15:00:00.000Z）から Asia/Tokyo のタイムゾーン適用で年月日を抽出
 * microCMS は日付を UTC 時刻として返すため（例：JST 2024-12-10 は 2024-12-09T15:00:00Z）、
 * Intl を使ってタイムゾーンを明示的に指定して解釈する必要がある。
 * @param dateString microCMS 由来の日付文字列（ISO8601）
 * @returns { year, month: 1-12, day }
 */
function parseDateParts(dateString: string): { year: number; month: number; day: number } {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Tokyo',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(new Date(dateString));
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return { year: get('year'), month: get('month'), day: get('day') };
}

/**
 * 月日が一致し、1年以上前のイベントをフィルタリングして正規化する
 */
export function filterOnThisDayEvents(
  events: Event[],
  today: Date
): OnThisDayItem[] {
  const items: OnThisDayItem[] = [];
  const currentYear = today.getFullYear();
  const todayMonth = today.getMonth() + 1; // 1-12
  const todayDay = today.getDate();

  events.forEach((event) => {
    const { year: eventYear, month: eventMonth, day: eventDay } = parseDateParts(event.eventDate);

    // 月日が一致し、1年以上前か確認
    if (
      eventMonth === todayMonth &&
      eventDay === todayDay &&
      eventYear < currentYear
    ) {
      const yearsAgo = currentYear - eventYear;

      // eventType が「発売」かその他かで種別を分ける
      const kind = event.eventType.includes('発売') ? '発売' : 'イベント';

      // sub は venueName または platform
      const sub = event.venueName || event.platform;

      items.push({
        kind,
        title: event.eventName,
        date: event.eventDate,
        yearsAgo,
        href: `/events#${event.id}`,
        sub,
        id: event.id,
      });
    }
  });

  return items;
}

/**
 * 月日が一致し、1年以上前の楽曲をフィルタリングして正規化する
 */
export function filterOnThisDaySongs(
  songs: Song[],
  today: Date
): OnThisDayItem[] {
  const items: OnThisDayItem[] = [];
  const currentYear = today.getFullYear();
  const todayMonth = today.getMonth() + 1; // 1-12
  const todayDay = today.getDate();

  songs.forEach((song) => {
    // releaseDate が無い場合はスキップ
    if (!song.releaseDate) return;

    const { year: releaseYear, month: releaseMonth, day: releaseDay } = parseDateParts(song.releaseDate);

    // 月日が一致し、1年以上前か確認
    if (
      releaseMonth === todayMonth &&
      releaseDay === todayDay &&
      releaseYear < currentYear
    ) {
      const yearsAgo = currentYear - releaseYear;

      items.push({
        kind: '楽曲',
        title: song.title,
        date: song.releaseDate,
        yearsAgo,
        href: '/songs',
        sub: song.album,
        id: song.id,
      });
    }
  });

  return items;
}

/**
 * 月日が一致し、1年以上前のマイマイルド放送をフィルタリングして正規化する
 */
export function filterOnThisDayMaimild(
  maimildArchives: MyMailArchive[],
  today: Date
): OnThisDayItem[] {
  const items: OnThisDayItem[] = [];
  const currentYear = today.getFullYear();
  const todayMonth = today.getMonth() + 1; // 1-12
  const todayDay = today.getDate();

  maimildArchives.forEach((archive) => {
    const { year: broadcastYear, month: broadcastMonth, day: broadcastDay } = parseDateParts(archive.broadcastDate);

    // 月日が一致し、1年以上前か確認
    if (
      broadcastMonth === todayMonth &&
      broadcastDay === todayDay &&
      broadcastYear < currentYear
    ) {
      const yearsAgo = currentYear - broadcastYear;

      // sub は broadcastType をカンマで結合
      const sub = archive.broadcastType.join('・');

      items.push({
        kind: 'マイマイルド',
        title: '菅野真衣のマイペースマイワールド♡',
        date: archive.broadcastDate,
        yearsAgo,
        href: '/maimild-archive',
        sub,
        id: archive.id,
      });
    }
  });

  return items;
}

/**
 * 複数ソースのアイテムをマージし、並び順を「新しい年から順（古い年から順になるよう降順）」に並べ替える
 * 同じ年の場合は events（発売含む） → maimild → songs の優先度
 */
export function mergeAndSortOnThisDayItems(
  events: OnThisDayItem[],
  songs: OnThisDayItem[],
  maimild: OnThisDayItem[]
): OnThisDayItem[] {
  const allItems = [...events, ...maimild, ...songs];

  // 並び順：yearsAgo が小さい（新しい年）から大きい（古い年）へ
  // 同じ yearsAgo の場合は type の優先度で並べ替え
  const typePriority: Record<string, number> = {
    'イベント': 0,
    '発売': 0,
    'マイマイルド': 1,
    '楽曲': 2,
  };

  return allItems.sort((a, b) => {
    if (a.yearsAgo !== b.yearsAgo) {
      // yearsAgo が小さい方が先（新しい年）
      return a.yearsAgo - b.yearsAgo;
    }
    // 同じ yearsAgo の場合は type 優先度で並べ替え
    return (typePriority[a.kind] ?? 999) - (typePriority[b.kind] ?? 999);
  });
}

/**
 * 純粋関数：与えられた「今日」の日付に基づいて、「○年前の今日」のアイテムを判定・正規化して返す
 * @param today - 判定対象の日付（JST）
 * @param allEvents - すべてのイベント
 * @param allSongs - すべての楽曲
 * @param allMaimild - すべてのマイマイルド放送
 */
export function getOnThisDayItems(
  today: Date,
  allEvents: Event[],
  allSongs: Song[],
  allMaimild: MyMailArchive[]
): OnThisDayItem[] {
  const eventItems = filterOnThisDayEvents(allEvents, today);
  const songItems = filterOnThisDaySongs(allSongs, today);
  const maimildItems = filterOnThisDayMaimild(allMaimild, today);

  return mergeAndSortOnThisDayItems(eventItems, songItems, maimildItems);
}

/**
 * 「○年前の今日」の該当アイテムの全件数を取得
 */
export function getOnThisDayTotalCount(
  today: Date,
  allEvents: Event[],
  allSongs: Song[],
  allMaimild: MyMailArchive[]
): number {
  return getOnThisDayItems(today, allEvents, allSongs, allMaimild).length;
}

/**
 * 日付をフォーマット（マイマイルド等で必要な場合）
 * microCMS は日付を UTC 時刻として返すため、Asia/Tokyo のタイムゾーンで解釈する必要がある
 */
export function formatOnThisDayDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'Asia/Tokyo',
  });
}
