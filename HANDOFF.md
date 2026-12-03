# 引き継ぎ（2026-12-04）

## 読むもの
1. `SPEC.md`（決定事項はすべてここ。「2026-12-03 決定」とある所が最新）
2. `proto/README.md`（シナリオなし試作の中身・デバッグ・作り直し方）
3. assets リポジトリ（非公開）`demos/manabi-town/`：マップ生成コード（maplib.py・center/north/west/east/south.py）と見本PNG、world5.png（5画面のつながり）

## いまの状態
- シナリオなしの試作 `proto/manabi-town.html` ができた。ユーザーが手ざわりを確認中 → 直してからシナリオを足す方針
- 試作のソース：`proto/src/`（build.py・tpl.html・game.js）。マップは assets の各 .py を `GAME=1` で実行して `/home/claude/town/data/` に書き出し → `python3 src/build.py`
- 問題データ：nochi-jpg/manabi-resource の dist/questions.json（kana）

## 仮・未実装
- 家の壁・床・かまど・料理の絵は仮（料理の絵はユーザーが用意する）。顔アイコンもユーザーが用意
- いちご・たまねぎの育つ絵は使いまわし。ミドリ・サキのドットは未作成
- ふくや（着せかえ）・交易（テキストコード）・セーブ画像書き出し・シナリオは未実装
- 町の人の1話ごとの会話は SPEC に案の表あり（未確認）
- 売り値・コインの量、家具屋・服屋の品ぞろえは未決定

## 進め方の約束
- 返答は日本語。仕様は壁打ち（AskUserQuestionで1問ずつ）で一緒に決めてから実装
- UIは大きさをそろえる・はみ出しを厳しく確認・スクロールバーなし（ページ切りかえ）・もどるボタン位置は固定・絵文字なし
- マップの置き方：物は「なぜそこにあるか」で置く。小物は1画面1〜2か所。同じ物をならべない。となりの画面との境目で物を切らない
- assets リポジトリは非公開のまま。素材そのものを manabi-town（公開）に入れない（埋めこんだゲームHTMLはOK）
- コミットの最後に Co-Authored-By と Claude-Session の行。push は `git -c push.negotiate=true push`
