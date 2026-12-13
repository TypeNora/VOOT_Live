# VOOT LIVE の実行方法と IDE での開き方

本体と同じフォルダーに「攻撃.csv」「機体相性.csv」「機体評価.csv」「状況評価.csv」を置きます。機体相性はダイヤグラムから算出します。

[配布ページ](https://github.com/TypeNora/VOOT_Live/releases/latest) から `VOOT_Live_win-x64.zip` を選ぶと、インストールもビルドも不要です。

まず、手元のフォルダーを確認してください。ZIP の場合は、右クリックして「すべて展開」します。

| 見えているファイル | 操作 |
| --- | --- |
| `VOOT_Live_Setup_…_win-x64.msi` | 下の「インストーラーを使う」へ進みます。 |
| `VootLive.exe` と `web` | 下の「アプリをそのまま使う」へ進みます。 |
| `VootLive.csproj` と `Program.cs` | 「ソースから実行する」へ進みます。GitHub の「Code → Download ZIP」はこちらです。 |
| フォルダーがもう一つだけ | その中を開き、上記のどちらがあるか確認します。 |

## インストーラーを使う

1. VOOT LIVE を終了し、MSI を開いて「インストール」を押します。アプリと MSI は未署名です。配布ページで入手元と照合用の SHA-256 を確認できます。
2. スタートメニューから「VOOT LIVE」または「VOOT LIVE 取扱説明書」を開きます。Edge WebView2 ランタイムが必要です。
3. インストール先は `%LOCALAPPDATA%\Programs\VOOT LIVE` です。ZIP 版で編集した4つのCSVや `outputs` の相性表は自動では移行されません。必要に応じてバックアップしてからコピーします。
4. 更新は新しい MSI を開きます。削除は Windows の「設定 → アプリ」から行います。編集用の4つのCSV、作成した相性表、アプリの設定は残ります。

## 配信音声を英訳する場合

ZIP 版と MSI 版では、[多言語版の ggml-base.bin](https://huggingface.co/ggerganov/whisper.cpp/tree/main) を `VootLive.exe` の隣に作った `models` フォルダーに入れてください。ソースからビルドする場合は `VootLive.csproj` の隣の `models` に置けます。通常の実況・解説とその英語表示には不要です。

## アプリをそのまま使う

1. Windows の 64 ビット PC で、書き込める場所にフォルダーを置きます。`web` とその中身は残してください。
2. `VootLive.exe` をダブルクリックします。実行用にまとめた版では、開発ソフトのインストールは不要です。
3. 画面上部に YouTube の公開動画の URL を貼ります。映像が出たら「戦況設定」で両機を確認し、映像の下の「実況」「解説」をオンにします。
4. 終了は右上の「×」です。ウィンドウを共有中の場合は先に「共有を停止」を押します。

[Microsoft Edge WebView2 ランタイム](https://developer.microsoft.com/microsoft-edge/webview2/) が必要です。画面が開かないときは、まず同じアプリをすでに起動していないか確認してください。

## ソースから実行する

Windows x64 用の [.NET 10 SDK](https://dotnet.microsoft.com/ja-jp/download/dotnet/10.0) と WebView2 ランタイムを用意します。初回は、必要な部品を取得するためインターネット接続が必要です。IDE は、ソースを開いて編集や起動ができる開発ソフトです。次の三つの方法から一つを選びます。

### Visual Studio

1. Visual Studio Installer で Visual Studio 2026 と「.NET デスクトップ開発」を選びます。[.NET 10 の対応バージョン](https://learn.microsoft.com/en-us/dotnet/core/porting/versioning-sdk-msbuild-vs)は Visual Studio 18.0 以降です。
2. 「プロジェクトまたはソリューションを開く」で **VootLive.csproj** を選択します。ソリューションファイルがなくても、このファイルからプロジェクトを開けます。
3. 右側の一覧に `VootLive` と `web` が出て、パッケージの復元が完了するまで待ちます。復元されない場合はプロジェクトのフォルダーで `dotnet restore VootLive.csproj` を実行します。
4. **Ctrl + F5** で通常起動、**F5** でデバッグ起動します。アプリを開いたままもう一つ起動すると、同じポートが使用中になります。

### Visual Studio Code

1. [Microsoft の C# 開発環境の手順](https://code.visualstudio.com/docs/csharp/get-started)に沿って C# Dev Kit を用意します。
2. 「ファイル → フォルダーを開く」で **VootLive.csproj が入っているフォルダー** を選びます。左の一覧に `Program.cs` と `web` が並べば正しい場所です。
3. 「ターミナル → 新しいターミナル」で下のコマンドを実行します。デバッグする場合は `Program.cs` を開き、F5 で C# の `VootLive` を選択します。

### PowerShell

エクスプローラーで `VootLive.csproj` のあるフォルダーを開き、アドレス欄に `powershell` と入力して Enter を押します。次のコマンドを上から 1 行ずつ実行します。

```powershell
dotnet --list-sdks
dotnet restore VootLive.csproj
dotnet run --project VootLive.csproj -c Release
```

1 行目の一覧に `10.0.xxx` があることを確認します。3 行目でアプリの画面が出れば成功です。

## 別の PC で使える形にまとめる

起動中の VOOT LIVE を閉じ、同じフォルダーで次のコマンドを実行します。出力先は、新しく作る空のフォルダーを指定してください。

```powershell
dotnet publish VootLive.csproj -c Release -r win-x64 --self-contained true -p:PublishSingleFile=true -p:IncludeNativeLibrariesForSelfExtract=true -p:EnableCompressionInSingleFile=true -p:DebugType=None -o bin/portable
```

`bin/portable/VootLive.exe` を実行します。別の PC へは `bin/portable` の中身をまとめて移します。個人の相性表が入った `outputs`、作業用のログや個人の画像が紛れていないか確認してください。

## うまく起動できないとき

| 症状 | 確認すること |
| --- | --- |
| exe が見つからない | [配布ページ](https://github.com/TypeNora/VOOT_Live/releases/latest) の `VOOT_Live_win-x64.zip` を展開して `VOOT_Live` フォルダーを開きます。「Code → Download ZIP」と「Source code (zip)」は開発用です。 |
| プロジェクトが見つからない | `Get-ChildItem VootLive.csproj` が成功するフォルダーを開きます。 |
| NETSDK1045 または .NET 10 が見つからない | SDK の x64 版を入れ、IDE とターミナルを開き直します。`dotnet --list-sdks` で確認します。 |
| NuGet の復元に失敗 | 通信状態と NuGet のパッケージソースを確認し、`dotnet restore VootLive.csproj` を再実行します。 |
| ポート 18746 が使用中 | すでに起動している VOOT LIVE のウィンドウを使います。開発版に切り替えるときは先に閉じます。 |
| 画面が真っ白 | WebView2 の導入と `web/index.html` の有無を確認します。起動は `VootLive.exe` から行います。 |

アプリの入口は `Program.cs`、画面は `web/index.html` と `web/style.css`、実況の処理は `web/app.js`、再生と画面選択は `web/playback.js`、読み上げは `web/speech.js` にあります。変更したらソースから再実行してください。
