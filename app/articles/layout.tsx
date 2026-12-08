import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Web掲載記事一覧',
  description: '菅野真衣さんのインタビュー・特集・対談・イベントレポートなど、Webメディア掲載記事の一覧です。',
  alternates: {
    canonical: 'https://mai-kanno-fansite.net/articles',
  },
  openGraph: {
    title: 'Web掲載記事一覧 | 菅野真衣非公式ファンサイト',
    description: '菅野真衣さんのインタビュー・特集・対談・イベントレポートなど、Webメディア掲載記事の一覧です。',
    url: 'https://mai-kanno-fansite.net/articles',
    images: [
      {
        url: '/ogp.png',
        width: 1200,
        height: 630,
        alt: '菅野真衣非公式ファンサイト',
      },
    ],
  },
  twitter: {
    title: 'Web掲載記事一覧 | 菅野真衣非公式ファンサイト',
    description: '菅野真衣さんのインタビュー・特集・対談・イベントレポートなど、Webメディア掲載記事の一覧です。',
    images: ['/ogp.png'],
  },
};

export default function ArticlesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
