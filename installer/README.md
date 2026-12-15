# 配布用 ZIP と MSI の作成

Windows x64 で PowerShell 7.3 以降と .NET 10 SDK を使います。コマンドはすべて `VootLive.csproj` のあるフォルダーから実行します。

## 1. ZIP 版

```powershell
.\installer\Build-Zip.ps1
```

`obj/dist/` に `VOOT_Live_win-x64.zip` と `.zip.sha256` を作ります。ビルドしたファイルのうち、[files.txt](files.txt) にあるものだけを格納します。配布物を変更したときはこの一覧も確認します。使用中のアプリフォルダーには個人の設定や相性表が入るため、配布には使いません。

ZIP を新しい場所に展開し、`VOOT_Live/VootLive.exe` から起動を確認します。配信音声の英訳用モデルとステージ俯瞰図は任意の追加データです。どちらも公開版には含めません。

## 2. インストーラー版

WiX と画面用の拡張機能は初回に準備します。

```powershell
dotnet tool install wix --tool-path obj\msi-tools --version 5.0.2
.\obj\msi-tools\wix.exe extension add WixToolset.UI.wixext/5.0.2
```

確認済みの ZIP を使い、同じ内容の MSI を作ります。バージョン番号は `VootLive.csproj` の `Version` を使います。更新時は ZIP を作る前にこの番号を上げ、UpgradeCode は維持します。

```powershell
.\installer\Build-Installer.ps1
```

- 出力は `obj/msi/release-1.1.0/` のように、バージョン別のフォルダーに入ります。MSI と `.msi.sha256` の両方を配布します。
- インストール先は `%LOCALAPPDATA%\Programs\VOOT LIVE` です。ユーザー単位のインストールのため、全ユーザー向けの検査項目 ICE91 のみ除外しています。
- `-TestBuild` を付けると検証専用の `VOOT LIVE InstallerCheck` を作れます。新規インストール、上位版への更新と削除を確認します。編集した4つのCSVとステージ相性表は残ります。
- ZIP 版と MSI 版は未署名です。署名を付ける場合は、署名後の配布物で照合用の SHA-256 を作り直します。

## 3. リリース履歴を残す

1. 更新する版の説明と固定リンクを [README のリリース履歴](../README.md#リリース履歴) に追加します。以前の行は残します。
2. 公開するコミットに `v1.1.0` のような新しいタグを付け、タグごとに GitHub Releases で新しいリリースを作成します。過去のタグと添付ファイルは変更しません。
3. ZIP、MSI とそれぞれの `.sha256` を添付します。最新版のダウンロードリンクが引き続き使えるよう、ZIP の名前は `VOOT_Live_win-x64.zip` にします。
4. 公開後は最新版と旧版の両方をダウンロードし、それぞれの SHA-256 と照合します。

## 4. 同梱するライブラリの表記

`THIRD-PARTY-NOTICES.txt` には NuGet パッケージ内の表記と、次のライセンス文を収録します。依存先の更新時には該当バージョンの表記を確認します。

- [NAudio](https://github.com/naudio/NAudio/blob/4f8889e2bd34c3978a25652c6c172fa1502ccba3/LICENSE)
- [Microsoft.Extensions.AI.Abstractions](https://github.com/dotnet/extensions/blob/7c82ecb60925d76e53b65e290a33bef46f285cae/LICENSE)
- [whisper.cpp](https://github.com/ggml-org/whisper.cpp/blob/f24588a272ae8e23280d9c220536437164e6ed28/LICENSE)
