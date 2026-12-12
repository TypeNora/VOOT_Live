# VOOT LIVE

『電脳戦機バーチャロン オラトリオ・タングラム』Ver.5.66 の映像に、実況・解説と戦況の目安を重ねる Windows アプリです。YouTube の公開動画・ライブや、この PC で開いているウィンドウを使えます。

**評価値は仮実装です。** 画面上の体力、時間、距離などを読み取るため、配信の画質や演出によって誤差が出ます。

[実行方法と IDE の開き方](実行方法とIDEの開き方.md)　・　[取扱説明書](取扱説明書.md)

## 初めて使うとき

Windows x64、[.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0)、[Microsoft Edge WebView2 ランタイム](https://developer.microsoft.com/microsoft-edge/webview2/) を用意します。ソースを展開し、`VootLive.csproj` のあるフォルダーで PowerShell を開きます。

```powershell
dotnet run --project VootLive.csproj -c Release
```

初回のビルド時に NuGet から WebView2 を取得します。アプリ本体と必要なファイルをまとめるには次のコマンドを実行します。

```powershell
dotnet publish VootLive.csproj -c Release -r win-x64 --self-contained true -p:PublishSingleFile=true -p:IncludeNativeLibrariesForSelfExtract=true -p:EnableCompressionInSingleFile=true -p:DebugType=None -o bin/portable
```

`bin/portable/VootLive.exe` を開きます。移動するときは `web` などを含むフォルダーごと移してください。

## 対戦を表示する

1. YouTube の URL を貼り付けるか、**ウィンドウ選択**で配信やゲームのウィンドウを選びます。**対戦動画**には「対戦参考」の公開再生リストが表示されます。
2. 配信枠があるときは **画面設定** を開きます。1Pと2Pが左右に並ぶ配信では、**左右2画面（4:3）** で一括設定するか、それぞれの比率を選んで **1Pを囲む**、**2Pを囲む** の順にドラッグします。片側だけでも使えます。
3. **戦況設定** で機体・ステージ・ラウンドを確認します。視点の切り替えには **1P ⇄ 2P** を使います。
4. 大技を選び、**HIT**、**MISS**、**READY** で結果を伝えます。**DOWN 自機** と **DOWN 相手** は単独で使えます。
5. 動画下の **日本語／English** でアプリが作る実況と解説を切り替えます。声は **詳細設定** で選びます。
6. **OBS表示** で操作部分を隠せます。画面をクリックするか、Esc を押して戻ります。

## よく使う操作

| 操作 | 動き |
| --- | --- |
| ラウンド開始 | 検出した今のラウンドの冒頭に移動 |
| 急変の3秒前 | 直近で評価が大きく動いた場面の3秒前に移動 |
| 字幕を移動 | 字幕をドラッグ、矢印キーで微調整 |
| OBS用URLをコピー | OBSのブラウザソースに字幕とゲージを重ねる |
| ステージ相性表を開く | 初回は空のExcelファイルを作成。保存した数値を自動反映 |

巻き戻しは動画と、[巻き戻しが許可されたライブ](https://support.google.com/youtube/answer/9296823?hl=ja)の視聴可能な範囲で使えます。ウィンドウ共有中の再生操作は元のアプリで行います。

## 音声とデータ

- 日本語は Windows 音声、VOICEVOX、対応する VOICEPEAK から選択できます。英語は Windows のローカル英語音声を使います。同じ話者で両方を読み上げることはありません。声が足りない役は字幕で表示します。
- 音声ソフトは必要に応じて各自で用意します。配信時は選んだ話者と音声ソフトの利用条件やクレジット表記を確認してください。
- YouTubeのAPIキーや音声ソフトの認証コードを本アプリに登録する必要はありません。OBS用の表示先は `http://127.0.0.1:18746/obs.html` です。
- 俯瞰図は任意です。利用できる地図を `web/maps/ステージ識別名.jpg` に置いてください。ファイル例は `web/maps/AIRPORT.jpg` です。動画、ゲームの画面写真、個人の相性表、音声データは同梱していません。

[使い方](使い方.txt) ・ [仕様書](docs/仕様書.md) ・ [公開範囲と安全性](docs/公開前チェック.md) ・ [大会実況の出典](大会実況の出典.md)

本ツールは非公式の自主制作アプリです。

## 開発用テスト

Node.js、Microsoft Edge、Node.js から利用できる Playwright を用意します。初回はプロジェクト直下に `verification` フォルダーを作成します。次の2本は動画や外部接続がなくても実行できます。

```powershell
node test_playback.cjs
node test_split.cjs
```

音声テストの `test_voice.cjs` には Windows のローカル日本語音声が2人分必要です。
