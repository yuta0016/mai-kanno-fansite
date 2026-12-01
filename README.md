# Mai Kanno Fan Site | 菅野真衣 ファンサイト

An unofficial fan site dedicated to Mai Kanno, a talented voice actress and actress.

菅野真衣さんの非公式ファンサイトです。出演作品、イベント情報、プロフィール、参加楽曲などを掲載しています。

---

## 🌐 Languages | 言語

- [English](#english)
- [日本語](#日本語)

---

`<a id="english"></a>`

## English

### About This Project

**Mai Kanno Fan Site** is an unofficial fan community website dedicated to Mai Kanno (菅野真衣), a Japanese voice actress and actress. This site showcases her works, upcoming events, profile information, and more.

**Disclaimer:** This is an unofficial fan site with no affiliation to Mai Kanno or her talent agency.

### Features

- 📺 **Works Database** - Browse through her anime, game characters, and dubbing work
- 🎵 **Song Database** - Explore songs featuring Mai Kanno
- 📅 **Event & Schedule Information** - Stay updated on upcoming events and appearances
- 👤 **Profile** - Detailed information about Mai Kanno
- 📻 **Program Archive** - Archive of her radio show "Mai Mild"
- 📢 **News & Updates** - Latest site updates and information

### Tech Stack

- **Framework:** [Next.js](https://nextjs.org) 16.4.2
- **Language:** TypeScript
- **Styling:** Tailwind CSS 4 + PostCSS
- **CMS:** microCMS
- **Runtime:** Node.js

### Getting Started

#### Prerequisites

- Node.js 18+
- npm, yarn, pnpm, or bun

#### Installation

1. Clone the repository:

```bash
git clone https://github.com/yuta0016/mai-kanno-fansite.git
cd mai-kanno-fansite
```

2. Install dependencies:

```bash
npm install
# or
yarn install
# or
pnpm install
# or
bun install
```

3. Set up environment variables:

Create a `.env.local` file in the root directory and add your microCMS credentials:

```
NEXT_PUBLIC_MICROCMS_API_KEY=your_api_key_here
NEXT_PUBLIC_MICROCMS_DOMAIN=your_domain_here
```

4. Run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

5. Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

### Available Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm start        # Start production server
npm run lint     # Run ESLint
```

### Project Structure

```
mai-kanno-fansite/
├── app/                    # Next.js app directory
│   ├── page.tsx           # Home page
│   ├── layout.tsx         # Root layout
│   ├── profile/           # Profile page
│   ├── works/             # Works database page
│   ├── songs/             # Songs database page
│   ├── events/            # Events & schedule page
│   ├── maimild-archive/   # Radio program archive page
│   ├── news/              # News & updates page
│   ├── contact/           # Contact page
│   ├── schedules/         # Schedule information
│   ├── api/               # API routes
│   └── globals.css        # Global styles
├── components/            # Reusable React components
│   ├── Header.tsx
│   └── Breadcrumb.tsx
├── lib/                   # Utility functions and configurations
│   └── microcms.ts       # microCMS client setup
├── public/               # Static assets
├── package.json          # Project dependencies
├── tsconfig.json         # TypeScript configuration
├── tailwind.config.js    # Tailwind CSS configuration
└── next.config.ts        # Next.js configuration
```

### Data Source

This site uses **microCMS** as a headless CMS to manage:

- Voice acting works (anime, games, dubbing, etc.)
- Songs featuring Mai Kanno
- Events and schedule information
- Profile information
- News and updates

### Environment Variables

| Variable                         | Description                      |
| -------------------------------- | -------------------------------- |
| `NEXT_PUBLIC_MICROCMS_API_KEY` | microCMS API key for read access |
| `NEXT_PUBLIC_MICROCMS_DOMAIN`  | Your microCMS domain             |

### Contributing

This is an unofficial fan project. While contributions for bug fixes and improvements are welcome, please note:

- Respect copyright and intellectual property rights
- Follow the existing code style and conventions
- Ensure all changes maintain the site's purpose as a fan site

### License

This project is provided as-is for fan community purposes. Please respect all relevant copyrights and intellectual property rights.

### Disclaimer

**This is an unofficial fan site.** It is not affiliated with or endorsed by:

- Mai Kanno
- Her talent agency (所属事務所)
- microCMS
- Any other official organizations

For official information about Mai Kanno, please visit:

- Twitter: [@may_0324](https://twitter.com/may_0324)
- Instagram: [@mai_kanno_](https://www.instagram.com/mai_kanno_/)

---

`<a id="日本語"></a>`

## 日本語

### このプロジェクトについて

**菅野真衣 ファンサイト**は、声優・俳優の菅野真衣さんを応援する非公式ファンサイトです。出演作品、イベント情報、プロフィール、参加楽曲など、菅野真衣さんについての情報を集約しています。

**免責事項：** これは非公式ファンサイトであり、菅野真衣さんおよび所属事務所とは一切関係ありません。

### 機能

- 📺 **出演作品データベース** - アニメ、ゲーム、吹き替えなどの出演作品を検索・閲覧
- 🎵 **参加楽曲データベース** - 菅野真衣さんが参加した楽曲を検索
- 📅 **イベント・スケジュール情報** - 出演予定のイベントやスケジュールをチェック
- 👤 **プロフィール** - 菅野真衣さんの詳細情報
- 📻 **ラジオ番組アーカイブ** - 「マイマイルド」の放送内容アーカイブ
- 📢 **更新履歴** - サイトの最新情報

### 技術スタック

- **フレームワーク:** [Next.js](https://nextjs.org) 16.4.2
- **言語:** TypeScript
- **スタイリング:** Tailwind CSS 4 + PostCSS
- **CMS:** microCMS
- **ランタイム:** Node.js

### はじめ方

#### 必要な環境

- Node.js 18以上
- npm、yarn、pnpm、またはbun

#### インストール

1. リポジトリをクローン:

```bash
git clone https://github.com/yuta0016/mai-kanno-fansite.git
cd mai-kanno-fansite
```

2. 依存パッケージをインストール:

```bash
npm install
# または
yarn install
# または
pnpm install
# または
bun install
```

3. 環境変数を設定:

ルートディレクトリに `.env.local` ファイルを作成し、microCMSの認証情報を追加します：

```
NEXT_PUBLIC_MICROCMS_API_KEY=your_api_key_here
NEXT_PUBLIC_MICROCMS_DOMAIN=your_domain_here
```

4. 開発サーバーを起動:

```bash
npm run dev
# または
yarn dev
# または
pnpm dev
# または
bun dev
```

5. ブラウザで [http://localhost:3000](http://localhost:3000) を開いてアクセスしてください。

### 利用可能なコマンド

```bash
npm run dev      # 開発サーバーを起動
npm run build    # 本番ビルドを実行
npm start        # 本番サーバーを起動
npm run lint     # ESLintを実行
```

### プロジェクト構成

```
mai-kanno-fansite/
├── app/                    # Next.js app ディレクトリ
│   ├── page.tsx           # ホームページ
│   ├── layout.tsx         # ルートレイアウト
│   ├── profile/           # プロフィールページ
│   ├── works/             # 出演作品データベースページ
│   ├── songs/             # 参加楽曲ページ
│   ├── events/            # イベント・スケジュールページ
│   ├── maimild-archive/   # ラジオ番組アーカイブページ
│   ├── news/              # 更新履歴ページ
│   ├── contact/           # お問い合わせページ
│   ├── schedules/         # スケジュール情報
│   ├── api/               # APIルート
│   └── globals.css        # グローバルスタイル
├── components/            # 再利用可能なReactコンポーネント
│   ├── Header.tsx
│   └── Breadcrumb.tsx
├── lib/                   # ユーティリティ関数・設定
│   └── microcms.ts       # microCMSクライアント設定
├── public/               # 静的ファイル
├── package.json          # プロジェクト依存パッケージ
├── tsconfig.json         # TypeScript設定
├── tailwind.config.js    # Tailwind CSS設定
└── next.config.ts        # Next.js設定
```

### データソース

このサイトでは **microCMS** をヘッドレスCMSとして使用して、以下の情報を管理しています：

- 声優業績（アニメ、ゲーム、吹き替えなど）
- 参加楽曲
- イベント・スケジュール情報
- プロフィール情報
- ニュース・更新情報

### 環境変数

| 変数名                           | 説明                                   |
| -------------------------------- | -------------------------------------- |
| `NEXT_PUBLIC_MICROCMS_API_KEY` | microCMS APIキー（読み取りアクセス用） |
| `NEXT_PUBLIC_MICROCMS_DOMAIN`  | microCMSのドメイン                     |

### コントリビューション

このは非公式ファンプロジェクトです。バグ修正や改善のコントリビューションは大歓迎ですが、以下をご留意ください：

- 著作権および知的財産権を尊重してください
- 既存のコードスタイルと規約に従ってください
- 変更内容がファンサイトとしての目的を損なわないようにしてください

### ライセンス

このプロジェクトはファンコミュニティ目的での利用を想定しています。すべての関連する著作権および知的財産権を尊重してください。

### 免責事項

**これは非公式ファンサイトです。** 以下の者・団体とは一切関係ありません：

- 菅野真衣さん本人
- 所属事務所
- microCMS
- その他の公式組織
