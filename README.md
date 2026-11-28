# メトロ、トメルダケ Ver.0.80a

- **最新バージョン**: Ver.0.80a
- **最終更新日**: 2026-11-28

ブラウザ上で動作する旧型地下鉄運転ゲームです。駅に停めるという体験に特化し、停車位置については問わず、ランダムに生成される駅・条件で、3回のクリック（タップ）で電車を停める事が出来ます。

ビルドツールやローカルサーバーは不要で、GitHub Pages 上でも、`index.html` を直接ブラウザで開いてもそのまま動作します。

## 起動方法

- **ローカルで確認する**: `index.html` をダブルクリック（またはブラウザへドラッグ＆ドロップ）するだけで起動します。
- **GitHub Pages で公開する**: リポジトリのルート（またはこのフォルダ）をそのまま GitHub Pages の公開対象に設定してください。

## ディレクトリ構成

```text
.
├── index.html                  # エントリポイント（script defer で順番に読み込み）
├── styles/
│   └── main.css                # レイアウト・UIスタイル
├── src/
│   ├── config.js               # 画面サイズ・駅マスター（12駅＋拡張枠）・音声パーツ・ブレーキ判定定数
│   ├── stationVoices.js        # 駅名ボイスデータ（Base64 Data URI）登録
│   ├── audio.js                # Web Audio API による旧型地下鉄音源 (OldSubwayAudio)
│   ├── bgmPlayer.js            # BGM再生プレイヤー (GameBgmEngine連携ラッパー)
│   ├── bgm/
│   │   ├── game-bgm-engine.js  # シンセサイザーBGMエンジン (GameBgmEngine)
│   │   └── bgm_imp_midnight_rabbit_full_120bpm.js # BGM楽曲データ (Midnight Rabbit)
│   ├── announcementAudio.js    # パーツ連結型の車内放送再生エンジン (AnnouncementPlayer)
│   ├── gameState.js            # ゲーム状態管理・ランダム路線生成・駅条件初期化
│   ├── physics.js              # 3拍子ブレーキ操作判定・物理演算・リザルト処理
│   ├── main.js                 # 初期化・入力イベント・メインループ
│   └── render/
│       ├── tunnelRenderer.js   # トンネル・ホーム・信号・乗客・停止目標の擬似3D描画
│       ├── cockpitRenderer.js  # 運転窓枠・ウサギぬいぐるみ・計器・戸閉ランプ・字幕描画
│       └── overlayRenderer.js  # タイトル・HUD・フラッシュ・リザルト・モーダル画面描画
├── old/                        # 元の単一HTMLファイル（バックアップ）
├── CHANGELOG.md                # 変更履歴
└── jsconfig.json               # エディタ補完設定
```

> **Note**: `file://` 直開きと GitHub Pages の両方でそのまま動作するよう、ES Modules (`import`/`export`) は使わず、`window.SubwayGame` 名前空間を共有する構成にしています。新しい JS ファイルを追加する場合は `index.html` の `<script defer>` に依存順で追記してください。

## よく調整する箇所

- **ゲームバランス・判定のシビアさ**: [src/config.js](src/config.js) の `STATION_CONFIG` / `BRAKE_CONFIG`
- **乗車荷重・勾配・視界のバリエーション**: [src/config.js](src/config.js) の `LOAD_TYPES` / `SLOPE_TYPES` / `VISIBILITY_TYPES`
- **ブレーキ操作・減速カーブ・揺れ物理**: [src/physics.js](src/physics.js)
- **駆動音・ブレーキ音・ジョイント音**: [src/audio.js](src/audio.js)
- **見た目（トンネル・運転台・ウサギ）**: [src/render/](src/render/)
