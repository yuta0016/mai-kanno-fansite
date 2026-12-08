'use client';

import { ArticleItem, ArticleCategory } from '@/lib/articles-data';
import { useState, useMemo } from 'react';

const CATEGORY_COLORS: Record<ArticleCategory, { bg: string; text: string }> = {
  'インタビュー・対談': { bg: 'bg-blue-100', text: 'text-blue-700' },
  '特集・コラム': { bg: 'bg-purple-100', text: 'text-purple-700' },
  'イベントレポート': { bg: 'bg-green-100', text: 'text-green-700' },
  'キャスト発表・コメント': { bg: 'bg-pink-100', text: 'text-pink-700' },
  'その他': { bg: 'bg-gray-100', text: 'text-gray-700' },
};

interface ArticlesPageClientProps {
  initialArticles: ArticleItem[];
}

// 年を取得する共通関数
function getArticleYear(article: ArticleItem): string {
  if (article.publishedDate) {
    return article.publishedDate.substring(0, 4);
  }
  if (article.dateNote) {
    const match = article.dateNote.match(/\d{4}/);
    return match ? match[0] : '年不明';
  }
  return '年不明';
}

export default function ArticlesPageClient({
  initialArticles,
}: ArticlesPageClientProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('すべて');
  const [selectedRelatedWork, setSelectedRelatedWork] = useState('すべて');
  const [selectedYear, setSelectedYear] = useState('すべて');

  const categories: ArticleCategory[] = [
    'インタビュー・対談',
    '特集・コラム',
    'イベントレポート',
    'キャスト発表・コメント',
    'その他',
  ];

  // 年の一覧を取得（重複排除、降順）
  const years = useMemo(() => {
    const yearSet = new Set<string>();
    let hasUnknownYear = false;

    initialArticles.forEach((article) => {
      const year = getArticleYear(article);
      if (year === '年不明') {
        hasUnknownYear = true;
      } else {
        yearSet.add(year);
      }
    });

    const sortedYears = Array.from(yearSet).sort((a, b) => parseInt(b) - parseInt(a));

    if (hasUnknownYear) {
      sortedYears.push('年不明');
    }

    return sortedYears;
  }, [initialArticles]);

  // 関連作品の一覧を取得（重複排除、記事件数で降順）
  const relatedWorks = useMemo(() => {
    const workCountMap = new Map<string, number>();
    initialArticles.forEach((article) => {
      if (article.relatedWork) {
        workCountMap.set(
          article.relatedWork,
          (workCountMap.get(article.relatedWork) || 0) + 1
        );
      }
    });
    return Array.from(workCountMap.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([work]) => work);
  }, [initialArticles]);

  // フィルター処理
  const filteredArticles = useMemo(() => {
    return initialArticles.filter((article) => {
      // 検索クエリ
      const query = searchQuery.toLowerCase();
      const matchesSearch =
        query === '' ||
        article.title.toLowerCase().includes(query) ||
        article.media.toLowerCase().includes(query) ||
        article.summary.toLowerCase().includes(query) ||
        (article.relatedWork?.toLowerCase().includes(query) || false);

      // カテゴリフィルター
      const matchesCategory =
        selectedCategory === 'すべて' || article.category === selectedCategory;

      // 関連作品フィルター
      const matchesRelatedWork =
        selectedRelatedWork === 'すべて' ||
        article.relatedWork === selectedRelatedWork;

      // 年フィルター
      const matchesYear =
        selectedYear === 'すべて' || getArticleYear(article) === selectedYear;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesRelatedWork &&
        matchesYear
      );
    });
  }, [
    initialArticles,
    searchQuery,
    selectedCategory,
    selectedRelatedWork,
    selectedYear,
  ]);

  // おすすめ記事（フィルターの影響を受けない）
  const featuredArticles = useMemo(() => {
    return initialArticles.filter((article) => article.isFeatured);
  }, [initialArticles]);

  // 年でグループ化
  const groupedArticles = useMemo(() => {
    const groups = new Map<string, ArticleItem[]>();
    const withDate: ArticleItem[] = [];
    const withoutDate: ArticleItem[] = [];

    filteredArticles.forEach((article) => {
      if (article.publishedDate) {
        withDate.push(article);
      } else {
        withoutDate.push(article);
      }
    });

    // publishedDate ありの記事を年ごとにグループ化し、新しい順にソート
    withDate.forEach((article) => {
      const year = getArticleYear(article);
      if (!groups.has(year)) {
        groups.set(year, []);
      }
      groups.get(year)!.push(article);
    });

    // 各年グループ内をソート（新しい順）
    groups.forEach((items) => {
      items.sort((a, b) => {
        return (
          new Date(b.publishedDate!).getTime() -
          new Date(a.publishedDate!).getTime()
        );
      });
    });

    // publishedDate なしの記事を年ごとにグループ化
    withoutDate.forEach((article) => {
      const year = getArticleYear(article);
      if (!groups.has(year)) {
        groups.set(year, []);
      }
      groups.get(year)!.push(article);
    });

    // 年の降順でソート
    const sorted = Array.from(groups.entries())
      .sort(([yearA], [yearB]) => {
        if (yearA === '年不明') return 1;
        if (yearB === '年不明') return -1;
        return parseInt(yearB) - parseInt(yearA);
      })
      .map(([year, articles]) => ({ year, articles }));

    return sorted;
  }, [filteredArticles]);

  const formatDate = (article: ArticleItem): string => {
    if (!article.publishedDate && !article.dateNote) {
      return '';
    }

    if (article.publishedDate) {
      const date = new Date(article.publishedDate);
      const year = date.getFullYear();
      const month = date.getMonth() + 1;
      const day = date.getDate();
      const formatted = `${year}年${month}月${day}日`;
      return article.dateNote ? `${formatted}${article.dateNote}` : formatted;
    }

    return article.dateNote || '';
  };

  return (
    <div className="space-y-8">
      {/* おすすめ記事セクション */}
      {featuredArticles.length > 0 && (
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            まず読んでほしい記事
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {featuredArticles.map((article) => (
              <ArticleCard
                key={article.id}
                article={article}
                formatDate={formatDate}
                onRelatedWorkClick={setSelectedRelatedWork}
              />
            ))}
          </div>
        </div>
      )}

      {/* 検索・フィルターセクション */}
      <div className="bg-white p-6 rounded-lg shadow-sm space-y-4">
        {/* 検索バー */}
        <div>
          <input
            type="text"
            placeholder="記事タイトル・媒体・作品名で検索..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
          />
        </div>

        {/* 種別フィルター */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            種別
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedCategory('すべて')}
              className={`px-4 py-2 rounded-full font-medium transition-colors ${
                selectedCategory === 'すべて'
                  ? 'bg-pink-500 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              すべて
            </button>
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-full font-medium transition-colors ${
                  selectedCategory === category
                    ? 'bg-pink-500 text-white'
                    : `${CATEGORY_COLORS[category].bg} ${CATEGORY_COLORS[category].text} hover:opacity-80`
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* 関連作品フィルター */}
        {relatedWorks.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              関連作品
            </label>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedRelatedWork('すべて')}
                className={`px-4 py-2 rounded-full font-medium transition-colors ${
                  selectedRelatedWork === 'すべて'
                    ? 'bg-pink-500 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                すべて
              </button>
              {relatedWorks.map((work) => (
                <button
                  key={work}
                  onClick={() => setSelectedRelatedWork(work)}
                  className={`px-4 py-2 rounded-full font-medium transition-colors text-sm ${
                    selectedRelatedWork === work
                      ? 'bg-pink-500 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {work}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 年フィルター */}
        {years.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              年
            </label>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedYear('すべて')}
                className={`px-4 py-2 rounded-full font-medium transition-colors ${
                  selectedYear === 'すべて'
                    ? 'bg-pink-500 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                すべて
              </button>
              {years.map((year) => (
                <button
                  key={year}
                  onClick={() => setSelectedYear(year)}
                  className={`px-4 py-2 rounded-full font-medium transition-colors text-sm ${
                    selectedYear === year
                      ? 'bg-pink-500 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {year}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 件数表示 */}
        <div className="text-sm text-gray-600 font-medium">
          {filteredArticles.length}件の記事
        </div>
      </div>

      {/* 記事一覧 */}
      {filteredArticles.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-600 text-lg">
            条件に一致する記事が見つかりませんでした
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {groupedArticles.map(({ year, articles: yearArticles }) => (
            <div key={year}>
              <h3 className="text-xl font-bold text-gray-900 mb-4 pb-2 border-b border-gray-200">
                {year}
              </h3>
              <div className="space-y-4">
                {yearArticles.map((article) => (
                  <ArticleCard
                    key={article.id}
                    article={article}
                    formatDate={formatDate}
                    onRelatedWorkClick={setSelectedRelatedWork}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

interface ArticleCardProps {
  article: ArticleItem;
  formatDate: (article: ArticleItem) => string;
  onRelatedWorkClick: (work: string) => void;
}

function ArticleCard({
  article,
  formatDate,
  onRelatedWorkClick,
}: ArticleCardProps) {
  const categoryColor = CATEGORY_COLORS[article.category];

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow">
      {/* メタ情報（日付・種別・媒体） */}
      <div className="flex flex-wrap items-center gap-3 mb-3">
        {formatDate(article) && (
          <span className="text-sm text-gray-600">{formatDate(article)}</span>
        )}
        <span
          className={`px-3 py-1 rounded-full text-xs font-medium ${categoryColor.bg} ${categoryColor.text}`}
        >
          {article.category}
        </span>
        <span className="text-sm text-gray-700 font-medium">{article.media}</span>
      </div>

      {/* タイトル（外部リンク） */}
      <h3 className="text-lg font-bold text-gray-900 mb-3 leading-relaxed">
        <a
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-pink-600 transition-colors"
        >
          {article.title}
        </a>
      </h3>

      {/* 要約 */}
      <p className="text-gray-700 text-sm mb-4 leading-relaxed">
        {article.summary}
      </p>

      {/* 関連作品タグ */}
      {article.relatedWork && (
        <div className="mb-4">
          <button
            onClick={() => onRelatedWorkClick(article.relatedWork!)}
            className="inline-block px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium hover:bg-blue-200 transition-colors"
          >
            {article.relatedWork}
          </button>
        </div>
      )}

      {/* 記事を読むリンク */}
      <div className="text-right">
        <a
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center text-pink-600 hover:text-pink-700 font-medium transition-colors"
        >
          記事を読む →
        </a>
      </div>
    </div>
  );
}
