# SWALLOW • Slime Battle

60秒で街の小さな物を食べて大きくなる、スマホ・PC向けの3Dブラウザゲームです。
WebGL 2 を利用します。新しい版の依存ファイルはリポジトリ内にあります。

## 起動

リポジトリのルートで `python3 -m http.server 3000 --bind 127.0.0.1` を実行し、
[ゲーム](http://127.0.0.1:3000/) を開きます。通常の index.html は ES モジュールを使うため HTTP が必要です。
単一ファイルで配る場合は Python 3 で次を実行すると、旧版も含むオフライン用 HTML を生成できます。

```sh
python3 tools/portable.py ../SWALLOW-Slime-Battle.html
```

## あそびかた

- 左右のボタンかステージ名から面を選びます。初期選択は Gummy Park です。Swiss Soda は運河と橋、Night Festival は環状道路と発光する軌跡が特徴です。
- 白い輪の青いスライムが自分です。ドラッグ、WASD、矢印キーで移動します。画面の一時停止ボタンか Esc で休めます。
- Versus は CPU 3体との最終サイズ勝負です。食べられても2秒後に復活します。1 Life は自分が食べられた時点で終了です。Solo は街の取得率で評価します。追加のボーナスは取得率から除外します。
- 5コンボで加速します。水色のダイヤは磁石、紫の玉は一時的な巨大化、金色の星は加速です。残り25秒にボーナスが出現します。
- Easy は v3 の基本捕獲距離と磁石の倍率を維持します。Normal と Hard は吸い込み距離と磁石の持続時間が短くなります。設定の「おたすけ」は全難易度で捕食からの脱出猶予を0.42秒から0.65秒に延ばします。設定はページを開いている間だけ保持します。

## 元の版に戻す

タイトル右上の設定から「元の SWALLOW v3 を開く」を選べます。
[旧版](classic.html) はコミット `1acde7ca718d74513dbe7250758756d579bc1393` の index.html と同一です。
旧版単体は元の仕様どおり CDN から Three.js を取得します。オフライン配布版でのみその取得先を同梱ファイルに差し替えます。

開発ブランチは `feature/slime-festival` です。未保存の変更がない状態で `git switch main` を実行すれば、元の main に戻せます。
公開先を更新する手順は今回の作業に含めていません。

## 構成とテスト

- scripts/game.js が元の試合進行、CPU、空間グリッド、ステージ構成、入力と HUD を管理します。
- scripts/rules.js に捕食・順位・難易度、jelly.js に変形・表情・光跡、town.js に街の装飾、menu.js に設定、audio.js に合成音を置いています。
- Node.js 22.7 以降で `node tests/rules.test.mjs` を実行すると判定を検査できます。
- Python Playwright と Chromium が利用できる環境で上記のサーバーを起動し、`python3 tests/browser.py` を実行します。システムの Chromium を使う場合は環境変数 CHROME_PATH に実行ファイルを指定します。
  この試験ではテスト用ページに限って連続描画を省き、時刻を進めて3面×3モードの開始、アイテム、停止、結果、再戦、横向きを確認します。実際の描画、音、端末別の速度は別途確認してください。

Three.js r170 は [MIT](assets/three-LICENSE.txt)、Fredoka は [SIL OFL](assets/Fredoka-OFL.txt) に従います。タイトルの背景は本作のために画像生成し、プレイ中は Three.js で描画しています。
