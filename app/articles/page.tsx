import { articles } from '@/lib/articles-data';
import Link from 'next/link';
import Breadcrumb from '@/components/Breadcrumb';
import ArticlesPageClient from './client';

export default async function ArticlesPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* パンくずリスト */}
        <Breadcrumb items={[{ label: 'Web掲載記事' }]} />
        
        {/* ヘッダー */}
        <header className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            菅野真衣 Web掲載記事一覧
          </h1>
          <p className="text-gray-600">
            インタビュー・特集・イベントレポートなど、Webメディアに掲載された菅野真衣さんの記事をまとめています
          </p>
        </header>

        <ArticlesPageClient initialArticles={articles} />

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
