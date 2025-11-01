# グランドゴルフスコア記録アプリ

グランドゴルフのスコアを記録・集計し、チーム管理とスコア共有機能を持つWebアプリケーションです。

## 機能

- **認証機能**: Supabaseを使用したログイン・ログアウト
- **チーム管理**: チーム作成・編集・メンバー管理
- **スコア記録**: 16ホール（8ホール×2コース）のスコア入力
- **スコア集計**: 自動集計・順位表示（ホールインワンボーナス含む）
- **共有機能**: チーム共有URL生成と読み取り専用ビュー

## 技術スタック

- **フロントエンド**: Next.js 14 + TypeScript + Tailwind CSS
- **認証・データベース**: Supabase
- **状態管理**: Zustand
- **デプロイ**: Vercel

## セットアップ

### 1. 依存関係のインストール

```bash
npm install
```

### 2. 環境変数の設定

`.env.local`ファイルを作成し、以下の環境変数を設定してください：

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

### 3. Supabaseのセットアップ

1. [Supabase](https://supabase.com)でプロジェクトを作成
2. `supabase-schema.sql`のSQLを実行してデータベーススキーマを作成
3. 認証設定でメール認証を有効化

### 4. 開発サーバーの起動

```bash
npm run dev
```

## データベーススキーマ

### teams
- id (UUID, Primary Key)
- name (TEXT)
- owner_id (UUID, Foreign Key to auth.users)
- share_token (TEXT, Unique)
- created_at (TIMESTAMP)

### team_members
- id (UUID, Primary Key)
- team_id (UUID, Foreign Key to teams)
- name (TEXT)
- created_at (TIMESTAMP)

### games
- id (UUID, Primary Key)
- team_id (UUID, Foreign Key to teams)
- status (TEXT: 'active' | 'completed')
- created_at (TIMESTAMP)

### scores
- id (UUID, Primary Key)
- game_id (UUID, Foreign Key to games)
- member_id (UUID, Foreign Key to team_members)
- hole_number (INTEGER: 1-16)
- strokes (INTEGER)
- created_at (TIMESTAMP)

## 使用方法

1. **アカウント作成・ログイン**: メールアドレスとパスワードでアカウントを作成
2. **チーム作成**: ダッシュボードから新しいチームを作成
3. **メンバー追加**: チーム詳細画面でメンバーを追加
4. **ゲーム開始**: メンバー追加後、ゲームを開始
5. **スコア入力**: 各ホールのスコアを入力・保存
6. **結果確認**: 全ホール完了後、最終順位を確認

## 共有機能

- チーム作成者は共有URLを生成可能
- 共有URLアクセス者はスコア入力のみ可能
- リアルタイムでスコア更新を確認

## デプロイ

Vercelでのデプロイ：

1. GitHubリポジトリをVercelに接続
2. 環境変数を設定
3. 自動デプロイ

## ライセンス

MIT License