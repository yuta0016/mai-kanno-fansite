'use client';

import { Event, Schedule } from '@/lib/microcms';
import Link from 'next/link';
import { useState, useMemo, useEffect, useRef } from 'react';

type UnifiedItem = {
  id: string;
  title: string;
  type: string | string[];
  date: string;
  endDate?: string;
  status: string[];
  venue?: string;
  platform?: string;
  performer?: string;
  openTime?: string;
  startTime?: string;
  description?: string;
  officialUrl?: string;
  broadcastPageUrl?: string;
  priceInfo?: string;
  participationMethod?: string;
};

interface EventsPageClientProps {
  initialEvents: Event[];
  initialSchedules: Schedule[];
}

export default function EventsPageClient({ initialEvents, initialSchedules }: EventsPageClientProps) {
  const [selectedStatus, setSelectedStatus] = useState<string>('すべて');
  const [selectedType, setSelectedType] = useState<string>('すべて');
  const [selectedYear, setSelectedYear] = useState<string>('すべて');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [itemsPerPage, setItemsPerPage] = useState<number>(25);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  
  // ハッシュ遷移を一度だけ実行するフラグ
  const hashProcessedRef = useRef<boolean>(false);
  // スクロール対象の id を保持する ref
  const pendingScrollTargetRef = useRef<string | null>(null);
  // スクロール interval の ID（クリーンアップ用）
  const scrollIntervalRef = useRef<NodeJS.Timeout | null>(null);
  // スクロール再アサート timeout の ID
  const scrollReassertTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  // ハイライト timeout の ID（クリーンアップ用）
  const highlightTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  // 先頭スクロール抑止フラグ
  const skipScrollToTopRef = useRef<boolean>(false);
  // フィルター変更時 effect のマウント時初回実行をスキップするフラグ
  const isFirstRenderRef = useRef<boolean>(true);

  // サーバーから受け取ったデータをUnifiedItemに変換
  const items = useMemo(() => {
    const eventItems: UnifiedItem[] = initialEvents.map((event: Event) => ({
      id: event.id,
      title: event.eventName,
      type: event.eventType,
      date: event.eventDate,
      endDate: event.endDate,
      status: event.status,
      venue: event.venueName,
      platform: event.platform,
      performer: event.performers,
      openTime: event.openTime,
      startTime: event.startTime,
      description: event.description,
      officialUrl: event.officialUrl,
      broadcastPageUrl: event.broadcastPageUrl,
      priceInfo: event.priceInfo,
      participationMethod: event.participationMethod,
    }));

    const scheduleItems: UnifiedItem[] = initialSchedules.map((schedule: Schedule) => ({
      id: schedule.id,
      title: schedule.title,
      type: schedule.scheduleType,
      date: schedule.scheduledDate,
      endDate: schedule.endDate,
      status: schedule.status,
      venue: undefined,
      platform: schedule.platform,
      performer: schedule.performer,
      openTime: undefined,
      startTime: undefined,
      description: schedule.description,
      officialUrl: schedule.officialUrl,
      broadcastPageUrl: schedule.broadcastPageUrl,
      priceInfo: undefined,
      participationMethod: undefined,
    }));

    return [...eventItems, ...scheduleItems].sort((a, b) => {
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });
  }, [initialEvents, initialSchedules]);

  const allTypes = useMemo(() => {
    const types = items.map(item => {
      return Array.isArray(item.type) ? item.type[0] : item.type;
    }).filter(Boolean);
    return Array.from(new Set(types)).sort();
  }, [items]);
  
  const allStatuses = useMemo(() => {
    return Array.from(new Set(items.flatMap(item => item.status)));
  }, [items]);

  const allYears = useMemo(() => {
    const years = items.map(item => {
      const date = new Date(item.date);
      return date.getFullYear().toString();
    });
    return Array.from(new Set(years)).sort((a, b) => Number(b) - Number(a));
  }, [items]);

  const filteredItems = items.filter(item => {
    const statusMatch = selectedStatus === 'すべて' || item.status.includes(selectedStatus);
    const itemType = Array.isArray(item.type) ? item.type[0] : item.type;
    const typeMatch = selectedType === 'すべて' || itemType === selectedType;
    const itemYear = new Date(item.date).getFullYear().toString();
    const yearMatch = selectedYear === 'すべて' || itemYear === selectedYear;
    
    const searchMatch = searchQuery === '' || [
      item.title,
      item.venue,
      item.platform,
      item.performer,
      item.description,
      itemType
    ].some(field => field?.toLowerCase().includes(searchQuery.toLowerCase()));
    
    return statusMatch && typeMatch && yearMatch && searchMatch;
  });

  // マウント時の一度きりのハッシュ処理：ハッシュから該当ページを計算してスクロール準備
  useEffect(() => {
    if (typeof window === 'undefined' || hashProcessedRef.current) return;

    const hash = window.location.hash.substring(1);
    if (!hash) return;

    // filteredItems（初期フィルター状態）の中から該当する id を探す
    const index = filteredItems.findIndex((item) => item.id === hash);
    if (index === -1) return;

    // ページを計算して切り替え
    hashProcessedRef.current = true;
    skipScrollToTopRef.current = true; // 先頭スクロール抑止フラグを立てる
    const targetPage = Math.floor(index / itemsPerPage) + 1;
    pendingScrollTargetRef.current = hash;
    setCurrentPage(targetPage);
  }, []); // 依存配列を空にして一度だけ実行

  // currentPage 変更後、保留中のスクロール対象がある場合にスクロールと再アサート
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const targetId = pendingScrollTargetRef.current;
    if (!targetId) return;

    // 既存の interval/timeout をクリーンアップ
    if (scrollIntervalRef.current) clearInterval(scrollIntervalRef.current);
    if (scrollReassertTimeoutRef.current) clearTimeout(scrollReassertTimeoutRef.current);

    const startTime = Date.now();
    const MAX_WAIT_TIME = 3000; // 3秒の上限

    const tryScroll = () => {
      const element = document.getElementById(targetId);
      if (element) {
        // 要素が見つかった：即座にジャンプ＋ハイライト
        element.scrollIntoView({ behavior: 'auto', block: 'center' });
        setHighlightedId(targetId);
        pendingScrollTargetRef.current = null;

        // 300ms後に再度同じ位置へスクロール（Next.js の自動スクロール復元に上書きされないよう）
        scrollReassertTimeoutRef.current = setTimeout(() => {
          const reassertElement = document.getElementById(targetId);
          if (reassertElement) {
            reassertElement.scrollIntoView({ behavior: 'auto', block: 'center' });
          }
          scrollReassertTimeoutRef.current = null;
        }, 300);

        // 2秒後にハイライト解除
        highlightTimeoutRef.current = setTimeout(() => {
          setHighlightedId(null);
          highlightTimeoutRef.current = null;
        }, 2000);

        // interval を停止
        if (scrollIntervalRef.current) {
          clearInterval(scrollIntervalRef.current);
          scrollIntervalRef.current = null;
        }
      } else if (Date.now() - startTime >= MAX_WAIT_TIME) {
        // 3秒経過した：諦めてクリーンアップ
        pendingScrollTargetRef.current = null;
        if (scrollIntervalRef.current) {
          clearInterval(scrollIntervalRef.current);
          scrollIntervalRef.current = null;
        }
      }
    };

    // 50ms 間隔で要素を探す
    scrollIntervalRef.current = setInterval(tryScroll, 50);
    // 初回は即座に試行
    tryScroll();

    return () => {
      // クリーンアップ
      if (scrollIntervalRef.current) clearInterval(scrollIntervalRef.current);
      if (scrollReassertTimeoutRef.current) clearTimeout(scrollReassertTimeoutRef.current);
      if (highlightTimeoutRef.current) clearTimeout(highlightTimeoutRef.current);
    };
  }, [currentPage]);

  // ページ切り替え時の通常スクロール（先頭スクロール抑止フラグがあれば消費してスキップ）
  useEffect(() => {
    if (skipScrollToTopRef.current) {
      skipScrollToTopRef.current = false;
      return;
    }

    // 通常のページネーション操作では先頭へスムーススクロール
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentPage]);

  // フィルター変更時に1ページ目へリセット（マウント時初回実行はスキップ）
  useEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return; // マウント時の初回実行をスキップ
    }
    setCurrentPage(1);
  }, [selectedStatus, selectedType, selectedYear, searchQuery, itemsPerPage]);

  // コンポーネント アンマウント時のクリーンアップ
  useEffect(() => {
    return () => {
      if (scrollIntervalRef.current) clearInterval(scrollIntervalRef.current);
      if (scrollReassertTimeoutRef.current) clearTimeout(scrollReassertTimeoutRef.current);
      if (highlightTimeoutRef.current) clearTimeout(highlightTimeoutRef.current);
    };
  }, []);

  const totalPages = Math.ceil(filteredItems.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedItems = filteredItems.slice(startIndex, endIndex);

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

  const getStatusColor = (status: string) => {
    if (['開催予定', '予定'].includes(status)) {
      return 'bg-green-100 text-green-800';
    }
    if (status === '発売中') {
      return 'bg-blue-100 text-blue-800';
    }
    if (status === '配信中') {
      return 'bg-yellow-100 text-yellow-800';
    }
    if (['中止', '出演キャンセル'].includes(status)) {
      return 'bg-red-100 text-red-800';
    }
    return 'bg-gray-100 text-gray-800';
  };

  const generateGoogleCalendarUrl = (item: UnifiedItem) => {
    const title = encodeURIComponent(item.title);
    
    const getDateComponents = (dateStr: string): { year: string; month: string; day: string } => {
      const date = new Date(dateStr);
      return {
        year: date.getFullYear().toString(),
        month: (date.getMonth() + 1).toString().padStart(2, '0'),
        day: date.getDate().toString().padStart(2, '0'),
      };
    };
    
    const addOneDay = (year: string, month: string, day: string): { year: string; month: string; day: string } => {
      const y = parseInt(year);
      const m = parseInt(month);
      const d = parseInt(day);
      
      const daysInMonth = [31, (y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0)) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
      
      let newDay = d + 1;
      let newMonth = m;
      let newYear = y;
      
      if (newDay > daysInMonth[m - 1]) {
        newDay = 1;
        newMonth = m + 1;
        if (newMonth > 12) {
          newMonth = 1;
          newYear = y + 1;
        }
      }
      
      return {
        year: newYear.toString(),
        month: newMonth.toString().padStart(2, '0'),
        day: newDay.toString().padStart(2, '0'),
      };
    };
    
    let dateString = '';
    
    if (item.startTime) {
      const { year, month, day } = getDateComponents(item.date);
      const [hours, minutes] = item.startTime.split(':');
      const startDateStr = `${year}${month}${day}T${hours.padStart(2, '0')}${minutes.padStart(2, '0')}00`;
      
      let endDateStr = '';
      if (item.endDate) {
        const endDate = getDateComponents(item.endDate);
        endDateStr = `${endDate.year}${endDate.month}${endDate.day}T235900`;
      } else {
        const startHour = parseInt(hours);
        const endHour = startHour + 2;
        endDateStr = `${year}${month}${day}T${endHour.toString().padStart(2, '0')}${minutes.padStart(2, '0')}00`;
      }
      
      dateString = `${startDateStr}/${endDateStr}`;
    } else {
      const { year, month, day } = getDateComponents(item.date);
      const dateOnly = `${year}${month}${day}`;
      
      if (item.endDate) {
        const endDate = getDateComponents(item.endDate);
        const nextDate = addOneDay(endDate.year, endDate.month, endDate.day);
        const endDateOnly = `${nextDate.year}${nextDate.month}${nextDate.day}`;
        dateString = `${dateOnly}/${endDateOnly}`;
      } else {
        const nextDate = addOneDay(year, month, day);
        const nextDateOnly = `${nextDate.year}${nextDate.month}${nextDate.day}`;
        dateString = `${dateOnly}/${nextDateOnly}`;
      }
    }
    
    let details = '';
    if (item.venue) details += `会場: ${item.venue}\n`;
    if (item.platform) details += `配信: ${item.platform}\n`;
    if (item.performer) details += `出演: ${item.performer}\n`;
    if (item.priceInfo) details += `料金: ${item.priceInfo}\n`;
    if (item.participationMethod) details += `参加方法: ${item.participationMethod}\n`;
    if (item.officialUrl) details += `\n公式サイト: ${item.officialUrl}`;
    if (item.broadcastPageUrl) details += `\n配信ページ: ${item.broadcastPageUrl}`;
    
    const detailsEncoded = encodeURIComponent(details);
    const location = encodeURIComponent(item.venue || item.platform || '');
    
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${dateString}&details=${detailsEncoded}&location=${location}&ctz=Asia/Tokyo`;
  };

  return (
    <>
      {/* 検索ボックス */}
      <div className="mb-6 bg-white rounded-lg shadow-sm p-4">
        <div className="relative">
          <input
            type="text"
            placeholder="イベント名、会場、出演者などで検索..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-3 pl-12 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent text-gray-900 placeholder:text-gray-400"
          />
          <svg
            className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
      </div>

      <div className="mb-6 bg-white rounded-lg shadow-sm p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-3">ステータス</h3>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedStatus('すべて')}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  selectedStatus === 'すべて'
                    ? 'bg-pink-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                すべて
              </button>
              {allStatuses.map((status) => (
                <button
                  key={status}
                  onClick={() => setSelectedStatus(status)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    selectedStatus === status
                      ? 'bg-pink-500 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-3">種別</h3>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedType('すべて')}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  selectedType === 'すべて'
                    ? 'bg-pink-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                すべて
              </button>
              {allTypes.map((type, index) => (
                <button
                  key={`${type}-${index}`}
                  onClick={() => setSelectedType(type)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    selectedType === type
                      ? 'bg-pink-500 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-3">年</h3>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedYear('すべて')}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  selectedYear === 'すべて'
                    ? 'bg-pink-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                すべて
              </button>
              {allYears.map((year) => (
                <button
                  key={year}
                  onClick={() => setSelectedYear(year)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    selectedYear === year
                      ? 'bg-pink-500 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {year}年
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="text-sm text-gray-600">
            {searchQuery && (
              <span className="mr-2">
                「<span className="font-semibold text-pink-600">{searchQuery}</span>」の検索結果:
              </span>
            )}
            全{filteredItems.length}件中 {startIndex + 1}〜{Math.min(endIndex, filteredItems.length)}件を表示
          </div>
          
          <div className="flex items-center gap-2">
            <label htmlFor="itemsPerPage" className="text-sm text-gray-600">
              表示件数:
            </label>
            <select
              id="itemsPerPage"
              value={itemsPerPage}
              onChange={(e) => setItemsPerPage(Number(e.target.value))}
              className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent text-gray-900"
            >
              <option value={10}>10件</option>
              <option value={25}>25件</option>
              <option value={50}>50件</option>
            </select>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        {filteredItems.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <p className="text-gray-500 mb-2">該当する情報がありません</p>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="text-pink-500 hover:text-pink-600 text-sm font-medium"
              >
                検索をクリア
              </button>
            )}
          </div>
        ) : (
          paginatedItems.map((item) => (
            <div
              key={item.id}
              id={item.id}
              className={`bg-white rounded-lg shadow-sm hover:shadow-md transition-all p-6 ${
                highlightedId === item.id ? 'ring-4 ring-pink-400' : ''
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    <h2 className="text-xl font-bold text-gray-900">
                      {item.title}
                    </h2>
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                      {Array.isArray(item.type) ? item.type[0] : item.type}
                    </span>
                  </div>

                  <div className="mb-3">
                    <div className="text-gray-700 font-medium">
                      📅 {formatDate(item.date)}
                    </div>
                    {item.endDate && (
                      <div className="text-gray-600 text-sm mt-1">
                        終了: {formatDate(item.endDate)}
                      </div>
                    )}
                    {item.openTime && (
                      <div className="text-gray-600 text-sm mt-1">
                        開場 {item.openTime} {item.startTime && `/ 開演 ${item.startTime}`}
                      </div>
                    )}
                  </div>

                  {item.venue && (
                    <div className="mb-3 text-gray-700">
                      <span className="font-medium">会場:</span> {item.venue}
                    </div>
                  )}

                  {item.platform && (
                    <div className="mb-3 text-gray-700">
                      <span className="font-medium">配信:</span> {item.platform}
                    </div>
                  )}

                  {item.performer && (
                    <div className="mb-3 text-gray-700">
                      <span className="font-medium">出演:</span> {item.performer}
                    </div>
                  )}

                  {item.priceInfo && (
                    <div className="mb-3 text-gray-700">
                      <span className="font-medium">料金:</span> {item.priceInfo}
                    </div>
                  )}

                  {item.participationMethod && (
                    <div className="mb-3 text-gray-700">
                      <span className="font-medium">参加方法:</span>{' '}
                      <span
                        className="prose prose-sm max-w-none"
                        dangerouslySetInnerHTML={{ __html: item.participationMethod }}
                      />
                    </div>
                  )}

                  {item.description && (
                    <div 
                      className="text-gray-600 mb-3 prose prose-sm max-w-none"
                      dangerouslySetInnerHTML={{ __html: item.description }}
                    />
                  )}

                  <div className="mt-4 flex flex-wrap gap-3">
                    {item.officialUrl && (
                      <Link
                        href={item.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center text-pink-600 hover:text-pink-700 font-medium"
                      >
                        <span>公式サイト</span>
                        <svg
                          className="w-4 h-4 ml-1"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                          />
                        </svg>
                      </Link>
                    )}
                    {item.broadcastPageUrl && (
                      <Link
                        href={item.broadcastPageUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center text-blue-600 hover:text-blue-700 font-medium"
                      >
                        <span>配信ページ</span>
                        <svg
                          className="w-4 h-4 ml-1"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                          />
                        </svg>
                      </Link>
                    )}
                    <Link
                      href={generateGoogleCalendarUrl(item)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center text-green-600 hover:text-green-700 font-medium"
                    >
                      <svg
                        className="w-4 h-4 mr-1"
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
                      <span>カレンダーに追加</span>
                    </Link>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 md:flex-col md:items-end">
                  {item.status.map((status) => (
                    <span
                      key={status}
                      className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(status)}`}
                    >
                      {status}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* ページネーション */}
      {filteredItems.length > 0 && totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-2">
          <button
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              currentPage === 1
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
            }`}
          >
            前へ
          </button>
          
          <div className="flex items-center gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
              if (
                page === 1 ||
                page === totalPages ||
                (page >= currentPage - 1 && page <= currentPage + 1)
              ) {
                return (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                      currentPage === page
                        ? 'bg-pink-500 text-white'
                        : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
                    }`}
                  >
                    {page}
                  </button>
                );
              } else if (page === currentPage - 2 || page === currentPage + 2) {
                return <span key={page} className="px-2 text-gray-400">...</span>;
              }
              return null;
            })}
          </div>
          
          <button
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              currentPage === totalPages
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
            }`}
          >
            次へ
          </button>
        </div>
      )}
    </>
  );
}
