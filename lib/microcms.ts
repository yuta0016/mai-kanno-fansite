import { createClient } from 'microcms-js-sdk';

if (!process.env.MICROCMS_SERVICE_DOMAIN) {
  throw new Error('MICROCMS_SERVICE_DOMAIN is required');
}

if (!process.env.MICROCMS_API_KEY) {
  throw new Error('MICROCMS_API_KEY is required');
}

export const client = createClient({
  serviceDomain: process.env.MICROCMS_SERVICE_DOMAIN,
  apiKey: process.env.MICROCMS_API_KEY,
});

// 作品の型定義
export interface Work {
  id: string;
  title: string;
  workType: ('アニメ' | 'ゲーム' | '吹き替え' | 'CM・ナレーション' | 'CDドラマ' | 'ラジオ' | '舞台' | '映画' | 'ドラマ' | 'ボイスコミック' | 'その他')[];
  releaseYear: number; // 公開年（例: 2024, 2025）
  roleName: string;
  description: string;
  officialUrl?: string;
  streamingUrls?: Array<{
    service: string;
    url: string;
  }>;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
  revisedAt: string;
}

// microCMSのレスポンス型
export interface MicroCMSListResponse<T> {
  contents: T[];
  totalCount: number;
  offset: number;
  limit: number;
}

// プロフィールの型定義
export interface Profile {
  id: string;
  name: string;
  nameKana: string;
  birthDate: string;
  birthplace: string;
  hobbies: string;
  biography: string;
  twitterUrl?: string;
  officialUrl?: string;
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
  revisedAt: string;
}

// 更新履歴の型定義
export interface News {
  id: string;
  title: string;
  content: string;
  category: 'お知らせ' | '作品情報' | 'イベント情報' | 'サイト更新';
  publishedAt: string;
  createdAt: string;
  updatedAt: string;
  revisedAt: string;
}

// イベントの型定義
export interface Event {
  id: string;
  eventName: string; // イベント名
  eventType: ('ライブ' | 'トークイベント' | 'リリースイベント' | '公開生放送・収録' | 'ファンミーティング' | 'ラジオ' | '生放送・配信' | '発売' | 'その他')[]; // イベント種別
  eventDate: string; // 開催日
  endDate?: string; // 終了日時（配信終了など）
  openTime?: string; // 開場時間
  startTime?: string; // 開演時間
  venueName?: string; // 会場名
  platform?: string; // プラットフォーム・局名（YouTube, ニコニコ生放送など）
  performers?: string; // 出演者
  description?: string; // イベント内容
  participationMethod?: string; // 参加方法
  priceInfo?: string; // 料金情報
  officialUrl?: string; // 公式サイトURL
  broadcastPageUrl?: string; // 配信ページURL
  status: ('開催予定' | '終了' | '中止' | '予定' | '配信中')[]; // ステータス（配列）
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
  revisedAt: string;
}

// スケジュールの型定義
export interface Schedule {
  id: string;
  title: string; // スケジュール名
  scheduleType: 'ラジオ' | '生放送・配信' | '発売' | 'その他'; // スケジュール種別
  scheduledDate: string; // 配信・放送日時
  endDate?: string; // 終了日時（配信期間がある場合）
  platform?: string; // プラットフォーム・局名（例: YouTube, ニコニコ生放送, ラジオ局名）
  performer?: string; // 出演者
  description?: string; // 内容説明
  officialUrl?: string; // 公式URL
  broadcastPageUrl?: string; // 配信ページURL
  status: ('予定' | '配信中' | '終了')[]; // ステータス（配列）
  displayOrder?: number; // 表示順
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
  revisedAt: string;
}

// 楽曲の型定義
export interface Song {
  id: string;
  title: string;
  titleKana?: string;       // 読み仮名（五十音順ソート・グループ化用）
  lyricist?: string;        // 作詞
  composer?: string;        // 作曲
  arranger?: string;        // 編曲
  vocalist?: string;        // 歌
  album?: string;           // 収録作品（CD・アルバム名）
  usedInWork?: string;      // 使用作品（アニメ・ゲームタイトルなど）
  usedAs?: string;          // 使用パート（OP/ED/挿入歌など）
  releaseDate?: string;     // リリース日
  appleMusicUrl?: string;   // Apple Musicリンク
  spotifyUrl?: string;      // Spotifyリンク
  youtubeMusicUrl?: string; // YouTube Musicリンク
  amazonMusicUrl?: string;  // Amazon Musicリンク
  youtubeUrl?: string;      // YouTubeリンク
  lyricsUrl?: string;       // 歌詞サイトリンク
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
  revisedAt: string;
}

// マイペースマイワールドアーカイブの型定義
export interface MyMailArchive {
  id: string;
  broadcastDate: string; // 放送日時
  content: string; // 放送内容紹介（リッチテキスト）
  corners: ('ふつうのおたより' | 'まいふぇいばりっと' | 'あなたのまいにち☆' | 'この菅野真衣はフィクションであり…' | '言質Yes or No')[]; // やったコーナー
  broadcastType: ('ラジオ' | '生放送' | 'おまけ動画')[]; // 放送種別（複数選択セレクト）
  broadcastUrlYouTube?: string; // YouTube放送URL
  broadcastUrlNiconico?: string; // ニコニコ動画放送URL
  xUrls1?: string; // 関連X投稿URL1
  xUrls2?: string; // 関連X投稿URL2
  xUrls3?: string; // 関連X投稿URL3
  displayOrder?: number; // 表示順
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
  revisedAt: string;
}
