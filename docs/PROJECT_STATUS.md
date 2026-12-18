# Alan English 專案狀態

### 清理舊檔與第二輪遺留問題（2026-12-18，分支 `chore/remove-unused-files`）

- 刪除確認沒人引用的舊檔：`AddMusic.jsx`、`AddMusicV2.jsx`、`LearningLevel.jsx`、`GetHW.jsx`、`fragment/SearchBar.jsx`、`fragment/BirthdaySelect.jsx`、`fragment/BossChallengeEntry.jsx`，以及只被它們使用的 `SearchBar.scss`、`BossChallengeEntry.scss`。保留：`WordChallenge.jsx`（有伺服器測試）、Boss 對戰 hook／service 鏈（Boss 功能仍在開發）、`AddMusic.scss`（`AddMusicV3` 在用）。
- 修正：從選單按「使用教學」後背景可捲（導覽改用自己的 `ae-tour-scroll-locked` class）；老師單字島班級清單讀取失敗時「重新整理」改為可按並重新讀取；公開首頁手機選單打開時背景仍可捲（本機 375px 模擬時發現，`ShowcaseNavbar` 加上 `MobileOffcanvasScrollGuard`）。
- 驗證：全站 Jest 285 組、2,344 項（1 項原本略過，其餘通過）；`CI=true npm run build` 成功；本機 375px 模擬：公開選單背景鎖定、關閉後回到原位置；單字島輸入法選字按 Enter 不送出、組字結束後 Enter 正常送出。
- 未驗證：登入後頁面（需真實帳號，本機不代為登入）、iPhone Safari 實機。

### 全站除錯第二輪：13 個 bug 修正與整合測試（2026-12-17，分支 `test/full-unit-coverage-round2`；隨本 PR 合併後由 Cloudflare 部署）

- 使用者要求再跑一輪全站除錯。新增 49 個測試檔，包含真的 Redux＋教材卡片＋播放器的整合測試；清單與 bug 詳情見 `docs/testing/unit-test-inventory.md` 第八節。
- 修正：離開登入後頁面再回來播放器自己播、自動下一首後暫停不同步卡片、iPhone 學生設定抽屜背景可捲、補課頁限英文班學生、Esc 關閉使用教學與補課確認視窗、單字島送出中可關視窗與注音選字 Enter、老師單字島快速換班顯示錯班、Boss 預覽靜音後仍有聲音、PDF 擷取重選同檔沒反應、推播設定缺漏顯示英文錯誤、成本提醒錯誤訊息、全站錯誤處理重複；刪除「好友與戰績」死程式碼。
- 只改前端，沒有後端、migration 或資料變更；80% 有效聆聽、noInteraction 規則未改。補課頁的後端 `attendance-manager` 本來就會拒絕非在學英文班學生（只讀確認）。
- 驗證：全站 Jest 285 組、2,341 項（1 項原本略過，其餘通過）；`CI=true npm run build` 成功；`git diff --check` 乾淨；ESLint 零警告。
- 要真機確認：iPhone 學生設定抽屜背景是否不再滑動、注音／拼音輸入法在單字島按 Enter、Boss 預覽音效解鎖與靜音、離開再回登入後頁面不會自己出聲。
- 後續：已於 2026-12-18 清理舊檔並修正使用教學背景捲動（見上方）。

### 全站單元測試盤點與播放器等 19 個 bug 修正（2026-12-11，PR #690 已合併（`7d80c41e`）並上線）

- 使用者回報「按鈕沒反應」「播放器按暫停還在響」。盤點全站並新增 48 個測試檔（播放器、口說錄音、會話、導覽、表單、服務與工具），清單在 `docs/testing/unit-test-inventory.md`。
- 主因：教材卡片的播放／暫停只改 Redux，播放器沒有跟著做；已讓 `Containerfull` 把 `playingStatus` 傳給 `MusicPlayer` 並同步。另修播放器卸載不停聲、播完存紀錄期間離開仍自動播、iPhone 擋播放時狀態錯、曲目缺 id 當掉；以及 TTS 重播、口說／會話麥克風與示範音、導覽捲動鎖、點名頁讀取失敗、建立學生按鈕、倒數 NaN 等，共 19 項（詳見盤點清單第七節）。
- 只改前端，沒有後端、migration 或資料變更。80% 有效聆聽、noInteraction、session 規則未改，原有測試全部通過。
- 驗證：全站 Jest 236 組、1,858 項（1 項原本略過，其餘通過）；`CI=true npm run build` 成功；`git diff --check` 乾淨。
- 上線驗收（2026-12-11）：Cloudflare Workers Build 成功；正式站程式含播放器與點名頁修正；首頁、試上課頁正常。用擁有者 Chrome 的學生測試帳號（Test 2）在正式站實測：卡片暫停真的停、再按從原位置繼續、快速連按、換曲、下方暫停鍵與卡片同步、進單字島自動暫停且回來不自動播、手機全螢幕播放器（以程式觸發）皆正常，主控台無錯誤。
- 未驗證：切換分頁自動暫停（自動化無法模擬）、手機寬度外觀（Chrome 視窗最大化無法縮小）、iPhone Safari 自動播放／鎖定畫面、實機麥克風燈、R2 預簽網址過期續播、safe area。後續項目已在第二輪處理（見上方）。

### 修正 3 項過時測試（2026-12-09，分支 `fix/stale-showcase-notification-tests`）

- 只改測試，網站程式沒動。原因是畫面早已改版、測試還照舊內容找：首頁 #508 把「AI 口說大挑戰」改名「口說大挑戰」並拿掉「完整學習歷程與獎勵」區塊；#521 收掉「好友與戰績」頁，好友通知不再是連結。
- 改為檢查現行首頁標題；通知測試改用作業通知驗證「點通知會開到對的頁面並標示已讀」，另加一項確認好友通知不會連到已收掉的頁面。
- 驗證：`src/components/Pages` 82 組、671 項全部通過。
- 已知未處理：桌機使用者選單仍有「好友與戰績」項目（點了會轉到我的進度），後端仍會送好友通知。

### 學生登入卡 QR 不過期（2026-12-09，PR #687 已合併（`cd5ab023`）；`academy-student-manager` v64 已部署）

- 擁有者決定拿掉學生登入卡 QR code 的 30 天期限（10/30 印的 38 張已於 11/29 過期，學生掃了不能用）。
- 只改 `academy-student-manager` 的 `getActivationRecord`：學生（`role = student`）不檢查 `expires_at`；老師／管理員的啟用連結仍 30 天。新增安全規則：學生在卡片發出後自己改過密碼（`password_changed_at > token.created_at`），舊卡 QR 失效。一次性、重新發卡作廢舊卡維持不變。`expires_at` 欄位仍照寫（必填），沒有 migration。
- 正式資料影響（上線後）：過期未用的 38 張中 36 張恢復可用；2 張（學生已自己改密碼）維持不能用；4 張未過期的不受影響。
- 驗證：`node --test scripts/security-access-handlers.test.mjs` 17 項通過；新測試用舊版程式跑會失敗（確認測得到）。
- 擁有者同意後上線：部署前線上版本與合併前 main 逐檔相同；部署為 v64 後逐檔比對全部相同；`verify_jwt` 仍為 false；不存在的連結回 404、未登入請求回 401；部署後日誌沒有錯誤。尚未用實體過期卡實測（資料庫只存雜湊，需學生實際掃卡）。原規則：合併後從 main 部署 `academy-student-manager`，部署前先比對線上版本、部署後逐檔比對。回復：重新部署前一版。

### 管理首頁精簡版（2026-12-09，PR #685 已合併（`6c1b522c`）並上線；`learning-activity` v56 已部署）

- 擁有者先同意「班級分頁＋學生色塊＋功能分組」，實看後認為太複雜，要求回到第一性原則；再看精簡預覽後同意：首頁只留「功能搜尋框（打字才出結果）、班級分頁、可點的顏色計數篩選、學生色塊」。拿掉統計卡、學生表格、狀態下拉、學生搜尋、色塊／清單切換、重新整理鈕；家長資料改在學生摘要內編輯。
- 燈號沿用後端 `learning-activity` 的狀態（依最後活躍，沒有就最後登入）；色塊小字用同一個時間，避免綠色卻寫「32 天前」。
- 擁有者要求色塊統一顯示中文名（`name` 有人中文、有人英文）：`learning-activity` 的 teacher_dashboard 多讀 `chinese_name, english_name`（只加讀取欄位，沒有寫入、權限範圍不變）；前端用 `chinese_name`，沒有時退回 `name`，所以新前端搭舊後端仍正常（顯示原本名字）。正式資料 E1–E7 共 53 位學生都有中文名。部署前先下載線上 v55，與合併前的 main 逐檔相同（沒有遺漏的線上修改）；從 main 用 CLI 部署為 v56，部署後下載逐檔比對 4 檔全部相同；未登入請求回 401、`verify_jwt` 仍為 false；部署後後端日誌只有 200（與一次刻意的 401）。回復：重新部署 v55 的程式（合併前 main）即可。
- 檔案：`ManagementDashboard.jsx`、`staffDashboardModel.js`、`css/StaffDashboardBoard.scss`（只由管理首頁載入；`ManagementDashboard.scss` 其他頁共用，未改）、`supabase/functions/learning-activity/index.ts`。沒有資料庫修改。
- 驗證：`node --test scripts/security-access-handlers.test.mjs` 16 項通過（新增中文名欄位檢查）；`ManagementDashboard.test.jsx` 8 項通過（新增中文名顯示）（家長提醒、家長 Email 唯讀、週報取消提示、首次填家長、班級與顏色篩選、功能搜尋與老師權限）；ESLint 通過。本機登入管理員後的寬度檢查見 PR 說明。**老師帳號只用自動測試驗證。**
- 上線驗收：Cloudflare Workers Build 成功；正式站的程式已含新首頁與中文名處理；本機（接正式後端）管理員首頁 53 個色塊全部顯示中文名。擁有者的 Chrome 未登入正式站，所以**正式網址的登入後畫面尚未親眼確認**。合併前 `CI=true npm run build` 成功；`src/components/Pages` 測試 670 項中 3 項失敗（`Showcase`、`StudentNotifications`；已於同日修正，見下方）。
- 同日查明：批次建立的登入卡 QR code 有效 30 天、只能用一次、重新發卡會讓舊卡失效。10/30 印的 38 張已於 11/29 全部過期（其中 2 位已用臨時密碼登入並改過密碼）。
- 下一步（第二步，要改後端，需擁有者同意）：學生掃到過期卡時的提示改清楚；管理首頁標出「登入卡快過期／已過期」的學生。

### 單字島（2026-11-14，分支 `feature/word-island`；程式與測試完成、**尚未部署、尚未開 PR**）

- 來源：擁有者想做類似 PaGamO 的佔領地盤遊戲，限縮成最小版：看中文拼英文、答對佔領一格、整座島佔滿解鎖下一座；給所有學生；一次只顯示一座島（不顯示島的清單）。
- 擁有者決定：冷卻「隔天」（台北時間）；在單字大挑戰學會的字自動佔領對應格子；佔領過的字再答錯不取消、只標「待複習」；每格只答一次；與單字大挑戰共用每天 60 輪；會員過期維持本機模式；部署 Edge Function 前要再取得同意。
- 後端：只改 `word-challenge` Edge Function（`_shared/word-challenge-handler.ts` 新增 `island_summary`／`island_start`、`answer` 加冷卻檢查；新增 `_shared/word-challenge-island.ts`）。**沒有 migration**。部署時 Function 要多帶 `word-challenge-island.ts`，部署後立刻逐檔比對。回復：把 `word-challenge` 重新部署成 main 上的版本。
- 畫面（擁有者 2026-11-14 同意）：年級下方「我的島嶼」小卡片列（全佔領／進行中／鎖頭，點開放的跳轉；只顯示目前年級，不另外查其他年級）；寬度 400px 以下格子改 3 欄、字 16px。
- 畫面（擁有者 2026-11-15/16 決定）：PaGamO 式——海上 16 塊六角地塊拼成一座島，答對一題浮出一塊；不做搶地。**畫面平常完全靜止**（擁有者看了會暈：不做漂浮、水流、樹搖、飄落物），只在操作那一刻播動畫（地塊浮出、升級、徽章）。素材全由 ChatGPT 生成放在 `public/island-art/`（約 2.3MB，載入時才下載）：20 塊一般地塊＋20 塊節日地塊、4 張融合島圖（約 1400px 寬）、5 個徽章；`WordIslandMap.jsx` 是地圖、融合島、翻開地塊、小雲、徽章元件；`utils/wordIslandSkins.js` 管主題與圖。網址 `?skin=christmas` 強制預覽。
- 升級（擁有者 2026-11-16 決定，推翻 11-15 的三級版）：**兩段式**（剛佔領→繁榮），隔天再答對就升級，每塊每天一次、不倒退、**沒有每日上限**（最快第 2 天完全升級）；全部升級換「完全升級」皇冠與融合島。新 migration `20261115100000_word_island_upgrade_v1.sql`（新增 `upgrade_level`（0–1）、`last_upgraded_on` 兩欄與 `upgrade_word_island_tile_v1` 函式，**尚未套用到正式資料庫**，套用需擁有者同意）；`island_summary` 另回 `level`、`can_upgrade`、`can_practice`、`stale`、`level_sum`、`maxed`、`needs_review`、`completed_at`、`upgrades_today`；`island_start` 多一個 `practice: true`（升滿的島可練習任何一格，不改變升級狀態）。
- 節日限定島：島佔滿當天若是節日，永遠是該節日造型（用 `completed_at` 判斷）；中秋節地塊圖尚未製作。四種一般主題有融合島圖，**節日島沒有融合圖**（升滿時維持地塊畫面、直接可練習；之後可再請 ChatGPT 補）。
- 前端：`WordIsland.jsx`／`.scss`、`utils/wordIsland.js`、`wordChallengeService.js` 加兩個函式、`WordChallenge.jsx` 顯示「剛看過答案」提示、`App.jsx` 加 `/word-island`（公開、本機）與 `/student/word-island`。
- 小雲提醒（擁有者 2026-11-16 決定）：整座島升滿後 7 天沒碰（答對或答錯）→ `needs_review`，標出最久沒碰的 3 格（`stale`）；規則在 `word-challenge-island.ts` 與 `utils/wordIsland.js`，一致性測試保護。**不需要新資料表**（用既有的 `last_correct_at`／`last_missed_at`）。
- 驗證：Edge 處理程式＋真實 PostgreSQL（PGlite）13 項（含舊漏洞回歸、隔天重開、島的解鎖、兩段式升級、無每日上限、資料庫直接呼叫也擋第二級、升滿練習與小雲）；前後端一致性 6 項；畫面 27 項（單字島 20、造型 7）；ESLint 乾淨。尚未做：用真實瀏覽器看過各種寬度（只看過約 280／412／800 寬的幾個畫面）、動畫實際播放順不順（驗證用的瀏覽器關閉了動畫）。
- 尚未驗證：Edge Function 尚未部署，伺服器模式沒有真實連線測過；正式資料庫是否已有靠舊漏洞產生的「已學會」紀錄沒查（目前只有 Test 2 是伺服器模式，影響應該很小）；在校生 `is_active` 是否一定為 true 沒核對；未用 iPhone 實機測。
- XP（2026-11-16）：新 migration `20261116100000_word_island_xp_v1.sql`（`award_word_island_xp_v1`：佔領 +2、升級 +3、每天最多 30、`source_type='word_island'`、只給單題回合），`answer` 回 `xp`（含等級與進度條前後百分比），畫面 `XpGain` 面板；**migration 尚未套用、Edge 尚未重新部署**。後端 20 項測試通過、畫面 31 項通過、ESLint 乾淨。
- 待做：取得部署同意後部署並比對；入口（「大挑戰」頁加單字島卡片、導覽）尚未加；單字島 XP、分開計每日輪數、開放全部學生（`WORD_CHALLENGE_SERVER_ALL`）都是之後各自要擁有者同意的後續。

### 排行榜列美化（2026-11-14，分支 `feature/leaderboard-row-polish`；程式完成、**尚未合併、`gamification` 尚未重新部署**）

- 擁有者看了手機畫面：名字太小、「Alan English · Lv.1」沒意義、「○」太小。改：名字 19px／17px、Lv 與班級改成垂直置中的標籤、遮罩改全形「〇」（U+3007，只改 `_shared/gamification-leaderboard.ts`，需重新部署 `gamification`）。測試字串同步更新。
- 前後端混用：新前端搭舊後端只是遮罩符號仍為「○」，無其他影響。

### 排行榜改顯示遮罩真名（2026-11-14，分支 `feature/leaderboard-masked-names`；程式完成、**尚未合併、後端尚未部署**）

- 來源：擁有者希望排行榜顯示真名但中間遮「〇」，且頭貼不能被不雅暱稱操控（如「性愛」→「性」）。擁有者決定：永遠一個〇；暱稱留作姓名下小字；頭貼＝系統預設頭像，沒有就通用小人；自己那列也遮罩加「· 你」；老師／管理員看完整真名。
- 後端：`_shared/gamification-leaderboard.ts` 新增 `leaderboardNameSource`／`maskLeaderboardName`，`shapeLeaderboardRow` 學生一律只回遮罩名；`gamification/index.ts` 另查 `students` 的 `chinese_name,english_name,name`，他人頭像只在系統預設路徑時回傳；`learning-progress` 的 leaderboard action 改回 410（前端早已無人呼叫）並刪除其舊遮罩副本與 `getLeaderboard`。**無 migration。**
- 前端：`LearningLeaderboard.jsx` 刪除取字頭貼、改通用圖示、名字用 `display_name`、暱稱小字；快取鍵改 `leaderboard-v2:`（舊快取不再被讀到）；`useStudentWarmup.js` 同步。
- 驗證：`node --experimental-strip-types --test scripts/security-access-handlers.test.mjs scripts/gamification-leaderboard-scope.test.mjs`（含：學生回應全文不含任何完整真名、遮罩規則表、410）；`LearningLeaderboard.test.jsx`＋`useStudentWarmup.test.jsx`。
- 部署前必須取得擁有者同意：`gamification`（含 `_shared`）與 `learning-progress`；部署前先下載線上版與 main 比對，部署後逐檔比對。回復：revert 後重新部署前一版；沒有寫入任何資料。前後端新舊混用相容。
- 擁有者追加（2026-11-14）：暱稱保留顯示，但設定時要過濾不雅字。新增 `_shared/nickname-moderation.ts`（`student-social` 改用；原清單加簡體、拼音、注音、「性感」「屎」「尿」等，並檢查「數字剝除」「數字轉字母」變體，白名單避免誤擋「體操王」）；排行榜對他人隱藏不過關的舊暱稱。測試 `scripts/nickname-moderation.test.mjs`（已加進 `test:security-handlers`）。**`student-social` 也需一併部署**（共三支：`gamification`、`learning-progress`、`student-social`）。
- 舊暱稱提醒（擁有者選擇「頁面頂端提示」，不送通知、不動正式資料）：`gamification` summary 與 `student-social` nickname_settings 回傳 `nickname_needs_change`；該狀態下 `update_nickname` 略過 7 天限制；新元件 `NicknameChangeNotice` 顯示在排行榜與設定頁；前端 `utils/nicknameValidation.js` 改為與共用過濾同一份詞表（測試比對兩份清單一致）。
- 既有失敗（與本批無關、main 上就失敗）：`scripts/student-social-contract.test.mjs`「verifies Firebase and rechecks active platform access」。
- 已知（不在本批）：①暱稱過濾仍是詞表，無法保證擋住所有創意拼法；②網購／試用者註冊的姓名沒有用字檢查且可重複 `complete_signup` 改名，頭貼已不受影響但遮罩名首尾字仍可被填成不雅字；③老師可指定任何班級的排行榜、後端 leaderboard 未檢查會員資格。

### 家長一鍵取消每週週報（2026-11-14，分支 `feature/guardian-weekly-unsubscribe`、PR #667；資料庫與後端已部署，前端待合併）

- 前一批「週報單字累計」（PR #666）已合併並部署：`weekly-report` v54 逐檔比對相同；`guardian-email` 後續更新為 v63（含本批）。
- 本批：週報信最下方有取消連結；點開先確認、按按鈕才取消；取消後批次與單封寄送都跳過；管理首頁可看到並重新開啟。設計細節見 `PROJECT_LOGIC.md`。
- 已部署（擁有者逐步同意）：migration `20261113100000_guardian_weekly_unsubscribe`（先在正式庫強制回滾試跑）；密鑰 `GUARDIAN_UNSUBSCRIBE_SECRET`（擁有者自建）；`guardian-weekly-unsubscribe` v2、`guardian-email` v63。未改 `learning-activity`、`weekly-report`。
- 驗證：Node 測試 27 項（簽章、migration 在記憶體 PostgreSQL 實跑、接線）；畫面測試；ESLint；部署後黑箱：假連結一律 `invalid`、管理入口無登入 401、偽造 token 401、`guardian-email` 無授權 401／排程 403。
- 尚未驗證：用真實家長信的簽章連結走完整流程（需要寄出真實信件或取得密鑰，皆未做）；`guardian-email` 這次部署沒有做逐位元比對（手抄；已把原始碼中一行 `!x.includes()` 改成與線上相同的 `x.includes() === false`）。
- 待做：合併 #667 前端（取消確認頁、管理首頁提示）並等 Cloudflare 建置；之後用測試學生走一次完整流程。
- 已知：未設定密鑰時信裡不放取消連結；家長自動寄送目前仍是關閉的，請勿開啟。老師手動複製家長文字不會因取消而擋下。

### 連續學習天數與徽章（2026-11-12，分支 `feature/streak-badges`、PR #665；前端尚未合併，後端 get-dashboard-stats 已部署）

- 來源：擁有者想做連續天數徽章；之前網站只有「連續答對幾次」，沒有連續學習天數。擁有者決定：聽力／口說（單字大挑戰等其後端上線再加）任一個算一天、每週 1 次免死金牌、徽章只當榮譽（不送 AE Points）、徽章數字固定為里程碑 3、7、14、30、60、100、180、365。
- 後端：`supabase/functions/_shared/learning-streak.ts`（純計算）＋ `get-dashboard-stats` 多回傳 `streak`（`current`、`longest`、`today_done`、本週 7 天狀態）；讀 `student_listening_daily` 與 `speaking_daily_question_completions`，最多回看約 430 天；讀取失敗只記 log，不影響原本統計。沒有 migration。
- 前端：`LearningStreakCard.jsx`＋`css/LearningStreakCard.scss`＋`utils/learningStreakBadges.js`，放在「我的進度」最上方的進度卡之前；8 枚徽章圖在 `components/assets/streak-badges/`。
- 驗證：`node --experimental-strip-types --test scripts/learning-streak.test.mjs`（12 項）；`LearningStreakCard.test.jsx`＋`StudentProgressOverview.test.jsx` 24 項；1280／768／412／360 靜態版面無橫向溢出。
- 部署紀錄（擁有者 2026-11-12 同意）：部署前先下載線上版，與 main 比對只差結尾換行；部署後線上檔與分支逐檔 md5 一致（`index.ts`、`_shared/learning-streak.ts`），未登入／錯誤登入回 401。
- 尚未驗證：實際學生資料（沒有用學生帳號登入實測）；老師／管理員不顯示（後端只允許 student）；iPhone 實機。
- 已知限制：歷史最長只看近約 14 個月；單字大挑戰尚未計入連續天數；徽章不另存資料庫，因此靠歷史資料重算。

### 單字大挑戰第一階段（2026-11-11，PR #662 已合併上線；2026-11-12 PR #663 入口與快捷按鈕已合併上線；伺服器版 PR #664 見下方）

- 來源：擁有者想把國小會用到的單字做成「單字大挑戰」，依年級分難度、每個人都能挑戰，題型是聽發音或看中文拼出英文。之前文件裡沒有這個計畫（只有 Workbook 1 口說 Boss 關的想法，與此無關）。
- 擁有者決定（2026-11-11）：①教育部基本 1,200 字、自動分一～六年級；②訪客可以玩、不存紀錄；③學生之後要存紀錄＋給少量 XP（需 migration，屆時再問）；④中文意思用兩本辭典自動比對，不逐字審；⑤**不用發音**：拿掉聽發音題型，只留看中文拼字，也不做 Leda 單字音檔（因此只出有可靠中文的 672 字）。
- 字庫：`scripts/word-challenge/build-word-bank.mjs`＋`word-bank-lib.mjs`，來源檔放 `scripts/word-challenge/source/`（課綱表一字表、表三第 1–33 類主題、中文排除清單）。辭典檔（ECDICT MIT、CC-CEDICT CC BY-SA 4.0、CMUdict BSD）不進 repo，用參數指定路徑。產出 `src/data/wordChallenge/wordBank.v1.json`（約 150 KB，每字一行），兩次產生完全相同。結果：1,200 字、每級 200 字；可出看中文題 672 字（各級 112／117／125／123／106／89）；同音字 14 組（29 個字）。
- 分級調整過程：只用常見度會把 tiger、orange、hungry 排到第 6 級，改加入課綱表三「生活主題」分類（不在主題的字較難）。年齡習得資料（Kuperman AoA）因授權為 CC BY-NC 不能商用，沒有採用。
- 中文調整過程：第一版自動比對 1,042 字，但有「蝦米（what）」「囝仔（child）」「罐頭（can）」這類用語或非主要意思；改為只取兩邊主要意思、拿掉台灣方言標記詞，再用排除清單拿掉 69 個多義字與 15 個大陸用語，剩 672 字。
- 前端：`WordChallenge.jsx`（`variant` = public／app）、`css/WordChallenge.scss`、`utils/wordChallengeAnswer.js`（判斷規則；audio 模式保留但畫面不用）、`services/wordChallengeBank.js`、`services/wordChallengeLocalProgress.js`（localStorage，讀寫包 try/catch）。路由 `/word-challenge`（公開）與 `/student/word-challenge`（student／teacher／admin，不需有效會員）；`Containerfull` 在該頁暫停並隱藏教材播放器；作答時手機隱藏底部導覽；`StudentProgressOverview` 最下面加入口連結。手冊 v4.90、`PROJECT_LOGIC.md` 新增一節。
- 驗證：`npm run test:word-challenge`（node 8 項）；`wordChallengeAnswer.test.js`＋`WordChallenge.test.jsx` 14 項通過（含「裝置有語音也絕不念出」）；`StudentProgressOverview` 測試通過；本機 3000 實際玩過答對／答錯／看答案／成績頁；1280／768／412／360 無橫向溢出，360px 下 junior high school、department store 等長字字母格一行放得下。
- 改版外觀（擁有者看過預覽後同意，不要星星）：深藍標題區＋字母方塊裝飾；等級卡顏色編號、「已會 x/y 字」進度條與最佳分；作答 10 顆對錯圓點、題目卡＋方塊字母格（超過 12 格的片語以單字換行，最小 14px）；答對／答錯彈出卡片；成績圓環。只改 `WordChallenge.jsx`／`.scss`，判斷規則與存檔格式不變。1280／768／412／360 無橫向溢出，Console 無錯誤；31 項相關 jest 通過。
- 大挑戰入口（擁有者 2026-11-11 要求「把大挑戰整合在一起」，看過兩種做法後選「新的大挑戰頁」）：學生導覽的「口說大挑戰」改成不上鎖的「大挑戰」（`StudentNavbar.jsx`），連到新頁 `/student/challenges`（`StudentChallenges.jsx`／`.scss`，student／teacher／admin，不加 `requiresActiveMembership`）。頁面兩張卡：口說（沒有口說方案顯示鎖頭說明＋會員與功能連結，原本導覽上的鎖住視窗移除；進度沿用「我的進度」同一份 `speaking:catalog` 快取，只顯示正在練的那本）、單字（localStorage 已會字數）。「大挑戰」在 `/student/challenges`、`/student/speaking-challenges`、`/student/word-challenge` 都會亮。老師／管理員教材選單加「單字大挑戰預覽」；使用教學「大挑戰」一步改寫。後端權限不變：口說路由與 Edge Function 仍檢查方案。
- 驗證（大挑戰入口）：`MainNavbar.test.jsx`、`StudentChallenges.test.jsx`（4 項）等 7 個測試檔 70 項通過；本機用登入的學生測試帳號實測 360／412／768／1280：無橫向溢出、下方 4 顆一行、上方「大挑戰」亮、兩張卡片都點得進去。
- 未驗證：iPhone Safari 鍵盤實機；沒有口說方案的真實學生帳號（只有元件測試）。
- 第二批（2026-11-12，PR #663 開著、建置通過、未合併）：公開首頁導覽與頁尾加「單字大挑戰」、大挑戰頁「有 N 個字要複習」、電腦版漢堡、我的進度三個圓角快捷按鈕。
- 第三批（PR #664；資料庫與後端已部署、只對 Test 2 開放，畫面程式合併前其他學生看不到）：單字成績存到帳號＋XP。新檔：`supabase/migrations/20261111100000_word_challenge_server_v1.sql`、`supabase/functions/word-challenge/index.ts`、`_shared/word-challenge-{handler,answer,round}.ts`＋產生的 `word-challenge-bank.generated.ts`（由 `scripts/word-challenge/generate-server-bank.mjs` 產生）、`src/services/wordChallengeService.js`、`WordChallenge.jsx` 伺服器模式。測試：`npm run test:word-challenge`（含 answer-parity 10 項）、`scripts/word-challenge-sql.test.mjs`（PGlite，14 項，需 `PGLITE_MODULE`）、`scripts/word-challenge-handler.test.mjs`（PGlite 端到端，6 項）、`WordChallenge.test.jsx`＋`WordChallengeServer.test.jsx` 共 11 項。
- 資安審查（2026-11-12，子代理唯讀）：資料庫與 Edge 沒有權限漏洞；已修：前端 12 秒逾時、結算失敗重試與「再結算一次」、連點鎖、migration 包 begin／commit 與 lock_timeout 5s、XP 期限改看最後作答時間、XP 只給「第一次學會」的新字（答案在前端 bundle 的防刷對策，擁有者決定）。審查沒能在其環境跑 PGlite 測試，SQL 以讀碼驗證；我方測試用 PGlite 跑過。
- **2026-11-12 擁有者同意後已套用 migration 到正式資料庫**（專案只有這一個資料庫，沒有隔離測試專案）：先在正式資料庫以「整份執行後故意丟錯誤還原」試跑（Postgres 17，3 表／6 函式／RLS／權限都通過，還原後確認無殘留），再用 `apply_migration` 套用（名稱 `word_challenge_server_v1`）。套用後驗證：3 張新表皆 RLS 開啟且空、6 個函式存在、anon／authenticated 無權限只有 service_role、`student_feature_rollouts_key_check` 名單多了 `word_challenge_server_v1`、既有 51 筆開關資料不變、XP 帳本無 `word_challenge` 紀錄。學生端無任何變化。**尚未部署 Edge Function、尚未開放。**
- **2026-11-13 擁有者同意後已部署 Edge Function `word-challenge`**（版本 1、`verify_jwt=false`、8 檔：index.ts＋`_shared` 的 effective-access／membership-pricing／firebase-auth／word-challenge-handler／-answer／-round／-bank.generated），部署後立刻把線上檔案抓回來與原始碼逐字比對，8 檔完全一致；外部測試：無登入 401、假 token 401、OPTIONS 200、GET 405。
- **2026-11-13 擁有者指定 Test 2（students.id=35，academy_student）後，已新增 `student_feature_rollouts(35, 'word_challenge_server_v1', enabled=true)`**；全站此開關只有這一筆。關閉方式：把該列 `enabled` 改 false（或刪除），該帳號立刻退回本機模式。`WORD_CHALLENGE_SERVER_ALL` 尚未設定，是否全面開放由擁有者之後決定。
- 仍需擁有者同意：合併 PR #664（畫面）、之後是否全面開放。（以下為部署前的原始待辦說明：）①套用 migration（含 rollout key 清單多一項）；②部署 `word-challenge` Edge Function，部署後立刻比對雲端與本機檔案；③先只對測試學生逐一開放，再決定是否設定 `WORD_CHALLENGE_SERVER_ALL`。回復：關掉 rollout／secret 即回本機模式，表與函式留著不影響既有功能。
- 已知待辦：週報會拼字數；`npm run test:edge-syntax` 在 Node 24 上連既有第一個檔案都無法通過（`--check` 不處理 TypeScript），與本批無關；公開首頁 `Showcase.test.jsx` 有 2 項舊失敗（找不到「AI 口說大挑戰」標題）。
- 下一步（各需擁有者同意）：公開首頁入口；additive migration 存成績與 XP。Leda 音檔計畫已取消。

### 「重新發登入卡」附新的臨時密碼，並可下載貼紙（2026-11-10，分支 `feat/reissue-card-sticker-temp-password`；尚未合併、**後端尚未部署**）

- 來源：擁有者問「已經產生的學生帳號怎麼匯出成單張貼紙」。原本的開通碼與復原碼只存雜湊、無法再取回，只能重新發卡；擁有者選擇「連臨時密碼一起補上」，讓貼紙和批次的一模一樣。
- 後端（`academy-student-manager` 的 `reissueStudentLoginCard`，只限尚未開通的帳號）：建立新卡後產生新的臨時密碼（`Ae-XXXX-XXXX`，同批次格式），**先改 Firebase 密碼（舊臨時密碼與舊登入失效），再把 `temporary_password_issued_at` 記成改密碼時間＋2 秒**並設 `must_change_password=true`（避免把這次設定誤判成學生已改密碼）；回傳 `temporary_password` 與中英文姓名。臨時密碼不寫 log。無資料庫結構變更。
- 前端：`AccountManagement.jsx` 新卡畫面顯示臨時密碼，並放入共用的 `StudentLoginCardDownloads`（按鈕沿用 `management-edit-button`）；元件樣式從 `Signup.scss` 搬到 `fragment/css/StudentLoginCardDownloads.scss`，兩頁共用；列印時隱藏下載區塊。手冊 v4.85。
- 驗證：新增 `scripts/reissue-login-card-temp-password-contract.test.mjs`（已確認舊程式會失敗）；`AccountManagement`、`StudentLoginCardDownloads` 測試 26 項通過；`deno check` 無錯誤；新卡畫面在 1280／768／412／360 無溢出。
- 部署順序：先部署 `academy-student-manager`，再合併前端（前端在舊後端下只是沒有臨時密碼那一行，不會壞）。回復：重新部署前一版後端。
- 未驗證：後端未在正式環境執行；實際按一次重新發卡、用新的臨時密碼或 QR Code 開通，需部署後用測試帳號確認。
### 單一學生建立頁可下載貼紙登入卡，並可選起始格（2026-11-10，分支 `feat/single-student-login-card-sticker`；尚未合併）

- 來源：擁有者想把單一學生建立成功的畫面（`/teacher/accounts/create`，`Signup.jsx`）也變成和批次匯入一樣的貼紙。
- 改動：①新元件 `StudentLoginCardDownloads.jsx`：把單一學生的建立結果包成和批次相同的資料，呼叫既有的 PDF／Word 貼紙產生器；「放在第幾格」下拉（1～12），下載後自動指向下一格並存在 sessionStorage（讀寫都包 try/catch，存不了就從第 1 格）。②`academyStudentLoginCards.js` 新增 `LOGIN_CARDS_PER_PAGE`、`normalizeStartSlot`。③PDF／Word 產生器加可選參數 `{ startSlot }`，前面用空格佔位；不傳時行為與原本完全相同（批次匯入不受影響）。④`Signup.jsx` 在成功畫面放入新元件，下載成功即視為已保存。⑤`Signup.scss` 樣式（手機寬度改成整排滿寬，列印時隱藏）。⑥手冊 v4.84。
- 驗證：新增元件測試 4 項、PDF 起始格 2 項、Word 起始格 1 項，加上批次匯入頁共 14 項通過；用真實 PDF 產生器在 Chrome 實際產生第 1／5／12 格的 PDF 並轉成圖片，位置正確（第 5 格在第 3 排左邊、第 12 格在右下）；新區塊在 1280／768／412／360 無橫向溢出。
- 未驗證：正式站實際畫面；Word 檔沒有在 Word 裡打開看（只檢查檔案內容與頁數）；實際列印到貼紙紙上的對位。
### 我的進度三張進度卡、名稱統一與幾處提示（2026-11-06，分支 `feature/student-progress-page-and-copy`，PR #654）

- 來源：擁有者走完學生流程後挑出的 5 個體驗問題（名稱、我的進度、10/10 說明、作業空狀態、已登入首頁），並確認預覽圖。
- 改動：①`StudentProgressOverview.jsx`／`StudentSettings.scss`：列表列改成作業、口說、聽力三張進度卡（`ProgressCard`），每週報告與排行榜縮成小連結；口說卡只放一本（做到一半 → 第一本未完成）並依地圖順序（入門準備 → 教材 → 主題）算下一關，頁碼用 `source_pages`、沒有就用標題（去掉開頭編號）；聽力卡用既有 `get-dashboard-stats` 的 `total_count`（`students.total_time_played`，每次有效聆聽 +1，已部署，**不需要改後端或資料庫**）。②`StudentNavbar.jsx`、`GuidedTour.jsx`、`MainNavbar.test.jsx`：導覽「冒險」→「口說大挑戰」。③`TextbookSpeakingChallenge.jsx`：右上角顯示「今天 N / M 輪」。④`StudentAssignments.jsx`：空狀態文字與按鈕（去聽教材，連到 `/student/books`）。⑤新檔 `ShowcaseSignedInBar.jsx`＋`Showcase.jsx`／`Showcase.scss`：已登入者看公開首頁時頂端提示條；沒有導向，公開首頁對未登入者完全不變。
- 驗證：`StudentProgressOverview` 14 項（改寫 6、新增 4）、`ShowcaseSignedInBar` 3 項、`MainNavbar` 32 項、`StudentAssignments`／`FlowGuidance` 通過；ESLint 無錯；用測試帳號（學生 35）在桌機看過進度頁、作業頁、口說頁、公開首頁。
- 取捨：①聽力卡只放累計次數，「熟練 N 首」需要跨書統計（要改後端），先不做。②作業卡與上方「接下來：作業」大卡資訊有部分重複，保留是因為大卡是「下一步動作」、卡片是「整體進度」。③公開首頁選擇加提示條而不是自動導向，因為首頁同時是招生頁，老師與管理員也需要看。
- 已知：`Showcase.test.jsx` 有 2 項（找不到標題「AI 口說大挑戰」）在這次改動之前就失敗，與本次無關，未處理。`MainNavbar` 測試在電腦忙時會超過 5 秒預設時限（放寬時限後全過）。
- 手機寬度：用測試帳號在 360／390／412px 的框裡看過進度頁、教材列表（口說按鈕全寬）、公開首頁，導覽「口說大挑戰」放得下；首頁提示條原本被手機導覽列（實際高約 93px，logo 與按鈕會換行）蓋住，改成量導覽列實際高度後正常。
- 作業卡：測試帳號沒有作業，改在 390px 的框裡攔截請求塞入假作業資料（沒有動任何正式資料，快取已清除）看過「進行中 2 份、1/3 進度條、到期日」與「都完成了 1/1」；看的過程發現同時有進行中與遲交時遲交被到期日蓋住，已改成遲交優先（「N 份遲交」標紅）並補測試。
- 未驗證：iPhone 實機；「目前沒有作業」以外的真實作業資料（只有假資料與單元測試）；

### 音檔長度補齊（2026-11-06，擁有者同意後寫入正式資料庫）

- 來源：963 首啟用音檔中有 950 首 `duration_seconds` 為 NULL，record-play 只能採用瀏覽器回報的長度。
- 量測方式：
  - 以管理員身分透過 `content-access` 取得短效網址，瀏覽器只讀 metadata（`preload=metadata`），不播放、不計次。
  - 量了兩次，963 筆的 SHA-256 前 16 碼都是 `4c72d0b5ca642826`，總和都是 71021.23 秒。
  - 原有 13 首的舊值與新量測只差 0.03～0.04 秒。
- 寫入：只更新 NULL 的列，共 950 列。寫入後啟用音檔沒有 NULL，最短 18.26 秒、最長 442.42 秒，都高於 record-play 的 15 秒下限。
- 回復：把這 950 個 id 的 `duration_seconds` 設回 null。清單在本機 scratchpad 的 `durations/updated-ids.txt`，不在 repo。
- 影響：record-play 改用伺服器存的長度。之後新增的音檔仍不會自動寫入長度（music-admin 上傳流程不寫此欄位），需要另外處理。
- 已驗證：資料庫數值。未驗證：寫入後用學生帳號實際播放計次。

### 聽滿 30 次後的「去挑戰口說」入口（2026-11-05，分支 `feature/speaking-entry-after-mastery`；尚未合併）

- 來源：擁有者要求「聽力次數達到之後，旁邊跳出可以去挑戰口說大挑戰的按鈕」。
- 改動：①`MusicCard.jsx`／`MusicCard.scss`：自主聽力列達熟練（`hasReachedListeningMastery`）且非作業音檔時，顯示黃色連結「去挑戰口說」；手機（≤520px）改成第二行全寬。連結帶 `speakingFocusPage`（書本 id＋頁碼）進 `/student/speaking-challenges/book/book-{id}`。②`TextbookSpeakingChallenge.jsx`：地圖依 `speakingFocusPage` 對準同一頁關卡，**只在該關已解鎖時**；未解鎖就維持原本對準「下一個目標」（避免把孩子帶進鎖住的關卡）。③`MusicPlayer.jsx`＋新檔 `SpeakingChallengeNudge.jsx`＋`FooterPlayer.scss`：播放器聽完一次且熟練後，左上方跳出同樣提示（可關閉）。
- 驗證：`MusicCard` 測試 15 項通過（新增 5 項：滿 30 才出現與連結位置、29 次不出現、讀取中不出現、作業音檔不出現、無 Router 不壞）；口說流程與列表相關測試共 86 項通過；用測試帳號（學生 35）在桌機實測：口說未解鎖時按鈕改帶到下一個目標。
- 取捨：連結只到「那一本書的地圖」並對準關卡，不直接開始遊戲，以保留簡單／挑戰模式選擇與解鎖規則。
- 另外實測：測試帳號實際播放 P22（靜音）到 87% 有效聆聽時，播放器左上方出現「聽熟了！去挑戰口說大挑戰」；手機 360／390／412px 看過教材列表的全寬按鈕。播放過程讓測試帳號多了 1 次有效聆聽（P22 已達上限 30，累計 +1）。
- 未驗證：該頁關卡已解鎖時的對準（沒有可解鎖的帳號可實測）；播放器提示在手機寬度的實際畫面；iPhone 實機。
- 資料：為了看畫面，已把測試帳號（學生 35）的 Workbook 1 P22 次數手動改為 30（`student_track_progress`、`student_track_mastery`），原值 3 與 1。

### 後台寄信紀錄、等級設定頁與會員提醒排程錯誤（2026-11-06，PR #658 已合併 `ab553eda`；3 個函式已部署）

- 部署：guardian-email、learning-progress、notification-manager 從 main 用 CLI 部署。部署前後都逐檔比對，與 main 一致；未登入請求回 401。learning-progress 部署前用的是 8 月版 `_shared/effective-access.ts`，這次一併更新為 main 版本。
- 已驗收：以管理員帳號在正式站開等級設定頁，資料正常顯示、沒有錯誤提示；後台頁面讀取 guardian-email 狀態回 200。

- 來源：正式站完整測試時，從 function logs 找到下列錯誤，都是原本就有的。
- `guardian-email`：讀取寄信狀態時，`notification_logs → students` 有兩條外鍵（`student_id`、`created_by_account_id`），PostgREST 回 PGRST201。修法：指定 `students!notification_logs_student_id_fkey`。
- `learning-progress`：等級設定頁顯示「學習等級服務暫時無法使用」。原因是 `students → student_level_progress` 有兩條外鍵（`student_id`、`updated_by`），同樣回 PGRST201。修法：指定 `student_level_progress!student_level_progress_student_id_fkey`。
- `notification-manager`：會員到期提醒排程至少從 2026-11-05 起每小時都回 500。
  - 日誌只寫 unknown，因為資料庫錯誤不是 Error 物件。
  - 已確認一個會發生的錯誤：`student_notifications` 的唯一索引有條件（`WHERE event_key IS NOT NULL`），`upsert(onConflict: "student_id,event_key")` 會回 42P10。已用 EXPLAIN 在正式庫重現。改成 insert，並把重複（23505）視為已送達。
  - 但目前沒有到期事件，所以這不是每小時失敗的原因。真正原因要等部署後，看新日誌的錯誤代碼。
- 驗證：三個函式的 `deno check` 都沒有錯誤；`git diff --check` 通過。
- 會員提醒排程：部署後的新日誌（2026-11-06 07:05Z）顯示真正原因是 `42703 column guardian_email_settings.reply_to_email does not exist`。資料庫欄位叫 `reply_to`，其他 5 個寄信程式都寫對，只有 notification-manager 寫錯。修正在分支 `docs/backfill-and-embed-deploy`。
- 未處理：`stripe-webhook/index.ts:149` 也有同樣的 onConflict 寫法。付款目前暫停販售，屬於付款高風險範圍，沒有改。

### 點選音檔不計次、防掛機失效修正（2026-11-06，分支 `fix/listening-session-start`；尚未合併）

- 來源：
  - 用測試學生帳號在正式站實測。點 P22 有建立聆聽工作階段，P24 自動接下一首也有；但從清單點選的 P23、P26、P27 都沒有送出 record-play start。P23 完整聽完卻沒有算到。
  - function logs 與 `listening_coverage_sessions` 都確認了這個現象。
- 根因：
  - react-h5-audio-player 換 src 時，會在 componentDidUpdate 呼叫 `play()`。
  - 新曲目的 play 事件可能比 MusicPlayer `[trackId]` 的 reset effect 早到，reset 又把 `hasPlaybackStartedRef` 改回 false，之後不會再有 play 事件。
  - jsdom 測試已重現；真實瀏覽器裡兩者的先後順序沒有量測。
- 改動（`MusicPlayer.jsx`）：
  - ①`handleListen` 在真的播放中，且通過分頁可見、注意力檢查等與 `handlePlay` 相同的條件時，標記已開始播放，讓 session 能建立。
  - ②單曲重複時標記為自動播放。
  - ③自然結束先觸發的 pause（`audio.ended`）不清空 noInteraction 計數。
  - ④播放器上的點擊、按鍵、觸控都算真人操作，會重設計數。
  - 後端、80% 門檻、加速檢查都沒有改。
- 測試：MusicPlayer 與 listeningCoverage 共 4 個 suite、28 項通過。新增 `MusicPlayer.sessionStart.test.jsx`（7 項），在舊程式上有 3 項失敗。防掛機測試原本的 helper 把 pause 和 ended 放在同一個 act，沒有真的重現 bug，已改成分兩個 act。
- 未驗證：真實瀏覽器（含 iOS Safari）的事件順序。上線後要用測試學生點 2～3 首，查 `listening_coverage_sessions`。

### 學生開放前的安全修正、補測試與手冊校正（2026-11-06，PR #655 已合併 main `889cf30a`；資料庫與後端已部署）

- 部署紀錄（2026-11-06，擁有者同意）：
  - 部署前：下載正式站 10 個函式，與合併前 main 逐檔比對，19 檔全部相同。
  - 資料庫：用 Supabase CLI `db query --linked -f` 依序執行 5 個 migration，並寫入 `schema_migrations`。核對結果：
    - 時間下限已換成新判斷式。
    - 復原碼只限學生。
    - `get_student_effective_access` 會檢查 `account_status`；49 位在學學生仍是有效狀態。
    - 重設連結作廢 trigger 已存在。
    - 限流 advisory lock 已加上。
    - 沒有新增可由 anon／authenticated 執行的函式。
  - 後端：用 Supabase CLI `functions deploy --no-verify-jwt --use-api`，從 main 部署 10 個函式，部署後版本如下：
    - record-play v61
    - assignment-manager v60
    - link-manager v40
    - membership-manager v76
    - learning-activity v54
    - weekly-report v53
    - guardian-email v58
    - academy-student-manager v61
    - music-admin v48
    - gamification v45
  - 部署後：重新下載逐檔比對，19 檔全部和 main 相同。未登入請求都回 401，`verify_jwt` 維持 false，後端日誌沒有錯誤。
- 部署工具：本機沒有安裝 Supabase CLI，改用 npx 快取裡的 2.122.0（已登入）。之後部署請用 CLI，不要再用 MCP 手抄檔案內容。
- 部署後未驗證：還沒用真實學生、老師、管理員帳號實際操作。需要人工驗收的項目：
  - 老師名單只顯示自己的班。
  - 排行榜只顯示暱稱。
  - 聆聽次數正常累計。
  - 復原碼、家長重設連結。

- 來源：擁有者要求全站檢查；Claude 與 Codex 各做一次唯讀資安審查，主對話核對程式碼與正式庫唯讀查詢。擁有者要求在 2026-11-09 開放學生前修好。AI 教材將拿掉，所以 AI 價格與額度競態不處理。
- 正式庫唯讀查到的事實：154 個 public 資料表與檢視全部開 RLS，anon／authenticated 讀不到敏感表；963 首啟用音檔中有 950 首沒有 `duration_seconds`；2 筆已付款未認領訂單（擁有者說應該是測試單，未刪）；1 位老師有 4 班權限；49 位英文班學生 enrollment 全為 active；沒有大小寫不一致或未綁定 uid 的帳號。
- Edge 修正（不需資料庫）：
  - `link-manager`：拿掉用信箱 `ilike` 找身分的備援。
  - `membership-manager`：信箱備援只接受已驗證信箱並精確比對；已付款訂單只在信箱已驗證時認領，之後 profile 會補認領；老師帳號清單與編輯只限自己班、不能改班級；保留既有 `learner_type`。
  - `learning-activity`、`weekly-report`、`guardian-email`、`academy-student-manager`：老師只處理自己班的學生（共用 `_shared/teacher-scope.ts`）。
  - `music-admin`：不能覆蓋既有音檔路徑；刪除只限管理員。
  - `gamification`：排行榜不給非職員其他學生的真名、班級、頭像。
  - `record-play`：沒有存長度的音檔，瀏覽器回報長度低於 15 秒拒絕；經過時間下限改為 `max(聽到秒數×0.75, 聽到秒數×0.9−5)`。
  - `assignment-manager`：已停用帳號回 403；未到發布日的新版作業不能提交。
- 資料庫修改（5 個新 migration `20261106090100`～`090500`，只新增函式定義與 trigger、不改資料）：時間下限、復原碼只限學生並加 30 天累計鎖定、已停用帳號 `get_student_effective_access` 視為不啟用、家長信箱變更時作廢重設連結、重設請求限流加 advisory lock。
- 測試：新增 handler 與 SQL 測試（假冒、訂單、老師班級、排行榜、聆聽、復原碼、作業隔離、開通碼、口說關卡、登入、路由角色、播放器防掛機）。安全測試 35 項、SQL 測試在 PGlite 實際執行，作業／開通碼／口說 79 項、前端新測試 86 項通過。`academy-assignment-v2-contract` 第 8、12 項，`Showcase`、`StudentNotifications` 測試在本分支修改前就失敗（只比對文字或與本次無關，`src` 原始碼未改）。
- 已知問題（測試已標記，未修）：開通碼先扣掉才寫教材權限，寫入失敗時學生拿不到書；播放器連續播 5 首與重複播放模式都不會跳出「確認仍在學習」（`MusicPlayer.jsx` handlePause／handleEnd），只剩 15 分鐘計時；過期作業仍可提交（是否允許補交待決定）；重做 AI 題分數較低會把已完成改回進行中；答錯一次就會看到全部答案（AI 作業將拿掉）；沒有題目的口說關卡會讓後面的頁一直鎖住；`auth-email` 寄信限流有同樣的競態；老師與管理員忘記密碼只能由管理員到 Firebase 後台重設。
- 部署順序：5 個 migration 依檔名順序套用（正式資料庫，需擁有者同意）→ 部署 `record-play`、`assignment-manager`、`link-manager`、`membership-manager`、`learning-activity`、`weekly-report`、`guardian-email`、`academy-student-manager`、`music-admin`、`gamification`（含 `_shared` 新檔）→ 部署後逐檔比對 → 用測試帳號驗收。前端沒有改。回復：重新部署 main 版本的函式；migration 檔頭有回復方式。
- 未驗證：真實 Deno 環境、正式站、平行請求競態、iPhone；老師畫面在權限縮小後的實際樣子。

### 重設密碼面板自動捲動、用臨時密碼登入後直接改密碼（2026-11-04，分支 `fix/autoscroll-and-direct-password-change`；尚未合併）

- 來源：擁有者試用時發現面板在列表下方看不到；並要求「用臨時密碼登入後，不用再輸入一次臨時密碼，直接改密碼」。
- 改動：①`AccountManagement.jsx`：「重設密碼」「更換家長 Email」面板與「新的臨時密碼」面板出現時自動 `scrollIntoView`（尊重 prefers-reduced-motion）並聚焦第一個欄位；工具函式放在元件外避免 hooks 相依警告。②`StudentOnboarding.jsx`：設定密碼步驟移除「目前的臨時密碼」欄位，直接 `updatePassword`；新密碼不能等於臨時密碼（用新密碼當目前密碼嘗試重新驗證，成功就代表相同而擋下）；只有 Firebase 回 `auth/requires-recent-login` 時才多出臨時密碼欄位並重新驗證。③`StudentOnboarding.scss`：說明文字樣式。
- 驗證：`StudentOnboarding`、`AccountManagement` 測試 32 項通過（新增 4 項：直接改密碼、與臨時密碼相同被擋、登入太久才要求再輸入、面板自動捲動）；用真實樣式在 1280／768／412／360 看版面無溢出。
- 取捨：少打一次臨時密碼更方便，但「新密碼＝臨時密碼」的檢查改成多打一次登入服務的驗證請求；登入已久時學生仍會看到一次臨時密碼欄位。
- 未驗證：正式站實際畫面；「登入太久才要求重新確認身分」的情況只用測試模擬，沒有用真實帳號放很久再試。
### 帳號管理拿掉「更正生日」按鈕（2026-11-04，分支 `fix/remove-admin-birthday-button`；尚未合併）

- 來源：擁有者要求（首次登入已不填生日，沒有地方需要更正）。
- 改動：`AccountManagement.jsx` 移除「更正生日」按鈕、對話框掛載與相關狀態；測試改為「管理員與老師都看不到這個按鈕，也不會去讀生日紀錄」。**只拿掉畫面入口**：`AdminBirthDateDialog.jsx`、`membership-manager` 的 `admin_correct_birth_date` 與資料庫函式都保留，已填過的生日資料不動。手冊 v4.82。
- 驗證：`AccountManagement` 測試 20 項通過。尚未看正式站畫面。
### 管理員直接更換學生的家長 Email（2026-11-04，分支 `feat/admin-change-guardian-email`，接在 `feat/admin-reset-student-password` 之上；尚未合併、**資料庫修改與後端尚未套用／部署**）

- 來源：批次 1 補洞後，老師與管理員都不能在「學習概況」直接改家長 Email。擁有者決定：管理員要能**直接換、不用驗證碼**（離婚家庭要把信箱從爸爸改掛媽媽，不可能叫爸爸收驗證碼）。
- 資料庫（新 migration `20261104120000_admin_guardian_email_change.sql`，只新增）：稽核表 `guardian_email_change_audit`（RLS、全部 revoke、只存遮蔽後信箱與原因）；函式 `admin_set_guardian_email_v1`（只有 service_role 能執行；再次確認管理員有效；只改信箱與驗證／設定記號，不蓋掉通知設定、姓名、電話；作廢學生自己進行中的舊驗證；寫稽核；呼叫 `complete_student_onboarding_if_ready`）。管理員親自設定的信箱視為已驗證，並寫入 `email_set_by_admin_id／email_set_by_admin_at`（欄位在 #648 的 migration），讓「寄重設連結」認得它。
- 後端（`membership-manager`）：兩個 action——`admin_guardian_email_status`、`admin_set_guardian_email`（兩次輸入一致、要寫原因、只能透過資料庫函式寫入）；全部只有管理員。檔案其餘部分維持 main 的版本。
- 前端：`AccountManagement.jsx`「更換家長 Email」面板（新信箱兩次＋原因，送出前用完整地址再確認一次）；`membershipService.js` 兩個函式。
- 驗證：`AccountManagement` 測試 20 項通過；`scripts/admin-guardian-email-change-contract.test.mjs` 通過；`membership-manager` 的 `deno check` 無錯誤。
- 部署順序（不可反）：先套用 migration（#648 的 migration 要先套用，因為它新增欄位）→ 部署 `membership-manager` → 再合併前端。回復：移除稽核表與函式。
- 取捨：不經驗證碼，**打錯成別人的信箱時，週報（學習資料）會寄給陌生人，而且對方能替孩子重設密碼**；管理員帳號被盜用時也能被拿來換信箱。因此介面要求輸入兩次＋完整地址再確認＋原因留紀錄。
- 未驗證：後端與資料庫從未實際執行；用測試帳號真的換一次信箱的流程，部署後需驗證。

### 管理員重設已啟用英文班學生的密碼（2026-11-04，分支 `feat/admin-reset-student-password`，接在 `feat/guardian-password-reset` 之上；尚未合併、**資料庫修改與後端尚未套用／部署**）

- 來源：重度調查結論——既有「重新發登入卡」只能用在尚未啟用的帳號；學生復原碼也用完時，管理員沒有任何自助辦法。
- 資料庫（新 migration `20261104110000_admin_student_password_reset.sql`，只新增）：稽核表 `academy_student_password_admin_resets`（RLS 開啟、全部 revoke、不存密碼）＋函式 `admin_record_student_password_reset_v1`（只有 service_role 能執行；再次確認管理員有效、學生已啟用；標記 `must_change_password`；發放時間用後端傳入的「Firebase 改密碼時間＋2 秒」，避免管理員設定臨時密碼被誤判成學生已改密碼）。
- 後端（`academy-student-manager`）：`admin_reset_student_password`——只有管理員；要輸入學生帳號確認、寫原因；**先改 Firebase 密碼（並使舊登入失效）再記錄**；臨時密碼是隨機 8 位數字（10000000～99999999，無「Ae-」前綴；用密碼學亂數＋拒絕抽樣），只回給管理員一次，不寫 log、不進稽核表。取捨：比登入卡的 `Ae-XXXX-XXXX` 好猜（約 9 千萬種 vs 一兆種），所以學生登入後必須立刻自己改掉。擁有者先要 6 位數，看過風險後改成 8 位數。
- 前端：`AccountManagement.jsx` 新增管理員專用「重設密碼」面板與一次性顯示臨時密碼；`ProtectedRoute.jsx` 與 `Login.jsx`：已啟用的英文班學生若 `must_change_password` 為 true，導到 `/student/onboarding` 先設定新密碼（Email 帳號不受影響）。
- 驗證：`AccountManagement`、`ProtectedRoute`、`Login` 測試 30 項通過（新增 4 項：管理員流程與一次性顯示、未啟用與老師看不到、導流兩項）；新增 `scripts/admin-student-password-reset-contract.test.mjs`；`deno check` 無錯誤。
- 部署順序（不可反）：先套用 migration → 部署 `academy-student-manager` → 再合併前端。需先合併 #648（同一支後端檔）。回復：移除稽核表與函式、重新部署舊版後端。
- 未驗證：後端與資料庫從未實際執行；真實重設一位學生、學生登入被導到設定新密碼的完整流程，部署後需用測試帳號驗證。
### 學生忘記密碼寄重設連結到家長 Email（2026-11-04，分支 `feat/guardian-password-reset`；尚未合併、**資料庫修改與後端尚未套用／部署**）

- 來源：擁有者要求（英文班學生復原碼用完或不見時，可請家長用 Email 收重設連結）；沿用 deep-reasoner 的設計（自己產生 token，不用 Firebase 重設連結，因為英文班帳號在 Firebase 的信箱是內部假信箱）。
- 資料庫（新 migration `20261104100000_guardian_password_reset.sql`，只新增、不碰既有資料）：新增 `academy_password_reset_tokens`（只存 SHA-256 雜湊、30 分鐘、一次性、可保留 5 分鐘）與 `academy_password_reset_requests`（以帳號雜湊與來源雜湊限流）兩張表，RLS 開啟、對 public／anon／authenticated 全部 revoke；四個函式（要求／預覽／保留／完成）只有 service_role 能執行。資格：已啟用的英文班學生、家長 Email 已驗證，且來源可信——`guardian_email_verification_requests` 有 status='verified' 同信箱的紀錄，或由管理員親自設定（新增 `guardian_contacts.email_set_by_admin_id／email_set_by_admin_at`）；排除 2026-09-16 被直接標成已驗證的舊信箱。
- 後端（`academy-student-manager`）：三個免登入 action——`request_guardian_password_reset`（所有情況回同一句話、補齊至少 1.2 秒、限流超過回 429；寄信失敗會作廢 token）、`preview_guardian_password_reset`（打開連結後才回遮蔽信箱）、`complete_guardian_password_reset`（先保留→改 Firebase 密碼並使舊登入失效→完成，並清除必須改密碼旗標）。用 Resend 寄信，沿用 `guardian_email_settings` 的寄件設定。不需要新的密鑰（`RESEND_API_KEY` 已存在）。
- 前端：`ForgotPassword.jsx` 新增「方法一：寄重設連結到家長 Email」；新頁面 `AcademyPasswordReset.jsx`（`/academy/reset-password`，讀到 token 後立刻從網址移除）；`academyStudentService.js` 三個函式。
- 驗證：`FlowGuidance`、`AcademyPasswordReset`、`AcademyStudentSetup` 測試 17 項通過；新增 `scripts/guardian-password-reset-contract.test.mjs`（檢查資料表權限、只存雜湊、資格條件、限流、動作順序、回應不洩漏）；`academy-student-manager` 的 `deno check` 無錯誤；用真實樣式在 1280／768／412／360 看版面無溢出。
- 部署順序（不可反）：先套用 migration → 部署 `academy-student-manager` → 再合併前端。回復：移除兩張表與四個函式、重新部署舊版後端。
- 未驗證：**後端與資料庫從未實際執行**（沒有測試環境，只做了程式與契約檢查）；實際寄信到真實信箱、Resend 送達、連結點開與設定密碼的完整流程都還沒走過，需要部署後用測試帳號驗證。正式資料庫目前只有 1 位已啟用的英文班學生，且其家長信箱確實驗證過。
### 忘記密碼頁預設只顯示登入卡復原碼，加卡片位置示意圖（2026-11-04，分支 `fix/forgot-password-student-first`；尚未合併）

- 來源：擁有者提供英文班登入卡 PDF 並要求：不對外開放購買，所以隱藏「Email 帳號」選項，學生只看到復原碼，並在畫面上標出復原碼在登入卡的位置。
- 改動：①`ForgotPassword.jsx`：移除「學生帳號／Email 帳號」選擇，預設顯示復原碼說明與「使用復原碼」按鈕；Email 重設留在最下方小連結「老師／管理員（Email 帳號）」，避免用 Email 登入的老師與管理員被鎖在外面。②新元件 `RecoveryCodeCardHint.jsx`（登入卡示意圖，假資料）用於忘記密碼頁與 `/academy/recover`。③復原碼輸入欄提示改為「6 位數字，例如 123456」（舊的 `AE-XXXX-XXXX-XXXX` 是舊格式）。④`Platform.scss` 新增樣式。⑤手冊 v4.78。
- 驗證：`FlowGuidance` 與 `AcademyStudentSetup` 測試 11 項通過（改寫 2 項：預設只顯示復原碼且沒有 Email 帳號選項；小連結可進入 Email 重設並返回）；用真實樣式在 1280／768／412／360 四個寬度畫出頁面，無橫向溢出（360 原本會被撐寬，已改為窄螢幕藏起 QR 示意框）。
- 未驗證：正式站實際畫面、iPhone 實機。後端與寄信規則未改。
### 首次登入拿掉生日、家長 Email 加紅字提示與寄信前確認（2026-11-04，分支 `feat/onboarding-no-birthday`；資料庫修改已於 2026-11-04 套用到正式資料庫，前端隨合併部署）

- 來源：擁有者決定（家長 Email 同時收週報與找回密碼，生日不再需要）；deep-reasoner 調查確認其他功能未依賴生日（生日月活動 2026-10-11 已停用、`guardian-email` 與 `weekly-report` 未使用生日）。
- 改動：①新 migration `20261104020000_onboarding_without_birthday.sql`：`complete_student_onboarding_if_ready` 完成條件改為「已改密碼＋家長 Email 已驗證」，仍回傳 `birthday_complete`，不碰資料。②`StudentOnboarding.jsx`：拿掉生日步驟（兩步）、家長 Email 步驟加紅字提醒、輸入兩次、寄出前顯示完整信箱確認。③`StudentOnboarding.scss`：紅字提示與確認區塊樣式。④手冊 v4.77、`PROJECT_LOGIC.md` 首次登入規則。
- 驗證：`StudentOnboarding` 測試 8 項通過（新增紅字提示、兩次不一致擋下、確認畫面與修改、確認後才寄出）；`student-onboarding-contract.test.mjs` 新增對新 migration 的檢查。
- 部署順序（不可反）：**先套用 migration、再部署前端**。無 Edge Function 變更。回復：用 `20260916015253` 第 126-179 行原文再 create or replace。
- 選擇性回填（正式資料，需擁有者同意）：對「已改密碼、家長已驗證、沒有生日、卡在首次登入」的學生各呼叫一次該函式；先跑唯讀 `select count(*)` 預覽。
- 已套用：因正式資料庫的遷移紀錄與本機檔案版本不完全對得上（`db push` 拒絕執行），改用 Supabase 工具套用同內容的函式修改（紀錄版本為套用當下時間，非檔名時間）；套用後已比對函式定義：完成條件不含生日、只有 service_role 可執行、仍回傳 `birthday_complete`。套用時卡在首次登入頁的學生為 0 位，不需回填。
- 未驗證：正式站實際畫面與手機寬度未看過。

### 家長 Email 防止老師直接更換（2026-11-04，分支 `fix/guardian-email-teacher-lock`；PR #645 已合併，`learning-activity`、`membership-manager` 已於 2026-11-04 部署並與 repo 逐檔比對一致）

- 來源：重度調查（deep-reasoner）發現：`learning-activity` 的 `guardian_upsert`（老師與管理員）與 `membership-manager` 的 `complete_signup` 會覆蓋 `guardian_contacts.email` 卻沿用舊信箱的 `email_verified_at`，新信箱不用收驗證碼就被視為已驗證；之後若做「寄重設連結到家長 Email」，老師可改成自己的信箱接管學生帳號。
- 改動：①`guardian_upsert` 先讀目前信箱，已有信箱且和送來的不同就回 409；只在原本沒有信箱時第一次填入，且 `email_verified_at` 一律設為 null；回傳與儀表板查詢多帶 `email_verified_at`。②`complete_signup` 只在沒有家長信箱時才寫入（未驗證），不覆蓋既有。③`ManagementDashboard.jsx`：已有信箱時 Email 欄唯讀並顯示已驗證／尚未驗證。④手冊 v4.76。
- 驗證：新增 `scripts/guardian-email-teacher-lock.test.mjs`（已確認舊程式會失敗）、`ManagementDashboard` 測試 +2（共 4 項通過）；兩支 Edge 的 `deno check` 無錯誤。
- 取捨：管理員目前也不能在「學習概況」直接換信箱；管理員專用的更換流程（新信箱收驗證碼後才生效）是下一批，尚未做。家長本人在設定頁自行驗證更換不受影響。
- 已部署：兩支函式部署前先確認線上版本與合併前 main 一致，部署後逐檔比對一致；未登入請求仍回 401。未驗證：用真實老師帳號改家長 Email 的實際回應（409）、正式站畫面。無資料庫變更。
### 作業日期驗證與口說閒置計時修正（2026-11-03，分支 `fix/assignment-date-and-speaking-idle`；已合併 main，Edge Function 尚未部署）

- 來源：專注度模擬報告（PR #643）列出的三個缺口。
- 改動：①`assignment-manager` 新增 `validateAssignmentDates`，兩條建立路徑（舊版與 V2）共用：發布日格式錯誤、截止日格式錯誤、截止早於發布日都回 400 訊息，不再在驗證前拋 RangeError；截止日可空白（不設期限）。②`TeacherAssignments.jsx` 新增 `assignmentDateProblem`，發布與預覽前擋下空白發布日、格式錯誤、截止早於發布。③`useSpeakingAttention` 在 busy（錄音／評分）結束時重新啟動 90 秒閒置計時。
- 驗證：新增 `scripts/assignment-date-validation.test.mjs`（6 項）、`TeacherAssignments` 日期 2 項、`useSpeakingAttention` 1 項（已確認舊版會失敗）；兩個前端測試檔共 15 項通過。`deno check` 的 6 個型別錯誤與 `main` 相同，無新增。
- 未驗證：Edge Function 未實際執行、**未部署**（需擁有者同意，部署前先比對線上版本）；正式站畫面未看。

### 專注度模擬測試與老師版報告（2026-11-03，分支 `feat/attention-simulation`；只新增測試與文件，未改正式程式碼，未部署）

- 由 Codex 產生、Claude 複查：`scripts/simulations/`（`node --test scripts/simulations/run-attention.test.mjs` 會跑 Jest 模擬並重產報告）與 `docs/simulations/attention-simulation-report.html`（34 張樣本卡：老師出作業、四種身分所見、10 種聽力樣本、口說與作業聽力專注度）。結果 43 項通過。
- 發現的缺口（①②③已由後一則 `fix/assignment-date-and-speaking-idle` 修正）：①老師表單不擋空白日期與截止早於發布（`TeacherAssignments.jsx:361`）；②`assignment-manager` 對錯誤格式截止日在驗證前拋例外（`index.ts:1714`）；③口說 busy 超過 90 秒後 idle 計時可能不再啟動（`useSpeakingAttention.js:26`）。
- 限制：專注度只看操作中斷（切頁、閒置），無法辨識「放空但沒切頁」；聽力閒置 15 分鐘才要求確認。未驗證真實帳號、真機、R2。

### 「寄送本週家長週報」按鈕搬到帳號管理頁（2026-10-30，分支 `feat/batch-report-button`；只改前端，尚未合併）

- 擁有者問能不能把批次寄送週報的按鈕改到帳號管理頁，選方案 A（上方按鈕列第三顆、次要樣式）。原按鈕在 `MembershipAdmin.jsx`「家長週報」分頁（呼叫 `sendGuardianReportBatch` → `guardian-email` 的 `send_batch`）。
- 改動：`AccountManagement.jsx` 新增管理員專用的「寄送本週家長週報」按鈕（`window.confirm` 確認、寄送中停用、完成顯示成功／略過／失敗數）；`ManagementDashboard.scss` 新增 `.management-secondary-button`；`MembershipAdmin.jsx` 移除原按鈕與 `sendBatch`，保留自動寄送設定並加一行指向帳號管理頁的提示。後端、寄送規則與權限不動（`send_batch` 後端本來就只允許管理員／排程）。
- 驗證：`AccountManagement` 與 `MembershipAdmin` 測試 19 項通過（新增 3 項：管理員確認後寄出且帶 `firebaseUser`、取消確認不寄、老師看不到按鈕）；用真實 SCSS 與同樣標籤結構在 1280／768／412 三個寬度實際畫出按鈕列，無溢出，窄版自動換行。
- 未驗證：正式站管理員頁實際畫面與實際按下寄送（不會在未取得擁有者同意下觸發真的寄信；目前家長聯絡資料只有 1 筆）。`AccountManagement.test.jsx` 本來就有 `import/first` 的 ESLint 錯誤（`beforeEach` 寫在匯入前），這次新增的匯入落在同一寫法裡，沒有另外處理。

### 家長信件標題與頁尾改淺色，配合手機深色模式（2026-10-30，分支 `feat/email-light-header`；PR #640 已合併，已部署）

- 擁有者用 iPhone Gmail 深色模式看測試信，標題（深藍 #142443）被 Gmail 自動反轉成亮色、內容區變暗，整體怪色。Gmail 手機版深色模式為強制套用，沒有 `color-scheme`／媒體查詢可關閉。寄了 X（#2b66c3）、Y（#4a86e0）、Z（淺藍 #dce8fb＋深色字）三封測試信到擁有者信箱比較；X、Y 仍怪，擁有者選 Z。
- 改動：驗證碼信（`membership-manager` 的 `guardianVerificationEmail`）與週報（`guardian-email` 的 `buildEmail`）的標題與頁尾改淺藍底 #dce8fb、標題字 #142443、副標 #42566e、頁尾字 #244680／#667085。只改顏色，內容與邏輯不動。
- 驗證：兩支函式 `deno check` 通過；用假資料產出 HTML，Chrome 截圖淺色模式正常；手機 Gmail 淺色／深色以 Z 測試信由擁有者看過。實際經 Resend 寄出的信、Outlook 尚未實測。
- **已部署**（擁有者說「合併並部署」）：`membership-manager` v73、`guardian-email` v57。部署前先下載線上版本，確認與合併前 `main` 逐字相同（含 `_shared` 兩個共用檔）；部署後再下載比對，遠端與本機逐檔相同；兩支函式不帶登入呼叫皆回 401（啟動正常）。`verify_jwt` 維持 false。回復用：前一版 v72／v56 的原始碼即上一個 commit。
- 擁有者另寄學習週報測試信（用擁有者自己的 Gmail 寄出，非 Resend）確認手機深色／淺色都正常。實際經 Resend 寄出的信、Outlook 尚未實測。
- 家長稱呼維持「家長您好」：目前 `guardian_contacts` 只有 1 筆、0 筆有填 `guardian_name`；若日後有人填姓名，信會變成「○○ 家長您好」（原本就有的行為，沒改）。

### 家長驗證碼信與學習週報改成繽紛版面（2026-10-30，分支 `feat/guardian-email-design`；PR #639 已合併，已部署）

- 擁有者要求登入卡設定時家長收到的驗證信「比較繽紛、有設計感」，並加上學習週報。先做 A／B 兩版預覽，擁有者選 A 版（四色頂條＋深藍標題＋黃色驗證碼框＋1-2-3 步驟）；週報預覽確認後照做。
- 改動：`supabase/functions/membership-manager/index.ts` 的 `guardianVerificationEmail`（驗證碼信；先前誤以為在 `guardian-email`，實際寄驗證碼的是 `membership-manager`）與 `supabase/functions/guardian-email/index.ts` 的 `buildEmail`（週報）。只換 HTML 樣板；主旨、純文字版、驗證碼邏輯、有效期限、寄送頻率限制、冪等 key、資料表全部沒動。信件只用 table＋inline style，驗證碼維持純文字；驗證信的信件摘要（preheader）刻意不放驗證碼。
- 驗證：兩支函式 `deno check` 通過（需從專案資料夾外執行：專案內的 `package.json` 會讓 Deno 找不到 `npm:jose@5`）；把改好的樣板抽出來用假資料實際產出 HTML——驗證信（姓名含 `<` `>` 已跳脫、驗證碼只出現一次）、週報（完整資料與「沒有作業／口說」的精簡資料兩種）都用 Chrome 截圖看過，375px 寬度不跑版。
- 未驗證：Outlook、實際 Gmail／Apple Mail 顯示；實際經 Resend 寄出（沒有寄任何真實信件）。
- 已部署：`membership-manager` v72、`guardian-email` v56（同日又以 PR #640 更新為 v73／v57）。

### 登入卡改為一頁 12 格（2026-10-30，分支 `feat/login-cards-12-per-page`；PR #638 已合併，Cloudflare 建置成功；擁有者已確認登入卡 OK）

- 擁有者提供「帳號密碼格式」Word 範本（空白格線：2 欄 × 6 列、每格 5953 × 2645 twips、頁邊距 0，不取範本的淺藍底色與白框），要求批次建帳號輸出改成一頁 12 格。照範本 2645 排時 6 列只有 279.5 mm，底部剩 17 mm；擁有者確認貼紙是滿版沒有空白，所以列高改為 2800 twips（約 49.4 mm，6 列 = 16800，剛好略小於 A4 的 16838，Word 表格後的空段落才不會被擠到下一頁）。Word 與 PDF 一起改（`academyStudentLoginCardsDocx.js`／`academyStudentLoginCardsPdf.js`）。
- 格子高度只剩原本的 67%，原版內容放不下（先用範本尺寸實測：復原碼被切一半、提示文字整行不見）。改法：Word 每行改固定行高（`exact`）、資訊欄加寬到 62%、中英文姓名併成同一行；姓名／帳號／密碼太長時依估算寬度縮小字級，姓名縮到最小仍放不下才分兩行；提示文字在分號處斷成兩行。PDF 版同步縮排（QR 214→150 px），格子高度由 twips 換算（約 291.6 px），6 列撐滿頁面。
- 驗證：登入卡 Word／PDF 測試 5 項通過（新增「13 位學生 → 2 頁、每頁 6 列、列高 2800」）。用假資料（含最長姓名「歐陽王小明明 · Christopher Alexander」、25 字元帳號、無英文名）實際產出：本機 Word 開啟 12 位 = 1 頁、13 位 = 2 頁，內容無被切；PDF 由瀏覽器畫布實際渲染目視檢查。
- 未驗證：貼紙機實際列印位置與格子是否與貼紙對得準（請先用普通紙試印對光）；iPhone／其他 Word 版本開啟。

### PDF.js 安全升級：階段 0＋1（2026-10-28，分支 `fix/pdfjs-security`，只改前端；擁有者於 2026-10-30 說「PDF.js 合併」後合併）

- 階段 0：管理員 PDF 切割（`pdfBookSplitter.js`）與擷圖（`SpeakingPdfImageCropper.jsx`）的 `getDocument` 加 `isEvalSupported:false`，擋 CVE-2024-4367。
- 階段 1：`pdfjs-dist` 3.11.174 → 固定 `4.10.38`。兩處改用 `src/utils/pdfjsLoader.js`；4.x 沒有 `pdf.worker.entry`，worker 放 `public/vendor/pdf.worker-4.10.38.min.mjs`（同 docx 前例，不用 `import.meta.url`，因 Jest 27 解析不了）。升級 pdfjs 時要同步換該檔與 loader 的版本號，`pdfjsLoader.test.js` 會檢查檔名、套件版本、檔案內容三者一致。
- 效果：`npm audit` 49 → 46（嚴重 1 → 0、高 20 → 18）；`canvas`、`tar`、`@mapbox/node-pre-gyp` 已從 lockfile 消失。
- 驗證：目標測試 15 項通過；`CI=true npm run build` 成功，打包檔已無 3.11.174；npm 10.9.2 `npm ci --dry-run` 通過（對應 10/17 Cloudflare 的 lockfile 事故）；瀏覽器實測 4.10.38＋vendor worker 能載入 2 頁 PDF 並畫到畫布（`.mjs` MIME 為 text/javascript）。
- 尚未驗證：管理員頁（`/admin/speaking-content`）實際擷圖與整本書切割（擁有者未回報實測就指示合併）；合併後正式站實際操作。回復：revert 合併 commit。
- 合併後驗收（2026-10-30，main `f79b96a2`）：Cloudflare Workers Builds 成功；正式站 `/vendor/pdf.worker-4.10.38.min.mjs` 回 200、`Content-Type: text/javascript`、開頭為 PDF.js；首頁 200。管理員頁實際擷圖與整本切割仍待擁有者實測。合併前把最新 `main` 併進分支（只有本檔衝突，兩邊段落都保留），再以 PDF.js 版套件跑 `CI=true npm run build` 與目標測試。
- 後續（另案）：階段 2 Firebase 10→12（核心登入，需隔離測試與授權）、階段 3 overrides、react-router 7、改用 Vite。

### 套件漏洞小修（2026-10-28，分支 `fix/npm-audit-nonbreaking`；只改 `package-lock.json`，隨 PR 上線）

- 本機 Node 先更新到 24.22.1（10 月安全版）。`npm audit` 由 58 個降到 49 個（嚴重 2→1、高 25→20）：只跑不加 `--force` 的 `npm audit fix`，9 個套件小版本、移除 1 個。
- 剩下的嚴重項是間接相依的 `tar`；`--force` 的建議是裝 `react-scripts@0.0.0`（無意義降級），不採用。其餘多來自 `react-scripts` 5 建置工具與 Firebase 10，要處理須升主版本，另案評估。
- 驗證：Node 24.22.1 完整 `npm run build` 成功（含 SEO 頁與 Cloudflare 資產產生）。未跑完整測試（沒動程式碼，只動 lockfile）。

### 「接著聽」改由伺服器記得（2026-10-23，分支 `feat/resume-from-server`；需部署 get-playback-progress，尚未部署）

- 擁有者回報「接著聽」不見：原本只存瀏覽器 localStorage（30 天、登出時 `clearStudentPageCache` 會清掉），換裝置也沒有。決定：接著聽顯示「最近完整聽過的一首」（`student_track_progress.last_played_at`，有效聆聽才更新）。
- 後端：`get-playback-progress` 新增 `action: "recent_tracks"`（只讀本人資料、每本書一首、最多 12 本；不需 migration；`_shared/recent-listening.ts`）。舊用法（book_id）不變。
- 前端：`getRecentListening`＋`mergeLearningHistory`（本機與伺服器每本書取較新的）；對照教材權限後才顯示，沒開通的書不出現。
- 驗證：helper 3 項、前端 18 項（含登出後由伺服器還原、本機較新用本機）、完整 CI 建置。後端與正式資料庫目前只有測試帳號有紀錄，真實學生尚無資料可驗。
- 部署順序：先合併前端（後端未部署時 `recent_tracks` 會回 400，畫面退回只看本機，不壞），再部署 Function 並逐檔比對。

### 學生電腦版頂端列修正：等級被蓋住、登出按鈕（2026-10-23，分支 `fix/navbar-level-logout`）

- PR #633 把中間按鈕改成絕對置中後，等級卡被 space-between 推到畫面中間、被按鈕蓋住（擁有者回報「等級不見了」）。已修：等級卡靠左；絕對置中只留給 ≥1500px，較窄維持原本夾在左右兩組之間。電腦版右邊新增可見的「登出」按鈕（≥1280px；原本只在點名字的選單裡）。
- 擁有者決定免費試一課與給家長頁都要顯示：#633 拿掉的試一課入口已全部恢復（`/try`、首頁、導覽、給家長頁）。
- `/try` 與 `/parents` 最上方一律顯示「回首頁」返回按鈕（擁有者回報試一課頁沒有返回鍵）。
- 擁有者回報「首頁重新整理後馬上點免費試一課會出現『這一頁暫時無法顯示』」。原因：`GuardedBrowserRouter`（#510，10/10）換頁時沒用 `startTransition`，第一次點進「還沒下載的公開頁」（沒有 Suspense）會報 React 錯誤「A component suspended while responding to synchronous input」；登入後頁面有 Suspense 所以沒事。影響所有公開的 lazy 路由，不只試一課。已修：`future.v7_startTransition` 開啟時用 `startTransition` 換頁（畫面停在原頁直到新頁載好）；新增回歸測試（沒修時會出現同樣錯誤）。本機從首頁以第一次進入的方式逐一走過 21 個公開路徑（/install、/links、/basic-reading、/login、/forgot-password、/academy/*、/support、/shop/*、/parents、/try、404），全部正常。
- 驗證：本機預覽 1920／1440／1280／1024 量測各元件位置無重疊，右邊登出可見；≥1500 中間按鈕中心點對齊。預覽沒有等級與點數的真實資料，點數卡同時出現時 1280 左右的間距未實測。
- 教訓：先前只量了按鈕中心點就合併，沒有檢查左右兩組是否被擠；以後改 navbar 必須在所有寬度用「等級卡＋點數卡都有」的資料看過。

### 登入卡改為 A4 貼紙滿版（2026-10-23，分支 `feat/login-cards-full-sheet`）

- 擁有者用 A4 一頁 8 張、滿版的貼紙紙：PDF／Word 登入卡頁面邊界與卡片間距歸零、拿掉虛線框，文字離邊緣多留約 6 mm 並在每張內上下置中（有無英文名標題高度一致）。
- 驗證：PDF／Word 測試 4 項通過；PDF 用假資料實際產出目視。Word 實際開啟與貼紙機實際列印位置未驗證，印第一張前請先用普通紙試印對光。
- 前一個 Word 下載失敗已於 PR #629 修正。
- Word 版再修（分支 `fix/login-cards-word-one-page`）：Word 把「外層格子邊界＋表格後必有的空段落」算進高度，8 張會擠成 2 頁且有框線。改成每列 4200 twips（約 74 mm）、格子上下邊界歸零、表格與格子框線全拿掉、表格後的空段落縮到 1 pt。用本機 Word 實際開啟驗證：3 張／8 張 = 1 頁，9 張 = 2 頁，無框線。

### 登入卡 PDF 排版調整（2026-10-23，分支 `fix/login-cards-layout`）

- 只動版面：中文名與英文名各占一行（長名字不再被橫向壓扁）、沒有英文名時下方內容上移、說明小字約 7 → 9 點；Word 版只放大說明小字。不影響資料與權限。
- 驗證：登入卡 PDF／Word 測試 4 項通過；用假資料實際產出 8 張卡目視檢查。Word 實際開啟排版未驗證。

### 口說只顯示通過／沒過、字母拼字與再確認門檻 70 → 60（2026-10-22，分支 `feat/speaking-pass-only`，PR #627 已合併；migration 與兩支 Function 已部署，2026-10-22 逐檔比對 main 一致）

- 擁有者決定：不顯示分數；通過約 60 分（國小生不用念得很標準）。句子題本機朗讀仍是 70% 字數＋重要名詞（不是發音分數，不降）。
- 前端：`SpeakingPronunciationRecorder` 只顯示「通過了！」，移除分數列；規則頁與錄音說明不寫分數。
- 後端：`LETTER_SPELLING_PASS_SCORE`、`SENTENCE_RECHECK_PASS_SCORE` 70 → 60；`speaking-challenge` 完成題目時的檢查 `< 70` → `< 60`。
- Migration `20261022021310_speaking_pass_score_60.sql`：只 `create or replace complete_speaking_session_question_v2`，門檻 70 → 60（`record_speaking_foundation_challenge_v4` 本來就是 A–Z 60，不動）。順序：先套 migration（對現行 Function 無影響，因為舊版只會送 ≥70），再部署兩支 Function。
- 驗證：前端口說 197 項、azure-sentence 4、azure-alphabet 5（新增拼字 59/60）、local-handler 17、completeness 33、PGlite 新 migration 2＋舊 70 測試 10。
- 部署後 migration 檔名已改成資料庫實際版本號 20261022021310。

### 條款與說明頁草稿、綠界金流方向（2026-10-13，分支 `docs/policy-drafts`，純文件草稿／未公開）

- 最後更新：2026-10-13 15:20（Asia/Taipei）。負責：Claude Code 聊天「教材定價與成本統整」。
- 擁有者決定：線上金流改接綠界（ECPay），不新增 Stripe 正式收款；擁有者已以個人身分為另一個網站申請綠界，審核通過後向綠界報備新增 alanenglish.com.tw，不重複申請。價格與條款頁等綠界接好再公開。
- 已完成：`docs/policy-drafts/` 四份草稿（商品與價格、退款與退貨、會員服務條款、隱私權政策）與 README。退費採保守寫法：實體習作本 7 天猶豫期；平台使用費按剩餘天數比例退；價格拆為習作本 NT$500＋平台使用費。
- 未完成：【】標示的經營者名稱、客服聯絡方式、手續費、生效日期待擁有者提供；未經律師審閱；尚未做成網站頁面；綠界程式未動工（待取得測試環境）。
- 下一步：擁有者審閱草稿並提供聯絡方式 → 綠界審核通過並同意新增網站 → 規劃第二階段（線上結帳、付款通知、寄送、訂單管理）。
- 2026-10-20：與 main 合併並解決狀態文件衝突，保留 main 全部內容。

### 口說常見辨識差異放寬（2026-10-19，分支 `fix/speaking-linking-y`；需 pronunciation-coach 部署）

- 擁有者要求「看過全部題庫，放寬常讓本機辨識出錯的字」。已發布 1,425 題（扣字母 72、[slots] 19、空 1 → 實測 1,333）。
- 規則（speaking-foundation-answer／speaking-completeness）：數字轉英文字（`spellOutNumbers`）、its/it's 等片語同音（依對齊挑合併位置）、連寫／分開、英美拼法與人名、題目內斜線與括號展開（每題最多 32 種）。
- 模擬「學生念其中一個版本＋辨識常見寫法」：main 1,286／1,333 通過 → 分支 1,333／1,333，無題目退步；錯字替換抽樣 200 題，通過數 main 155、分支 155，無新增放行。
- 擁有者決定「重要名詞與地名人名一定要對」：新增 `speaking-key-nouns.ts`（753 字＋句中大寫字），`matchesChildFriendlySentence` 與一般朗讀都要求關鍵字全到（單複數 s 互通、不規則複數嚴格）。部署 pronunciation-coach 時檔案清單要加這個新檔。
- 影響（全題庫，換掉最長字的錯讀 1,315 句）：仍被放過 main 948 → 放寬後 966 → 加名詞規則後 474；模擬正確念法 1,333／1,333 全過。
- 題庫錯字 5 題（set 31 Q7 pruple、244 Q2 lenghth、301 Q4/Q5 straigh-A、302 Q6 yoursel f），需擁有者同意後修正題目文字。

### 口說連音 y（2026-10-19，同分支）

- 擁有者用學生帳號實測「They are its ears.」被聽成「its years」沒過；學生帳號因 `recheck_mode = staff` 不會再確認。
- `alignThSoundAlikes`：聽到「y＋母音開頭答案字」時對回答案字。completeness 21 項（新增 1）、azure-sentence 4、local-handler 17。
- PR #625 部署紀錄：v65 誤抄 `speaking-recording-policy.ts`（少 `? 12 : 25`），約 6 分鐘後 v66 修正；log 只有擁有者的檢查請求，無學生受影響。v66 與 main 16 檔一致。正式站前端 main.2f4b8193。

### 口說同音字與沒過畫面（2026-10-19，分支 `fix/speaking-homophones`；需 pronunciation-coach 部署）

- 擁有者實測「It is an eye.」被聽成「It is an "I".」沒過、且畫面同一件事講三次並顯示 75 分。
- 後端 `speaking-foundation-answer.ts`：`alignThSoundAlikes` 先把同音字（HOMOPHONE_GROUPS，排除 no／know）對回答案字，`readingCoverage` 與 `matchesChildFriendlySentence` 都適用。
- 前端：沒過不顯示分數（字母 Azure 題除外）；`SpeakingPracticeSteps` 底部紅字只留給字母題與 uncertain。
- 驗證：speaking-completeness 20 項（新增同音字 1 項）、azure-sentence 4、local-handler 17；前端口說 267 項，`SpeakingChallengeFlow` 下一關測試偶發失敗（單獨重跑 4 次皆過，main 上同樣偶發）。
- PR #624（全站按鈕整理）2026-10-19 已部署，正式站 main.8a21778e。

### 全站按鈕 UX 整理（2026-10-19，分支 `fix/ux-audit`，只改前端，隨 PR 上線）

- 依程式碼審查的 49 項分 4 批修（commit c246184c、d1376ec4、8e0ccf88、13fc9d9f）：誤按／弄丟資料加確認、觸控 44px、返回鍵與按鈕位置統一、公開頁入口與後台危險操作分開。手冊 v4.66 列出各角色變化。
- 未做：#30 網購者開通流程（待擁有者說明現況）；#42 關閉中的後台頁（等級、連結、獎品、商品包、商城訂單、Boss 預覽、排行榜）維持不放入口（9782790c 還原），待擁有者決定。
- 驗證：全部 Jest 1053 項，4 項未過——3 項在 main 也失敗（StudentNotifications 好友路由、Showcase 2 項），SpeakingChallengeFlow 1 項僅在全部同跑時逾時、單獨重跑 3 次通過；build 成功；本機截圖首頁 375／1280、口說拼字 320×640／375×667 不需捲動。
- 未驗證：登入後多數頁面（作業、會話、點名、後台）未在瀏覽器實看；播放列 iPhone 安全區需實機。
- 已知：混合任務若後端仍等聽力／發音步驟，畫面步驟全完成但狀態仍「待完成」（需改後端完成判定）。
- PR #623（先聽一次）2026-10-19 已部署，正式站 chunk 含 `speaking-step-row`。

### 口說「先聽一次」移到步驟列（2026-10-19，分支 `feat/speaking-listen-once-button`，只改前端，隨 PR 上線）

- `SpeakingPracticeSteps` 新增 `.speaking-step-row`（步驟 + `SpeakingHeaderTools` 插槽）；兩個關卡頁標題列移除插槽；`SpeakingLessonPreparation` 文字改「先聽一次」（aria「先聽一次本關教材」），忙碌時改灰色「評分後再聽」。
- 驗證：口說相關 5 個測試檔 102 項；本機 320／375／412／1280 截圖無溢出。
- PR #622（轉文字加速）已於 2026-10-18 部署，正式站 main.68f7342d 含 worker v=3。

### 口說轉文字加速（2026-10-18，分支 `feat/speaking-faster-local`，只改前端，隨 PR 上線）

- 擁有者要求單題等待約 3 秒內：`localSpeakingRecognizer` 大模型改為單次超過 3 秒（原 8 秒）就換小模型；`worker.mjs`（v=3）載入後先用 1 秒靜音暖機並回報 `warmupMs`，大模型暖機超過 3 秒就在第一題前改載小模型。
- 不剪錄音前後空白：Whisper 固定以 30 秒視窗計算，剪掉也幾乎不會變快。
- 計時 migration 檔改名為正式版本 `20261018104520_speaking_local_client_timing.sql`。
- 上一批部署驗證（PR #620）：計時 migration 已套用正式 `20261018104520`（`authenticated` 不能執行摘要函式）；pronunciation-coach v64 由 main 部署，和 main 16 檔一致；OPTIONS 200（max-age 7200）、未登入／錯誤 token 401；正式站前端含計時程式。

### 電腦版學生頂端列：名字移到左邊（2026-10-18，分支 `fix/student-navbar-account-left`，只改 CSS）

- `StudentNavbar.scss`：1280px 以上 `.ae-student-desktop-account` 改 `display: contents`，名字 chip 排到 Lv 卡片左邊，通知與登出留右邊；平板／手機不變。
- 驗證：本機 3000 以 Test 2 看 1920、1280、1024、768 寬，無重疊；未跑測試與 build（純樣式）。

### 口說評分計時（2026-10-18，分支 `feat/speaking-timing`，接在 PR #619 之後；需 migration＋pronunciation-coach 部署）

- 前端：`utils/speakingClientTiming.js`；`localSpeakingRecognizer.transcribe` 回傳 transcribeMs／inferenceMs／model；`pronunciationCoachService` 送 `client_timing`，並記錄送評分與再確認往返，附在下一次。
- 後端：`pronunciation-coach` `sanitizeClientTiming`，本機請求完成時寫入 `speaking_local_reading_requests.client_timing`。
- Migration `20261018104520_speaking_local_client_timing.sql`：欄位（物件、≤1 KB）＋ `speaking_client_timing_summary_v1`。
- 驗證：前端 64 項、後端 40 項（local-handler 新增計時 1 項）、SQL 2 項（PGlite）。

### 再確認沒過的顯示修正（2026-10-18，分支 `fix/recheck-display`）

- 擁有者以管理員試用：念 "It is a bar"（答案 car），Azure 正確判定沒過，但畫面「系統聽到」顯示 Azure 依參考句辨識的 "It is a car."、顯示 81 分、提示出現兩次。
- 修正（只改前端）：Recorder 再確認時保留本機辨識文字 `local_recognized_text` 作為「系統聽到」；再確認沒過不顯示分數；SpeakingPracticeSteps 對 `rechecked` 結果不重複顯示 feedback。測試：Recorder 新增 1 項；口說相關 8 個測試檔 198 項通過。

### Azure 再確認上線驗證（2026-10-18，PR #618）

- Migration `20261018072826` 已套用（擁有者同意）；`pronunciation-coach` v62 由 main 部署，部署前確認線上 v61 與合併前 main 一致，部署後 16 檔逐檔與 main 相同；OPTIONS 回 max-age 7200，無登入／錯誤 token 皆 401。
- 前端：Cloudflare 正式站 main.7ed5298b，含再確認樣式。
- `recheck_mode` 已依擁有者同意改為 `staff`（只有管理員試用）；改為 `all` 前需擁有者確認。
- 注意：本次 migration 在 PR 合併前從功能分支套用，內容與合併後 main 相同；之後依規則先合併再套用。

### Azure 再確認與費用上限（2026-10-18，PR #618；migration 已於 2026-10-18 套用正式 `20261018072826`（擁有者同意），pronunciation-coach 於合併後由 main 部署；再確認預設 off，擁有者同意先開 staff）

- Migration `20261018072826_speaking_azure_recheck_and_letter_cap.sql`：`speaking_azure_cost_policy`（recheck_mode off／staff／all、每日 5、同題 2、每月 600 秒、字母＋拼字每月 2250 秒）；attempts／requests 新增 `recheck_of_attempt_id`（唯一）；`reserve_speaking_azure_recheck_request_v1`；A–Z 與拼字預約加每月秒數上限（以線上定義為基礎）；`unified_cost_month_v1` 的 Azure 含 `azure_sentence_recheck`。
- 後端：`speaking-completeness.localRecheckCandidate`、新檔 `speaking-azure-sentence.ts`（REST、逐字判定、challenge 失敗不回答案）；`pronunciation-coach` 本機沒過且接近時回 `recheck`，新增 multipart `azure_sentence_recheck_v1`（以存下的本機文字重判、預約、Azure、存 attempt）。
- 前端：`submitSpeakingRecheck`（20 秒逾時）、Recorder 再確認狀態與退回本機結果、「發音評分」標籤、精簡提示；`letter_monthly_budget_exhausted` 納入額度錯誤。
- 正式資料庫唯讀確認：`speaking_audio_budget_policy` 實際為每人 7200 秒／全站 360000 秒（非 repo 初值）；A–Z 預約原本無每月上限；拼字 provider 亦為 `azure_alphabet_basic`。
- 驗證：後端 51 項（completeness、azure-sentence 新檔、local-handler 新增 5 項、alphabet、flow）；前端 8 個測試檔 180 項。Migration 隔離驗證：`scripts/speaking-azure-recheck-sql.test.mjs` 於 PGlite 0.5.10（裝在暫存資料夾、以 PGLITE_MODULE 指定，未改 package.json）執行真實 ledger／每日場次／月預算 migration 後套用本 migration，7 項通過（開關、單筆只能一次、他人／已通過／逾時拒絕、每日 5／同題 2、每月 600 秒且不占每日 10 輪、字母＋拼字 2250 秒、權限）。正式套用後唯讀確認：policy 為 off／5／2／600／2250、authenticated 無執行權、A–Z 函式含月上限、成本函式含再確認、本月字母用量最高 168 秒。`guardian-email` 錄音次數尚未排除再確認那筆（每天最多 5 筆）。

### Azure 複查 第 1 階段：沒過時顯示系統聽到（2026-10-18，PR #617，合併即部署）

- `src/utils/speakingWordDiff.js`：與伺服器 `speaking-completeness.ts` 相同的正規化、縮寫展開、LCS 與 th 對齊，只供顯示。
- `SpeakingPronunciationRecorder`：本機評分沒過（非 uncertain、非 Azure 字母）時顯示 `recognized_text`；easy＋standard_sentence（含空字串題型）且有 `model_answer` 時另列題目並標出不同字（`.is-off`）。
- 驗證：speakingWordDiff 4 項、Recorder 新增 2 項；相關 4 個測試檔 72 項通過。
- 第 2、3 階段（伺服器接近判定、Azure 複查）待擁有者決定上限後再做；調查計畫重點：通過需 PronScore≥70（complete_question 規則）、A–Z 目前無每月個人上限。

### 拼字標出正在拼的空格（2026-10-18，PR #615，已部署；正式站 main.aeb6cbd9）

- `speakingGuidedSteps.spellingFocusIndex`：只拼其中一格時回傳第幾格（-1 表示全拼）；`WorkbookOnePictureChallenge` 拼字步驟把非目標空格填答案（`.answer-given`）、目標空格加 `.is-spell-target`；相鄰空格視為同一格。測試 40 項通過。

### 下一步：本機先判、接近才送 Azure 複查（擁有者 2026-10-18 同意方向；每人每月全部服務成本目標約 NT$35）

- 計畫調查中，尚未實作；屬重大改動（評分流程、付費服務、可能新增 migration），實作與部署前需再取得同意。

### 口說評分加速 第 2 步：進度背景存檔（2026-10-18，PR #613，2026-10-18 已部署；正式站 main.cc9b2716）

- 依據：答對時 `pronunciation-coach` 已寫入 attempt（answer_match 由伺服器判定），之後的 `speaking-challenge complete_question` 只標記進度（正式站平均 1155ms、p90 1848ms），原本畫面等它完成才播音效／換題。
- 改為：`TextbookSpeakingChallenge.saveInBackground` 先把題目標為完成，`markComplete` 以 `utils/retryTransient`（無狀態碼或 5xx 重試，1s、3s）背景存；最終失敗或 hint_used 時改回未完成並顯示 `speaking-save-notice`。`WorkbookOnePictureChallenge.handleCorrect` 不再 await，停 `correctPauseMs`（1200；有 `pronunciation_tips` 為 2600）後換題，存檔失敗把該題加回本輪最後；最後一題等所有存檔完成才結算。A–Z（foundation round）不變。
- 與原計畫差異：未把評分搬到瀏覽器（第二級需隱藏答案，且不會出現「先顯示通過、伺服器後來不通過」）。
- 驗證：口說相關 10 個測試檔 177 項通過（含 `retryTransient` 3 項、背景存檔失敗重排 1 項）。

### 2026-10-18 部署紀錄（PR #607–#611，擁有者同意「全部合併並部署」）

- 合併：#607 文件、#608 拼字 3 次、#609 th 放寬、#610 預檢快取（四者先在本機整合，測試 274 項與 `CI=true npm run build` 通過）；#611 把 `speaking-completeness.ts` 的 `\u` 正規式改成等價寫法（部署工具會解碼 `\uXXXX`）。
- Edge Function：部署前確認線上 `pronunciation-coach` v60、`speaking-challenge` v85 與合併前 main 一致；部署 `pronunciation-coach` v61（15 檔）、`speaking-challenge` v86（19 檔），部署後逐檔比對與 main 相同；OPTIONS 回 `access-control-max-age: 7200`，無登入／錯誤 token 皆 401。
- 前端：Cloudflare 正式站 main.ea2525ac，407 分檔含拼字次數與 th 提醒樣式。
- 未驗：學生實際錄音通過 th 案例、iPhone 實機。

### 口說評分加速 第 1 步：預檢快取（2026-10-17，PR #610，2026-10-18 已部署）

- 量測（正式站 24 小時）：本機轉文字估 1～8 秒（base 模型超過 8 秒才換 tiny，未記錄實際值）；`pronunciation-coach` POST 平均 783ms、p90 1046ms；答對再呼叫 `speaking-challenge` POST 平均 1155ms、p90 1848ms；兩者每次都有 OPTIONS 預檢約 270ms。45 次 POST 全部 200。
- 本步：`pronunciation-coach`、`speaking-challenge` 的 CORS 加 `Access-Control-Max-Age: 7200`，瀏覽器快取預檢。需重新部署這兩支 Function。
- 下一步（擁有者已同意方向）：② 轉完文字在瀏覽器以同一套規則先顯示結果，伺服器評分與存進度改背景（規則版本不符則等伺服器；存檔失敗自動重試，最終失敗提示「剛剛沒存到，請再念一次」；整輪結算前確認全部存好）；③ 記錄轉文字實際秒數再調模型門檻。

### 口說評分 th 放寬（2026-10-17，PR #609，2026-10-18 已部署）

- 起因：擁有者念 "It is her mouth." 兩次都被辨識成 "mouse"，完整度 75 但答案字不符而不通過。
- 後端：`_shared/speaking-foundation-answer.ts` 新增 `thSoundAlikes`／`alignThSoundAlikes`（答案字含 th 時，th→s/f/t/d/z，字尾 th 可再加 e，視為同字），用於 `matchesChildFriendlySentence` 與 `speaking-completeness.ts` 的 `readingCoverage`；通過時回傳 `pronunciation_tips` 與提醒文字。只影響 `pronunciation-coach`（`speaking-challenge`、`speaking-content-manager` 未使用被改函式，不需重新部署）。
- 前端：`SpeakingPronunciationRecorder` 通過時顯示黃色 th 提醒。
- 驗證：`scripts/speaking-completeness.test.mjs` 17 項（含新增 th 案例）、`speaking-local-handler` 11 項、Recorder 43 項通過。`test-speaking-foundation-answer.mjs`、`test-speaking-pronunciation-reference.mjs` 在未改的 main 上即失敗（舊原始碼比對），與本次無關。

### 拼字 3 次機會（2026-10-17，PR #608，2026-10-18 已部署）

- `GuidedSpellStep`：填滿才判斷；拼錯整排標紅 0.9 秒後清空，不標個別字母；填滿後鎖住刪改；`SPELL_TRIES = 3`，3 次錯呼叫 `onFail`（`SpeakingPracticeSteps.onSpellFailed` → `WorkbookOnePictureChallenge.skipQuestion`），題目不算完成、下一輪再出現。只改前端。
- 驗證：口說相關測試通過（含新增 3 次失敗案例）；本機 412 截圖（剩餘次數、3 次失敗）。

### 口說麥克風心跳＋關卡頂列一排（2026-10-17，分支 `feat/mic-button-heartbeat`，PR #606，2026-10-17 已合併並部署）

- 麥克風：無光暈、心跳動畫；錄音中綠色打勾「說完了」（`SpeakingPronunciationRecorder.jsx`、`SpeakingMinimalLevel.scss`）。
- 頂列：拿掉頁碼（P.x）；「先聽本關教材」用 portal 放進關卡標題列（`SpeakingHeaderTools`＋`SpeakingHeaderToolsContext`），與題數進度同一排；標題列不存在時（讀取／結果）仍在上方。
- 拼字：`gapAnswersFromPattern` 比對前去掉句尾中文提示括號（P4 的 10 題原本因此沒有拼字）；`spellingPlan` 超過 10 個字母只拼最長字、只顯示那一格；字母格依最長字以 `cqw` 縮小。
- 一畫面：句子 >60／>110 字元縮小字級（`is-long`／`is-very-long`），`max-height: 740px` 縮小圖片、字母方塊、麥克風與間距。正式題庫 92 題看圖補句以 P11、P24、P4、P90 最長情況實測：375×667、412×844、1280×800 拼與念兩步卡片都在畫面內、無側向溢出；320×640 的 P11／P4／P90 仍需少量捲動（16–97px）。
- 驗證：口說相關 7 個測試檔 134 項通過；本機 320／375／412／1280 截圖。只改前端。
- 部署：合併 commit 563f088a；`CI=true npm run build` 成功；正式站 main.a68f1844 引用的 407 分檔（css ee6bceb8、js aa2c50b7）與本機建置雜湊相同，含新樣式（心跳、頂列、一畫面）。未在實機 iPhone 驗證。

### 外觀只限管理員、其他人固定淺色（2026-10-17，分支 `feat/light-theme-for-students`，尚未部署）

- `ThemeContext` 新增 `canChoose`（localStorage `ae-theme-admin`）；非管理員 resolved 一律 light。`ThemeRoleBridge`（AuthProvider 內）在登入確定後依 role 設定；`index.html` 開機腳本只有管理員旗標才套深色，避免學生先閃深色。MainNavbar 外觀列只給 admin；StudentNavbar 與 StudentSettings 移除外觀。
- 每題片段（聽這題）：擁有者 2026-10-17 試聽 WB2 P4 發現題號與截斷，決定不要單句聽力；正式庫 906 筆片段全部改為 archived（可回復），程式保留但不顯示。
- 驗證：theme／Navbar／StudentSettings 60 項通過；`CI=true npm run build` 成功。

### 教學影片在平台內播放＋觀看紀錄（2026-10-17，分支 `feat/lesson-video`，PR #604）

- 前端：`LessonVideoDialog`（YouTube IFrame API、youtube-nocookie、rel=0、fs=0；每秒取樣只累計連續播放，看滿 80% 送 complete；hidden 暫停並送 pause_hidden；播放時暫停頁面上的 audio；portal＋背景鎖捲）；`MusicCard` 的「看影片」改開視窗（lazy 載入），Playlist 在口說聽力準備頁也顯示（context=speaking_prep）。段落取自 `workbookVideoChapters`（本頁章節到下一章節）。
- 後端（待部署）：`learning-activity` 新增 `video_watch`（start／complete／pause_hidden；activity_type=other、key video-start／video-watched／video-pause-hidden；complete 需同 session 的 start 且經過時間 ≥ 片段 80%；每小時 120 筆；只記學生）。`weekly-report` 回傳 `video`＋家長摘要一行；`guardian-email` 多「教學影片：看完 X 段」，暫停與 video-start 不算活躍日。無 migration。
- 驗證：相關前端 405 項＋影片 5 項、`test:weekly-attention` 10 項通過；`CI=true npm run build` 成功；本機 320／412／1280 截圖（真實 YouTube 嵌入）無溢出。
- 部署紀錄（2026-10-17，擁有者同意）：部署前確認線上版本與指紋未變；`learning-activity` v52、`weekly-report` v52、`guardian-email` v55，逐檔／逐段比對與 repo 一致，三者 OPTIONS 200、未登入／壞 token 401。前端隨 PR #604 合併。

### Cloudflare 建置失敗：npm 10 套件清單相容（2026-10-17，分支 `fix/npm10-lockfile`）

- 症狀：PR #602 合併後 Workers Builds 失敗（重試亦同），安裝階段 `npm ci` EUSAGE：lock 的 picomatch@2.3.2／yaml@1.10.3 不滿足 4.0.7／2.9.1。Cloudflare 環境為 npm 10.9.2＋node 24.21.0；lock 自 9/20 未變，先前建置成功。
- 重現：Windows 的 npm 10 不會報錯；在 WSL Linux（node 24.21.0）以 npm 10.9.2 `ci --dry-run` 完整重現。原因是 fdir、postcss-load-config 的選用 peer（picomatch ^4、yaml ^2）在 Linux 的 ideal tree 被放到根目錄。
- 修正：以 npm 10.9.2 在 Linux 執行 `install --package-lock-only`，只變動 13 筆：根目錄 picomatch→4.0.7、yaml→2.9.1，原本需要 2.x／1.x 的套件改用各自巢狀副本；其他套件版本完全不變。
- 驗證：Linux npm 10.9.2 `ci --dry-run` 通過；Windows npm 11 `npm ci` 重裝、`CI=true npm run build` 成功、口說相關 260 項測試通過。
- 9/19（`6f57ed57`）曾發生同類問題；之後若 Cloudflare 再換 npm 版本，可用同樣方式在 WSL 以對應版本重建 lock。

### 跟著念三步：聽 → 拼 → 念（2026-10-17，分支 `feat/speaking-guided-steps`，尚未部署）

- 只改前端，無 migration、無 Function。`utils/speakingGuidedSteps.js`（由 sentence_pattern＋model_answer 算出空格答案、步驟順序、字母方塊）；`SpeakingGuidedSteps.jsx`（步驟條、聽、拼）；`SpeakingPracticeSteps` 在 easy 依步驟顯示，念的步驟才出現完整句與麥克風；`WorkbookOnePictureChallenge` 念之前只顯示挖空句。「聽這題」改為大顆黃色按鈕（擁有者回報不明顯）。
- 驗證：口說相關前端 21 組全過（含新 `SpeakingGuidedSteps`、`speakingGuidedSteps` 共 10 項）；`CI=true npm run build` 成功；本機假資料 320／412／1280 截圖無溢出。
- 擁有者決定：片段含答案（先聽再拼）、拼字用點字母／打字、三步只當練習不影響通關。
- 下一步：擁有者確認後合併上線；之後做 YouTube「看完整影片」按鈕。

### 每題片段「聽這題」第一階段（2026-10-16，分支 `feat/speaking-question-clips`，已部署）

- 資料表：`speaking_question_media_clips`（migration `20261016140406`，擁有者 2026-10-16 同意，已套用正式庫）。音檔（track_id＋起訖毫秒）或 YouTube（11 碼 id＋起訖毫秒），draft／approved／archived，每題每類型最多一個核准，RLS 開啟、只給 service_role。驗證：RLS true、0 policy、anon／authenticated 無 select、7 個索引、0 筆。預留 `private_object_key` 供日後改用預先剪好的小檔。
- 後端：`_shared/speaking-question-clips.ts`（驗證、只在 easy／示範／純練習給片段、每條音軌只簽一次網址）。`speaking-challenge` question_set 回傳 `clip`（讀取失敗不影響關卡）；管理端改為獨立新 Function `speaking-clip-manager`（只限 admin，`list_question_clips`／`import_question_clips`／`review_question_clip`）；原因：`speaking-content-manager` 約 33 萬字元，部署工具無法一次上傳，故不動它。限制：建立新版草稿時片段不會自動帶過去（新版發布後需重新匯入），日後部署 content-manager 時再補。
- 前端：`SpeakingQuestionClip`（獨立 audio、不經 MusicPlayer、不呼叫 record-play，播放時回報 busy 避免誤記專注度）；放在 `SpeakingPracticeSteps` 與老師唯讀預覽；管理端 `SpeakingQuestionClipReview`（匯入片段腳本 JSON、試聽、核准、移除）。`SpeakingActivityContext` 拆成獨立小檔，錄音元件改用它（順便修好錄音元件測試載入 Firebase 失敗）。
- 驗證：`test:speaking-clips` 7 項；口說相關前端 22 組 266 項通過；`CI=true npm run build` 成功；本機假資料 320／412／1280px 無橫向溢出。
- 擁有者決定（2026-10-16「都照建議」）：片段含答案（先聽再拼）；拼字用點字母或打字；三步流程取代「跟著念」當練習，通關／獎勵仍看「自己說」；接受片段網址指向整條音軌的風險。
- 部署紀錄（2026-10-16，擁有者「同意部署並合併」）：`speaking-challenge` v85（19 檔逐檔比對與 repo 一致）、`speaking-clip-manager` v1（新）；三者 OPTIONS 200、未登入／壞 token 401。PR #601。
- 下一步：由管理員匯入 Workbook 3 P4（題組 37，音檔 114）並試聽核准。第二階段：三步流程與拼字、YouTube 片段與「看完整影片」按鈕（不綁獎勵，遵守 YouTube 規定）。
- 已知：正式庫 `academy_class_change` migration 版本為 `20261015031133`，repo 檔名為 `20261015120000`，內容未變，日後整理時對齊。

### 口說專注度＋家長 Email 專注度（2026-10-16，分支 `feat/speaking-attention`）

- 已上線（2026-10-16）：PR #597（含 #595 深色第二階段、#596 對話按鈕）合併為 main `e6ed4dfd`，Cloudflare Workers Builds success；正式站 asset 已含 `speaking-easy-answer__cue`、`speaking-session-topbar`、`weekly-student__focus` 等新類別。
- 本批：`learning-activity` 新增 `speaking_attention`（reason：idle／hidden／left_prep；activity_type=`other`、key=`speaking-pause-*`，因資料表 CHECK 只允許 login/listening/conversation/ai/other，不需 migration；只記學生、每小時 60 筆）。前端 `useSpeakingAttention`（SpeakingAdventureSession 內）、聽力頁鎖定導回時記 left_prep。`weekly-report` 新增 `speaking_attention`（`buildSpeakingAttention`，分母為本週 `speaking_challenge_question_progress` 完成題數）與家長摘要一行；`guardian-email` 加入聽力／口說專注度（整十）並排除暫停事件計入活躍日。
- 驗證：前端相關 423 項、`test:weekly-attention` 9 項通過；`CI=true npm run build` 成功。
- 擁有者 2026-10-16 指示「部署全部」：三個 Function 於合併後部署，部署紀錄見下方更新。
- 每題片段（第三級「聽了說」前置）：Workbook 3 P4 本機試做通過（擁有者試聽「聽起來很好」，不要題號）；腳本在 scratchpad（clipper.py），尚未建立資料表，下一步需擁有者同意 migration。

### 口說等級：跟著念／自己說＋關卡視窗精簡（2026-10-16，分支 `feat/speaking-levels`，PR #597，前端尚未部署）

- 第 1 階段（前端）：新增 `src/constants/speakingLevels.js`（easy＝「跟著念」、challenge＝「自己說」）；關卡視窗拿掉書本圖示與「依教材頁序完成」，標題改為「P.x 主題」、資訊改「題數／通過 X/Y 句」、規則一句話；讀取畫面、關卡標題、規則、結束動畫同步。未解鎖頁「回到地圖」回到同一本地圖。
- 第 2 階段：`speaking-challenge` 移除 easy 模式把看圖挖空句答案清空的特例，**已部署 v84（2026-10-16，擁有者同意）**；以線上版為基礎，部署後逐檔比對 18 個檔案與 repo 完全一致，OPTIONS 200、未登入／壞 token 401。舊前端在第一級會同時看到挖空句與參考答案，新前端合併後改為圖片＋完整句子。部署過程中 MCP 工具會把 `\u005B` 轉成 `[`，故 `_shared/speaking-pronunciation-reference.ts` 正規式改寫為等價的 `\[` `\]`（以多組字串比對結果相同；v81–v83 短暫為錯誤正規式，但本 Function 不呼叫該段程式，無影響）。前端 `WorkbookOnePictureChallenge`：兩級都顯示圖片，第一級顯示完整句子並隱藏重複的參考答案框。
- 驗證：口說相關測試 255 項通過；`CI=true npm run build` 成功；關卡視窗 320／375／412／768／1280px 淺色／深色無溢出；本機假資料看過看圖挖空句兩級畫面。
- 待辦（依序）：第 3 階段 `practice_queue` 後端（需同意部署）；第 4 階段「我的進度」還要再練 N 句與清單頁；第 5 階段第三級「聽了說」（剪教材音檔存入 `speaking_question_audio`，涉及模式值／CHECK 與 R2，須先規劃並取得同意）。
- 待擁有者確認：文件寫「同關每日正式完成一次」，程式目前只限制 A–Z；本批維持程式現狀。

### 英文對話「開始回答」按鈕不再蓋住底部導覽列（2026-10-16，分支 `fix/conversation-dock-above-nav`，尚未部署）

- 擁有者回報：對話頁的「開始回答」按鈕會擋住導覽列。在本機以學生身份重現：手機與平板（≤1279px，學生有底部導覽列）時，固定在畫面底部的按鈕正好疊在導覽列（我的進度／教材／冒險）上。
- 修正：`ConversationUXGuard.scss` 有底部導覽列時，按鈕抬高到導覽列上方（`--student-bottom-nav-offset` + 78px），頁面底部留白同步增加。只改樣式；電腦版與老師／管理員版位置不變。
- 第二個問題（擁有者在管理員手機版側邊選單看到）：按鈕圖層 `z-index: 1800` 高於側邊選單（1045）與遮罩（1040），蓋住選單底部的「登出」。改為 `1020`（仍在頁面內容上方、低於導覽列與選單）。已在擁有者的瀏覽器分頁確認登出鈕可見。
- 驗證：390px 學生手機畫面導覽列完整可見；管理員手機版選單打開時登出鈕不被遮住；`CI=true npm run build` 成功。

### 深色模式第二階段（2026-10-15，分支 `feat/dark-mode-phase2`，尚未部署）

- 色票：`--ae-border` 改半透明白；新增 `--ae-success-bg／danger-bg／warning-bg／info-bg／purple-bg`（半透明色底）。批次腳本 `codemod9`：飽和的粉彩底色（chips、badges、tiles，共 287 處）依色相改用對應色底；`codemod10`：近白半透明背景（11 處）改用 `--ae-surface-glass`。淺色後備色不變。
- 驗證：以 Sass 編譯 main 原檔與現檔，還原後備色後比對，74 個樣式檔淺色輸出一致；主題測試 8 項（色票防呆含新色底）；本機以自動檢查掃過學生（20 頁，390px）與管理員／老師／學生（50 頁，1100px），空資料狀態下僅管理員口說挑戰預覽頁偏白（遊戲美術，刻意保留）。
- 刻意不做：把主要按鈕改成「淺底深字」反相。原因：全站按鈕以 `--ae-solid` 底配固定白字，反相要逐一確認每個按鈕的字色，風險高於收益；目前深色下主要按鈕為深灰底白字。
- 限制：自動檢查用空資料，資料多的頁面（表格、清單）若有顏色問題需靠實際截圖回報。

### 每週報告精簡（老師／管理員）＋專注度（2026-10-15，分支 `feat/weekly-report-attention`，尚未部署；兩個 Edge Function 已於 2026-10-15 經擁有者同意部署）

- 需求：管理員版太雜，要像學生版精簡、讓家長一眼看到學了／聽了／會了多少、還可加強什麼與作業完成；另加專注度（放著不動自動暫停、切換頁面暫停）。
- 資料調查：`listening_coverage_sessions` 沒有暫停原因；專注度需要新記錄。不新增資料表／migration：重用 `student_activity_events`（`activity_type=listening`，key `pause-idle`／`pause-hidden`，metadata 只有 track_id）。其他讀取該表的功能只取 `conversation` 類型，不受影響（已查 weekly-report、guardian-email）。
- 後端：`learning-activity` 新增 `listening_pause`（只記學生、原因白名單、每小時最多 120 筆）；`weekly-report` 新增 `attention`（`attention.ts` 純函式，6 項測試）與家長文字摘要的專注度一行。專注度以整週為單位：起算日 `ATTENTION_TRACKING_SINCE=2026-10-19`（週一），只有整週都在起算日之後的週別才顯示；前端需在 10/19 前上線，否則首週資料不完整。
- 前端：`MusicPlayer` 只在既有的「切換頁面暫停」與「還在學習嗎？倒數結束」兩處多送一個事件，不改任何計次、防掛機或獎勵判斷；`WeeklyReportParent`（含 `WeeklyAttention`）取代老師／管理員版頁首大量內容，圖表收進折疊；學生版補「這週沒有作業」。
- 驗證：`npm run test:weekly-attention` 6 項、`WeeklyReport*`／`WeeklyReportParent` 16 項、MusicPlayer 相關測試通過；本機以假資料看過淺色／深色與三種專注度狀態。
- 部署紀錄（2026-10-15，擁有者同意）：`learning-activity` v50（新增 `listening_pause`）、`weekly-report` v50（新增 `attention` 與家長摘要一行）。以線上版本為基礎加入新功能，其餘程式碼不變；部署後驗證：未登入 401、壞 token 401、CORS 正常。含已登入路徑的實測需等前端上線後由真實使用觀察。
- 擁有者決定（2026-10-15）：專注度以一個禮拜為單位，起算日為 10/19（週一）；前端須在 10/19 前上線。

### 問題回報（網站出問題時自動跳出並回報）（2026-10-15，分支 `feat/system-problem-report`；後端已部署，前端尚未部署）

- 設計經審查代理（唯讀）檢查後調整：不新增資料表／migration，重用 `support_tickets`（category `other`、主旨前綴「【系統回報】」、`priority` 崩潰與載入失敗為 urgent）。
- 後端：`support-manager` 於 2026-10-15 經擁有者同意部署為 v38（verify_jwt=false 不變）。新增 `system_report`：身分只信任 token 驗證後查到的學生資料（前端傳的姓名、信箱忽略；查不到學生一律匿名，用占位信箱）；診斷資訊清理（JWT、Bearer、簽名網址、email、長字串；只留路徑、堆疊前 5 行）；去重（report_id、同人同錯誤 1 小時內未結案）；三層限流（登入者 3／小時、匿名 20／小時、全站 60／小時）；一般客服表單拒絕冒用前綴，且計數排除系統回報；`list` 加 `kind` 篩選。線上 Netlify 測試網址已從允許來源移除（本來已停用）。
- 部署後驗證：冒用前綴被拒（400）、匿名回報成功並正確忽略冒充的姓名／信箱、token 與 email 被遮蔽、同一 report_id 重送回傳既有案件、未登入 list 401、非允許來源 403。測試留下兩筆案件（#2、#3），已標示為已關閉。
- 前端：`src/systemReport/`（錯誤邊界、對話框、重整次數保護、待補送回報、捲動位置還原、載入失敗偵測與新版本自動重整一次）；`index.js` 外層邊界＋`App.jsx` 內層邊界（換頁自動清除）；`AdminSupport` 加兩個分頁與緊急標記。
- 驗證：`npm run test:system-report`（後端清理邏輯 9 項）、`src/systemReport` 元件測試 14 項通過；`CI=true npm run build` 成功；本機觸發載入失敗後，淺色與深色對話框顯示正常。
- 不做／第二階段：「連續服務失敗」提示條、離線偵測進階處理；後端故障時刻意不提供重新整理（`AuthContext` 取不到使用者資料會登出）。

### 公開首頁固定淺色（2026-10-15，分支 `feat/landing-always-light`，尚未部署）

- 擁有者要求根目錄維持淺色較專業。`useForcedLightTheme()`（`src/theme/ThemeContext.jsx`）讓 `Showcase` 顯示期間固定淺色、離開後恢復使用者選擇；`public/index.html` 開機前腳本對 `/`、`/showcase` 直接用淺色避免閃黑；首頁選單移除外觀選項。
- 驗證：主題測試 5 項通過、`CI=true npm run build` 成功。注意：`Showcase.test.jsx` 兩項測試在 main 上本來就失敗（文案改過、測試未更新），與本次無關，待另案修正。

### 建立作業：名稱自動帶入、拿掉說明欄（2026-10-15，分支 `feat/assignment-auto-title`，尚未部署）

- 擁有者要求：作業名稱沿用「日期＋班級＋功課」，說明欄不需要。
- 修改：新增 `assignmentTitle.js`（含測試）；`TeacherAssignments.jsx` 自動帶入名稱（老師改過就不覆蓋、清空恢復），自動名稱不存進草稿；移除「作業說明」輸入欄（複製作業時說明清空）。後端與資料表不動（`description` 欄位仍可為空）。
- 驗證：`TeacherAssignments`／`assignmentTitle`／services 測試 100＋9 項通過；`CI=true npm run build` 成功。
- 待擁有者決定：教材可選範圍。目前前端與 `assignment-manager`（Edge Function，三處檢查）都限制為「班級目前生效的教材」；若要讓建立作業時可選任何教材，必須改後端並處理學生是否有該教材使用權，屬權限變更，需另批准。

### 作業頁迷你播放器：展開按鈕不再壓住播放鍵（2026-10-15，分支 `fix/mini-player-toggle-overlap`，尚未部署）

- 擁有者回報：在作業頁點開音檔再縮小，迷你播放器看起來怪。原因：窄螢幕（≤900px）下，絕對定位在右上角的「🎧 展開播放器」按鈕疊在播放鍵上。
- 修正：`Containerfull.scss` 在 ≤900px 的迷你播放器上方留一排（`padding-top: 34px`）給按鈕。只改樣式；在使用者分頁預覽後確認不重疊（按鈕 y 666–695、播放鍵 y 712–754）。
- 驗證：`CI=true npm run build` 成功。

### 深色模式改為黑白灰、補齊漏換的頁面（2026-10-15，分支 `fix/dark-mode-monochrome`，尚未部署）

- 擁有者回報：點名、帳號、教材、AI 發音教練、API 成本等頁面顏色怪（深色字壓在深色底、淺色底配淺色字），且不要藍字，要黑底白字。
- 根因：①批次換色漏掉 SCSS 變數（`$navy`）與頁面自訂 CSS 變數；②壓縮成同一行的相鄰宣告每隔一個被略過（正規式吃掉前後分隔字元）；③中間亮度的底色（黃、灰）沒一起變暗；④色票檔被批次工具改成自己指向自己。
- 修正：解開變數再分類；改成不吃分隔字元的正規式；亮度 ≥0.62 的底色與淺色漸層一律轉深；藍色底與藍色漸層轉深灰（`--ae-solid`）；強調色改為白（`--ae-accent: #f0f0f0`）；口說大挑戰（有場景美術）維持原本設計；`src/theme/themeTokens.test.js` 防止色票被改壞。
- 驗證：以 Sass 編譯「main 原檔」與「現檔」，把 `var(--ae-xxx, 後備色)` 還原後逐字比對，88 個樣式檔淺色輸出一致（唯一差異是變數定義在別的檔案、值相同）；深色下 8 個頁面（點名、新增教師、離校生管理、班級教材、API 成本、發音教練、教材音檔、口說地圖）對比度全部 ≥4.5；`CI=true npm run build` 成功。
- 仍可能有的問題：登入後其他沒逐頁看的頁面、行內樣式（style=）、非 # 色碼；口說大挑戰刻意維持原樣。
- 提醒：批次腳本一律排除 `src/theme/`。

### 深色模式改為黑底（2026-10-15，分支 `fix/dark-mode-black-palette`）

- 擁有者回報：深色畫面是藍灰底、很醜，要像 ChatGPT／Claude 的黑底白字。原因：#586 合併後我重跑批次腳本，把 `src/theme/theme.scss` 的淺底色變數誤改成文字灰色（頁面底色變灰藍、按鈕淺底淺字）。
- 修正：色票改為黑色系（頁面 #121212、卡片 #1c1c1e、文字 #ececec），`.app-shell`／`.management-page` 底色比卡片更深；`theme-color` 同步。只改 `theme.scss`、`ThemeContext.jsx`、`index.html`，淺色不受影響。
- 提醒：日後若再跑批次腳本，必須排除 `src/theme/`。

### 深色模式第一階段（2026-10-15，分支 `feat/dark-mode-phase1`，PR #586，已發布；#588 已改為黑底，Cloudflare build success）

- 做法：`src/theme/`（`theme.scss` 深色色票、`ThemeContext.jsx`、`ThemeSelect.jsx`）；選擇存 localStorage 鍵 `ae-theme`（light／dark／system，預設 system）；`public/index.html` 開機前小腳本先設定 `data-theme`／`data-bs-theme` 與 `theme-color`，避免白閃；Toast 跟隨主題。
- 全站樣式以腳本批次改成 `var(--ae-xxx, 原色碼)`（背景、文字、邊框、淺色漸層、頁面自訂變數）。**淺色模式不定義任何變數，所以一律落到原色碼**；已用腳本把所有 109 個變動樣式檔還原回原色碼，與 main 逐字相同，確認淺色不變。
- 切換入口：MainNavbar（桌面帳號選單、手機側邊）、StudentNavbar 抽屜、個人資料頁、首頁（ShowcaseNavbar）。
- 驗證：`CI=true npm run build` 成功；相關測試 16 檔 137 項通過；本機假登入截圖檢查深色的學生會員頁、個人資料頁、公開首頁。
- 未完成：老師／管理員各頁、口說大挑戰、圖表／SVG 色、地圖、播放器等僅靠批次替換，尚未逐頁看過；網站內寫死的行內樣式（style=）與非 # 色碼（rgb、hsl、顏色名稱）未處理。PWA 啟動畫面、manifest 維持白底。
- 回復：還原此 PR 即可，淺色不受影響。

### 離校生回訪統計（2026-10-15，分支 `feat/departed-activity-report`，PR #585，已發布；函式已部署）

- 目的：擁有者要保留離校帳號，讓畢業生決定是否付 NT$299；先看離校生有沒有回來登入。
- 後端：新增唯讀 Edge Function `departed-student-activity`（已於 2026-10-15 經 MCP 部署 v1，verify_jwt=false 並自行驗 Firebase token、由資料庫確認 admin；不寫入任何資料、不需 migration）。未登入 401、非允許來源 403 已實測。計算邏輯在 `summarize.ts`（純函式）。
- 前端：`DepartedActivitySummary.jsx`（在 `AdminStudentLifecycle` 選「離校生」時顯示）、`academyStudentService.loadDepartedStudentActivity`。
- 驗證：`npm run test:departed-activity` 4 項、元件測試 3 項通過，`CI=true npm run build` 成功。正式庫目前 0 位離校生，所以畫面會顯示空狀態；未用真實管理員帳號實測。
- 回復：停用前端區塊即可；函式唯讀，可直接保留。手冊 v4.40（尚未部署）。

### 離校生登入說明卡（2026-10-15，分支 `feat/departed-student-landing`，進行中：本機完成、待 PR 合併）

- 背景：擁有者詢問畢業／離校後帳號會不會被刪除，以及能否讓離校生自己決定要不要每月 NT$299 續用。查證（唯讀）：離校只把 `academy_enrollments` 改為 `withdrawn` 並保存班級教材（`process_academy_departure_with_materials`），專案資料庫排程只有 API 成本警示一個、沒有任何自動刪除或停用帳號；管理員手動刪帳號會被付款／兌換紀錄擋下。程式裡**沒有藍新／綠界金流**，只有 Stripe（`billing-manager`、`stripe-webhook`），且 `PUBLIC_SELF_SERVICE_BILLING_ENABLED = false`。
- 修改：`DepartedStudentNotice.jsx`＋樣式（顏色用 `--ae-*` 變數並附淺色預設值）；`MembershipCenter.jsx` 對「role=student、learner_type=academy_student、非在校、且 membership.is_active 不為 true」顯示。線上扣款關閉時按鈕為「聯絡客服」。
- 驗證：`DepartedStudentNotice`＋`MembershipCenter` 測試 14 項通過；`CI=true npm run build` 成功；本機假登入（未提交）390px 檢視版面正常（新手導覽彈窗為假資料造成）。尚未部署。
- 建議（尚未做）：先用現有啟用碼＋轉帳／LINE 販售 NT$299，觀察需求再決定是否接金流；金流若選藍新需向藍新確認是否開通定期定額，且要新做整合與先在測試環境驗證。

### 管理員調整單一學生班級（升班／降班）（2026-10-15，已發布：PR #582／main `9eba515c`，Cloudflare Workers Builds success；migration 與 Edge Function 已先經擁有者同意套用／部署；正式站實際調班尚未操作過）

- 擁有者決定（2026-10-15）：只有管理員可調整；生效日預設今天、可改過去日期（不支援未來日期）；同意先在隔離環境（本機 PGlite）做，正式資料庫套用與函式部署須另行同意。MCP 只能看到一個 Supabase 專案（`alan-english`，即正式庫），沒有獨立測試庫，因此未對任何遠端資料庫寫入。
- 設計：不改舊班級紀錄的 `class_id`（`apply_academy_placement_cycle` 的做法會讓離校教材推算與舊點名失準，且選畢業不走 `process_academy_departure_with_materials`）。改為關閉舊視窗並新增新視窗：舊 `academy_enrollments` 列改狀態 `transferred`（新增，非離校；`withdrawn`／`graduated` 會被 phase 02 權限同步與離校教材邏輯當成離校）、`access_ends_at = 生效日 − 1`；新列 `active`、`enrolled_at = 生效日`，承接原本的 `access_ends_at`／`scheduled_departure_at`。入班當天調整則直接更正班級。權限同步觸發器對舊視窗寫 `revoked`＋「withdrawn」字樣，函式內改寫成 `Academy class changed.`。歷史存於新表 `academy_class_changes`（RLS 開、一般角色無權限）。
- 檔案：`supabase/migrations/20261015120000_academy_class_change.sql`（additive：放寬狀態檢查、新表、`change_academy_student_class()` 僅 `service_role` 可執行）；獨立的 Edge Function `academy-class-change`（`verify_jwt=false`、自己驗證 Firebase 身分並從資料庫確認 `admin`、重新驗證學生與班級、白話錯誤對照；不放進 2,376 行的 `academy-student-manager`，因為這台電腦沒有 Supabase CLI，只能用 MCP 貼上整檔部署，改小函式可避免誤動建立學生帳號與登入卡）；前端 `ClassChangeDialog.jsx`＋`AdminStudentLifecycle.jsx` 的「調整班級」按鈕＋`changeAcademyStudentClass` 服務。
- 驗證：`scripts/academy-class-change-sql.test.mjs` 13 項在 PGlite 通過（載入真正的 phase 01 資料表／同步觸發器與擷取自 phase 02 的權限同步，涵蓋升班、降班、同日更正、連續調整視窗相接、不被當成離校、權限視窗與原因、離校排程搬移、各種錯誤不留半套資料、只影響指定學生、函式與資料表權限）；前端 `ClassChangeDialog`＋`AdminStudentLifecycle` 12 項通過；`node --experimental-strip-types --check` 通過。PGlite 以 `npm install --prefix` 暫存資料夾安裝（專案 package／lockfile 未變）。
- 正式站驗收（2026-10-15）：建置 success；正式站程式內含 `academy-class-change`、`調整班級`、`調整原因`、`升班`、`降班`（中文為編碼形式）；首頁 200。登入後畫面（管理員「在校生／離校生管理」的按鈕與視窗）、實際調班尚待擁有者操作確認。
- 正式環境操作紀錄（擁有者說「同意套用」後）：先唯讀確認正式庫結構與假設一致（狀態檢查原本四種、無同名物件、需要的欄位齊全、僅 2 筆 active 班級紀錄）→ `apply_migration` 名稱 `academy_class_change`（MCP 版本號由工具產生，與 repo 檔名 `20261015120000` 不同，之後若用 CLI `db push` 需 `migration repair`）→ 唯讀驗證：狀態檢查含 `transferred`、函式僅 `service_role` 可執行、新表 RLS 開且 `anon`／`authenticated` 無權限、班級紀錄筆數未變 → 部署 `academy-class-change` v1（`verify_jwt=false`）→ 以無憑證／假憑證／不明來源／GET／預檢對線上函式冒煙測試（401、401、403、405、204）。**尚未用真實管理員實際調班**（會改到真實學生，建議擁有者先拿確定要調的學生試一次）。
- 未做／待辦：①（已完成）正式套用 migration 與部署函式；②先前報告提到的 `academy-student-manager` 新增 action 已撤回（該檔與主線完全相同，線上 v59 未更動）；②未來日期調班（需排程）；③整批升班精靈與 `attendance-manager` 依日期還原名單（舊點名在升班後會被「目前名單」過濾而看不到）；④既有 `apply_academy_placement_cycle` 仍是舊做法且沒有任何程式呼叫它，之後應改用新方式；⑤老師不可調整（依決定）。
- 回復方式：此 migration 只新增不改舊資料；回復＝停用前端按鈕即可；若已有調班紀錄，舊視窗仍以 `transferred` 保存，不需刪除。

### CSV 批次建立英文班學生：範本與說明重做（2026-10-15，分支 `feat/academy-csv-template`，進行中：本機完成，待 PR 合併）

- 起因：擁有者的 CSV 入班日期是 `2026/9/1` 斜線格式，但後端 `academy-student-manager` 只接受 `YYYY-MM-DD`（`isIsoDate`），網頁只在顯示時用斜線，前端沒有轉換，導致誤解與上傳失敗。擁有者桌面的兩個批次檔已另存「_日期修正」版本（原檔未動，未讀取或輸出學生資料）。
- 修改：`src/utils/academyStudentCsv.js` 新增 `normalizeAcademyCsvDate`（接受 `-`／`/`／`.` 分隔與 8 碼數字，無效日期原樣交給預覽報錯）、班級 NFKC＋大寫、去除多層 BOM、範例列防呆（`ACADEMY_STUDENT_CSV_EXAMPLE_NOTE`）、新版範本欄位（必填在前、補家長Email、選填標示）與 `buildAcademyStudentCsvExample`；`AcademyStudentCsvImport.jsx` 改為空白範本／填寫範例兩個下載鈕與「每一欄怎麼填」說明表；後端與資料表未變。舊版範本欄位仍相容。
- 驗證：`academyStudentCsv`＋`AcademyStudentCsvImport` 測試 11 項通過（新增日期轉換、班級修正、兩層 BOM、範本欄位、範例列防呆）；`CI=true npm run build` 成功；本機以假管理員登入（未提交）在 390px／1280px 檢查頁面：8 欄說明、兩個下載鈕、無橫向溢出、無 console 錯誤。尚未部署。
- 點名／升班調查（唯讀，2026-10-15）：CSV 匯入後每班點名表已會依 `academy_enrollments` 即時產生；升班用的 `academy_placement_cycles` 等表與函式已存在但無任何程式呼叫，且 `apply_academy_placement_cycle` 直接改原班級紀錄的 `class_id`（會讓離校教材推算與舊點名名單失準）、選畢業不走 `process_academy_departure_with_materials`。建議分階段：0 CSV 預覽各班人數（低風險）→ 1 新 migration（v2 套用、`transferred` 狀態，需擁有者同意與隔離環境）→ 2 管理員升班精靈 → 3 點名依日期還原名單 → 4 第一次正式升班（需同意）。待擁有者決定 6 個問題（E7 處理、誰能執行、是否記錄起訖日、CSV 是否只建新帳號、點名一班一天、撤回方式）。

### 加入主畫面（PWA）（2026-10-15，已發布：PR #573／main `c86fbde9`，Cloudflare Workers Builds success；iPhone／Android 實機待驗）

- 發布驗收（2026-10-15 00:2x，Asia/Taipei，擁有者說「幫我合併」後合併）：正式站 manifest（start_url `/userinfo?source=pwa`、any＋maskable 圖示、背景白）、`/pwa/*` 圖片（maskable、launch-logo、18 張 iOS 啟動圖）、`/web-push-sw.js`（含空 fetch 監聽、no-cache 標頭）、`/install`（iPhone 只有 Safari 5 步、Chrome 版顯示改用 Safari 提醒）、`/support`（返回在最上方、整頁一個畫面）皆回 200 且內容正確；Edge 載入正式站無 console 錯誤、worker 已註冊、未登入從 `/userinfo?source=pwa` 進入落在 `/`。合併後約數十秒內 `/pwa/launch-logo.png` 曾短暫回 HTML（節點同步），重查已正常。
- 已知限制：iPhone 的 Chrome 加入主畫面時不保存啟動圖，開啟會先黑畫面兩三秒、圖示可能變替代圖（2026-10-14 實測），教學只留 Safari。學生首次設定頁為強制流程，只有「登出」出口。尚未實機驗證：各角色登入後導向、logo 交接是否仍閃動（啟動圖已依各機型狀態列高度位移，僅用 iPhone 17 Pro Max 錄影量測）。
- 後續三個 PR（2026-10-15，擁有者說「幫我合併」後依序合併，main 最後為 `d1ada8fa`）：
  - #575 `f86f8542`：logo 交接不再閃。網頁開機畫面（`#boot-splash`）的 logo 改為 WebP 內嵌在 `public/index.html`（約 50KB，由 `scripts/generate-pwa-assets.mjs` 產生並寫回 index.html），開機畫面一路撐到 `AppLaunchSplash` 離開（確認完登入）才移除，最久 8 秒；iOS 啟動圖的 logo 依各機型狀態列高度下移（`DEVICES` 內第四個數字），與網頁畫面重疊，以 iPhone 17 Pro Max 錄影量測誤差小於 1 像素。
  - #576 `e6baf9ce`：圖片只載入一次。`public/_headers`：`/static/*` 與版本化圖示 immutable 一年、未帶雜湊的圖片一天、字型一週；`StudentAvatarImage` 載入過的網址換頁後直接顯示（模組內 `loadedSources`＋`img.complete` 檢查）；冒險頁書本卡片改用 640×427 小縮圖（`scripts/generate-speaking-book-thumbs.mjs`，35–59KB，原 200–300KB）；學生登入後閒置時預先載入冒險地圖圖片（`src/utils/adventureAssetWarmup.js`，省流量與非 4g 不執行）；統一圓形返回鈕 `BackButton`（客服頁、安裝教學頁、`StandaloneBackLink`）。公開頁面二次開啟實測差異很小（約 120KB 對 125KB），登入後頁面未量測。
  - #577 `20f22683`：口說大挑戰回到地圖時停在目前關卡。`src/utils/centerOnLevel.js`：地圖出現後 2 秒內重複對準（剛離開 → 下一個目標 → 進行中 → 最後完成 → 第一關），使用者動手即停止且同一次進入不再拉回。**根因未確認**：以假登入＋假資料在 Chromium 走遍「關卡列表返回、瀏覽器上一頁、完成後返回、關閉摘要視窗」皆正常，無法重現 iPhone 的問題，修法屬防禦性；擁有者實機確認已不再跳到最上面。若再發生，優先懷疑 iOS WebKit 的捲動行為，可下載 Playwright WebKit 重現（需另行同意下載）。
  - #578 `cb204ea2`（修復）：#577 合併後 Cloudflare Workers Builds 對 `20f22683` **失敗**（正式站維持 #575 版本、未受影響）。原因：雲端以 `CI=true` 建置，ESLint `react-hooks/exhaustive-deps` 警告被當成錯誤（#577 的 `useLayoutEffect` 漏列 `location.key`）；本機用 `CI=true npm run build` 重現並確認補上依賴項後成功。**教訓：高風險以外的前端修改也要用 `CI=true npm run build` 建置後再合併，預覽版用一般建置看不到這類錯誤。**
- 正式站驗收（2026-10-15，#578 建置 success 後）：`/static/*` 回 `immutable` 一年；`/default-avatars/alan-*`、`/trial/*`、`/pwa/*` 一天、`/fonts/*` 一週；`/web-push-sw.js`、`/manifest.json` `no-cache`；6 張書本小縮圖（36–60KB）回 200；口說地圖頁 chunk（`618.ee085071`）含對準關卡程式；`/support`、`/install`、`/login`、`/try`、`/parents` 在主畫面模擬模式下返回鈕尺寸正確（圓形 44px／回首頁 101×44），Edge 載入無 console 錯誤；未登入從 `/userinfo?source=pwa` 進入落在 `/`。登入後頁面（頭貼不轉圈、冒險縮圖速度、各角色導向）仍待實機回報。
  - #580 `4dec9c04`：忘記密碼（`/forgot-password`）、學員啟用（`/academy/student-setup`、`/academy/recover`）、邀請開通（`/academy/invite`）卡片最上方加 `BackButton`（連 `/login`）；本機以 `CI=true npm run build` 建置成功後才合併，正式站驗收：4 頁返回鈕 44×44、點擊回 `/login`、無 console 錯誤。
- 已知與待辦：舊分支 `codex/hide-ai-review-entries-local` 的 12 個提交（擴充版地圖、週報折線圖等）擁有者決定不合併，維持 main 現行版本；2026-10-15 擁有者同意後已刪除該分支（最後位置 `4b807eeb`）、`backup/stash-wip-pre-pwa`（`2689d09f`）與已合併的 PWA 相關功能分支。倉庫為公開，網站優化.md 與圓體 Logo SVG 從未推送，只在本機 `backup/stash-untracked-*` 分支與 stash。正式站 Safari 實機仍待回報：頭貼是否不再轉圈、冒險縮圖速度、各角色登入後導向。
- 最後更新：2026-10-14（Asia/Taipei）。負責：Claude Code 聊天「PWA 加入主畫面」。基準：origin/main（原本在 `codex/hide-ai-review-entries-local` 的未提交變更已收進 git stash 3 筆，未丟失）。
- 目標：手機「加入主畫面」後有 App 圖示；點開先看品牌啟動畫面，再依登入狀態與角色進首頁；全螢幕、無網址列；iPhone Safari／Android Chrome 皆可。
- 作法：`manifest.json` 的 `start_url` 改為既有入口 `/userinfo?source=pwa`（沿用 `RoleHomeRedirect`：主畫面開啟且未登入→公開首頁 /，登入後回 /userinfo；學生→/student/dashboard、老師→/teacher/dashboard、管理員→/admin/dashboard）；啟動畫面與背景改白色（#ffffff）、主題色 #073763；Google 字型改為不擋畫面載入（加快第一次出現畫面）、啟動圖與開機畫面加「Alan English」字樣（同一張組合圖 public/pwa/launch-logo.png），index.html 加開機畫面（僅主畫面模式，React 接手後移除）；圖示拆成 any＋maskable（新圖 `public/pwa/maskable-*.png`）；`index.html` 加 iOS 全螢幕 meta 與 18 張 `apple-touch-startup-image`（`public/pwa/splash/`，由 `scripts/generate-pwa-assets.mjs` 產生）；`RoleHomeRedirect` 載入中改顯示品牌啟動畫面（`src/pwa/AppLaunchSplash.jsx`）；`web-push-sw.js` 加 install／activate／空的 fetch 監聽（不快取、不攔截請求），並在 `src/index.js` 啟動時註冊（與推播共用同一支 worker）；`_headers` 讓 worker 與 manifest 不被快取。
- 已通過：`src/pwa` 3 項與 `RoleHomeRedirect` 5 項新測試（`src/auth`、`src/pwa` 共 23 項通過）；本機 3000 以 Edge 做 Chrome 可安裝性檢查：manifest 無錯誤、service worker 已註冊、無 console 錯誤，僅剩測試無痕視窗造成的 in-incognito；未登入開 /userinfo?source=pwa 會進 /login。
- 返回路徑檢查（2026-10-15，唯讀子代理＋抽查）：學生／老師／管理員登入後頁面都有導覽列，只有口說大挑戰關卡內頁、Boss 預覽、學生首次設定刻意不顯示導覽列（各自有返回／離開）；已補：登入／免費試聽／給家長頁在主畫面模式的「回首頁」鈕（src/pwa/StandaloneBackLink.jsx）、404「尋找教材」連結、Boss 預覽離開的備援頁。未動：首次設定強制流程（只能登出）、口說關卡只回教材地圖。尚未實機驗證。
- 未驗收：Cloudflare 預覽版、iPhone／Android 實機（已登入、未登入、三種角色）；正式部署（需擁有者同意 merge）。不影響一般瀏覽器開網站；iOS 啟動圖只在從主畫面圖示開啟時使用。
- 風險與回復：改動僅前端靜態檔與一支 worker；若異常，移除 `registerServiceWorker()` 呼叫並把 `start_url` 改回 `/` 即可回復；使用者端可刪除主畫面圖示。

### 習作本平台方案第一階段（2026-10-13，已發布：PR #570／main `fdb3bda9`；真實帳號兌換待驗）

- 最後更新：2026-10-13 14:10（Asia/Taipei）。負責：Claude Code 聊天「教材定價與成本統整」；worktree `.claude/worktrees/cost-page-redesign`，基準 main `2f9000c8`。
- 擁有者決定：一本習作本＋平台（聽力＋口說大挑戰）半年 180 天 NT$1,980／一年 365 天 NT$3,280；只能用購買的那一本；先用啟用碼販售（線下收款寄送）；三本 NT$1,380 組合不再販售；習作本印刷每本 NT$300。
- 已完成（本機）：migration `20261013060041_workbook_platform_access_plan.sql`（新增方案 `workbook_platform_access`；`get_student_effective_access` 多回傳 `features.pronunciation`，其餘彙總不變）；`notification-manager` 到期通知納入新方案；`MembershipAdmin` 啟用碼快捷鈕與必選習作本檢查；`membershipPlans.js` 方案名稱；成本試算預設 3,280／印刷 300；PROJECT_LOGIC、AGENTS 第 6 節、手冊 v4.34。
- 已通過：PGlite 隔離執行 migration 與 `loadEffectiveAccess` 6 項（新方案只有聽力＋口說且逐本限制、既有方案結果不變、到期失效、與基本會員疊加、AI 加購無基本會員仍被移除、重跑 migration 不重複）；React 6 檔 37 項；變更檔 ESLint；口說權限／逐本 entitlement 既有契約測試；`git diff --check`。
- 既有失敗（main 相同、與本批無關）：`material-commerce-contract` 第 15 項、`academy-assignment-v2-contract` 第 8、12 項，已用未修改的 main 副本確認同樣失敗。
- 正式環境唯讀查核：正式 RPC 定義與 repo 一致；`subscription_plans.code` 有唯一鍵；RPC 僅 service_role 可執行；目前有效 grant 共 3 筆（academy_internal 2、all_access_monthly 1），沒有 textbook／90 天 grant；`redeem_activation_code` 會把 `access_model = textbook` 的兌換者設為 `textbook_customer`。
- 發布（擁有者明確同意本批正式資料庫與後端）：migration 以正式版本 `20261013060041` 套用，方案 id 13 已建立（不公開、啟用）；套用後重新查詢既有 3 個有效帳號的權限結果與套用前一致，RPC 仍僅 service_role 可執行。PR #570 合併後由 main 部署 `notification-manager` v39（ACTIVE，未登入 401）；Cloudflare 建置 success，正式 `main.0491d60a.js` 與 CSS 含新方案代碼、啟用碼快捷鈕與 3,280 試算。PR #569（移除歷史學費金額）同時合併。
- 未驗收：真實帳號兌換啟用碼後的教材清單、聽力與口說實測；到期通知實際送達；啟用碼快捷鈕桌面／412px／iPhone 畫面。
- 擁有者決定（2026-10-13）：Workbook 6 目前沒有聽力音檔（僅口說關卡），習作本平台方案暫不販售 Workbook 6；補齊音檔後再開放。系統未加限制，產生啟用碼時請勿選 Workbook 6。
- 影響與回復：只新增一筆方案並替換一個 RPC（多一個輸出欄位）。回復＝將方案 `enabled` 設為 false（已發出的啟用碼即失效）並以前一版定義重建 RPC；不刪資料。
- 第二階段（未動工）：線上刷卡販售、拆除三本＋90 天規則、寄送流程、前台教材頁、條款與退款頁。

### 在校生平台使用費文件更新（2026-10-13，分支 `docs/academy-platform-fee`，純文件，待擁有者說「幫我合併」）

- 最後更新：2026-10-13 12:50（Asia/Taipei）。負責：Claude Code 聊天「教材定價與成本統整」；worktree `.claude/worktrees/cost-page-redesign`，基準 main `15164c95`。
- 內容：擁有者指定在校生平台使用費 NT$150／月、不含於學費、線下收取，並移除學費金額。已改 `AGENTS.md` 第 6 節、`PROJECT_LOGIC.md` 方案表、手冊 v4.33。網站文案只寫「在校期間已包含」功能，未提免費或學費，本批不改程式；下方歷史紀錄中的舊學費數字保留為歷史。
- 驗證：`git diff --check`；純文件，不跑測試與 build，不觸發 Cloudflare 建置。
- 口說成本查核（正式題庫唯讀）：已發布 192 關／1,425 題，使用付費 Azure 的只有 Workbook 1 的 A–Z 1 關 26 題與拼字 4 關 46 題；Workbook 2–6 全為本機評分。

### 網站成本頁台幣白話改版與教材利潤試算（2026-10-13，已發布：PR #564／main `15164c95`，Cloudflare 12:08 台灣時間 success）

- 最後更新：2026-10-13 10:50（Asia/Taipei）。負責：Claude Code 聊天「教材定價與成本統整」；獨立 worktree `.claude/worktrees/cost-page-redesign`，基準 main `afebe348`。
- 目標／完成條件：管理員一眼看到「這個月要付多少」（台幣）、哪些項目還沒填、錢花在哪，並可試算賣一套教材的利潤。
- 範圍：只改前端 `ApiUsageAdmin.jsx`、新增 `CostPlainSummary.jsx`／`UnitProfitCalculator.jsx`／`costPlain.js`、`ApiUsageAdmin.scss` 與測試；手冊 v4.32、PROJECT_LOGIC 6.4。沒有 migration、Edge Function、Secret、價格或商品變更；補填金額沿用既有 `save_service`。
- 已通過：成本相關 6 個測試檔 34 項、變更檔 ESLint、`git diff --check`；以假資料靜態預覽在 320／412／768／1024／1440px 量測無水平溢位、無元素超出畫面、按鈕與輸入高度皆 ≥44px。
- 未執行／未驗收：Production build（交由 Cloudflare 合併後建置）；預覽視窗被隱藏無法截圖，實際畫面、正式管理員登入、補填儲存與 iPhone Safari 尚未目視驗收。此 worktree 路徑含 `.claude`，`react-scripts test` 的 testMatch 找不到檔案，改用同一份 CRA Jest 設定並以 testRegex 執行。
- 正式資料唯讀查核（10 月）：Azure 約 US$0.036，OpenAI／Google TTS／Firebase／R2／GitHub 為 0；Supabase、網域、Netlify、其他沒有金額也沒有固定費，是總額不完整的主因。啟用學生帳號 1 人。
- 待擁有者決定（另一批高風險工作，未動工）：教材改為「習作本＋平台（含口說大挑戰）」半年 NT$1,980／一年 NT$2,980、移除三本組合 NT$1,380；需實際印刷與運費報價。涉及商品規則、entitlement、Stripe Price、公開頁、FAQ、條款，須依第 13 節取得該批授權。
- 正式設定更新（2026-10-13，擁有者提供數字後以既有 `save_cost_service_v1` 寫入）：「其他」改為計入並設每月固定 US$96.9697（NT$3,200 開發工具訂閱，9 月另登錄同額月總額）；月預算由 US$25 調為 US$136.36（約 NT$4,500），避免固定費一計入就觸發五分鐘 Email。寫入後 10 月已知總成本 US$99.71（約 NT$3,290、預算 73%），提醒 0 筆。更正：Supabase 固定費 0、網域 US$2.702／月、Netlify 與 Stripe 不計入原本就已設定，先前「未填」的判斷有誤。回復方式：成本頁將「開發工具訂閱與其他」取消計入並把預算改回。
- Netlify PR 留言與失敗檢查（2026-10-13）：來源是 GitHub 上 Netlify App 對全部 repository 的授權，以及不在擁有者 Netlify 帳號內的舊專案 `iridescent-cheesecake-4ceaca`。擁有者已把 Netlify App 改為只限 6 個 repository（teacher-toolbox、TAS_ERP、membershipsystem、VictorProfile、ECW-Formal-、tyshcoolrollcallsystem），AlanEnglish 已排除；`tools.alanenglish.com.tw` 仍由 Netlify 提供，不受影響。repo 內 `netlify.toml` 尚未移除。
- 發布驗收：正式 `main.5d51681a.js` 與 main CSS 含新版成本頁識別字串；#567 建置在 clone 階段逾時失敗，其修正隨本次建置一併上線。管理員登入實際畫面、補填儲存與 iPhone Safari 待驗。
- 下一步：擁有者提供印刷（已知每本 NT$300）與運費後，再規劃教材新定價批次。
### 直接新增教師／管理員（2026-10-13，分支 `feature/create-staff-accounts`，本機完成／尚未部署，等待擁有者同意上線）

- 負責：Claude Code 聊天「點名系統與補課功能」；基準 main `efd85d4a`。
- 內容：管理員專用頁 `/admin/accounts/create-staff`（帳號管理頁與「學生」選單有入口）。填中文／英文姓名、登入帳號（選填）、角色；教師需勾選可管理班級。建立後顯示一次性啟用連結與兩組復原碼，本人以連結設定密碼後登入。
- 後端：`academy-student-manager` 新增 `create_staff_account`（只允許 admin，Firebase 建立失敗或資料庫失敗會回收）；新 DB 函式 `create_academy_staff_login_record`（再次檢查建立者為 admin、只給 service_role 執行；一次建立帳號、啟用碼、復原碼、complimentary 會員紀錄與教師班級授權；不建立在學紀錄）。
- 驗證：`scripts/staff-account-contract.test.mjs` 2/2；Jest 4 組 56 項通過；ESLint 無錯誤；Deno 型別檢查通過；Production build 成功。未驗證：正式站實際建立帳號、啟用與登入；頁面未做瀏覽器實看（此 worktree 無法啟動本機開發站）。
- 部署順序（未執行）：migration `…_create_academy_staff_login_record.sql` → 部署 `academy-student-manager` → 合併 main。屬高風險（角色與登入）。
- 同日已發布紀錄：PR #561 點名／補課／課程進度表／家長週報補課區塊（main `afebe348`，migration `20261013021601`、`20261013021627`，`attendance-manager`、`weekly-report`）；PR #563 登入帳號下限 5→3（main `01e2b6f1`，migration `20261013023949`，`academy-student-manager`）；PR #565 啟用卡帳號改為教師時的錯誤修正（main `efd85d4a`，`membership-manager`）。三者 Cloudflare 建置皆 success；登入後畫面皆待擁有者實測。
- 正式資料異動（擁有者指示）：教師帳號 id 39 已加上 E1／E3／E5／E7 班級授權。該帳號仍有一筆建立時產生的 E1 在學紀錄（id 31）；系統禁止修改非學生帳號的在學紀錄，擁有者同意刪除，但代理不代為執行永久刪除，待擁有者自行處理或保留。
- 追加（擁有者要求補齊兩項限制）：① 既有教師班級授權編輯——`academy-student-manager` 新增 `get_teacher_classes`／`set_teacher_classes`（admin 專用、停用不刪除），帳號管理編輯表單新增 `TeacherClassPermissions`；② 教職員重新發啟用連結——確認既有「重新發登入卡」（後端與按鈕皆不限角色）已涵蓋尚未啟用的教職員帳號，不需新增程式，僅補手冊說明。驗證：規則測試 3/3、Jest 2 組 17 項、ESLint、Deno、Production build 通過；正式站未實測。
- 已知缺口：在帳號管理把學生改成教師仍會留下在學紀錄；已啟用的教職員若復原碼遺失，沒有管理員重設密碼的畫面。

### 點名與補課（2026-10-13，分支 `feature/attendance-makeup`，本機完成／尚未部署，等待擁有者核准資料庫與後端上線）

- 最後更新：2026-10-13 02:30（Asia/Taipei）。負責：Claude Code 聊天「點名系統與補課功能」；獨立 worktree `.claude/worktrees/attendance-makeup`，基準 main `31cf2d2d`。
- 目標／完成條件：老師點名並填當天教學進度（習作本影片時間段、聽力音檔、作業）；缺席／請假學生自動取得補課頁，按鈕直接跳到影片時間段、該聽力音檔及該份作業。
- 擁有者決定：影片時間同時支援「頁碼→時間對照表」與老師手動填；只有缺席／請假學生看得到補課；影片由學生按「我看完了」，聽力與作業沿用既有 80% 有效聆聽與作業完成紀錄自動打勾。
- 已完成（本機）：migration `20261013021601_attendance_and_makeup.sql`（5 張新表，RLS 開啟且撤銷 anon／authenticated，純新增）；Edge Function `attendance-manager`＋`_shared/attendance-makeup.ts`；前端 `/teacher/attendance`、`/student/makeup`、作業頁補課提示 `MakeupEntry`、老師選單「點名」；`PROJECT_LOGIC.md` 7.6、手冊 v4.30。
- 課前登記與課程進度表（擁有者追加）：可提前 60 天登記內容與請假；老師頁新增週一至週日「課程進度表」（`class_schedule` action）；補課只在上課日當天起對學生顯示。ESLint、SCSS 編譯、後端規則測試 4/4 與日期工具斷言通過；畫面仍未實際操作。
- 家長可見（擁有者追加）：`weekly-report` 回傳 `makeup` 並寫入家長文字摘要；`WeeklyReport.jsx` 新增「本週請假與補課」。完成判定移至 `_shared/attendance-makeup.ts` 共用。
- 上線前驗證（2026-10-13）：Production build 成功；Jest 指定 5 組 48 項通過（`makeupVideo`、`StudentAssignments`、`MainNavbar`、`WeeklyReport*`）；`attendance-manager` Deno 型別檢查通過；`weekly-report` 仍有 5 個既有型別訊息（316–328 行，非本次修改）；`scripts/attendance-makeup.test.mjs` 5/5、`weekly-report-speaking` 3/3。擁有者已明確同意本批上線。
- 正式部署（2026-10-13，擁有者說「繼續上線」）：migration `20261013021601_attendance_and_makeup`、`20261013021627_seed_workbook_video_segments` 已套用（5 張表 RLS 開啟、anon／authenticated 無 select；對照 228 段：W1 33／W2 65／W3 48／W4 48／W5 34）。`attendance-manager`（新）與 `weekly-report` 已部署，未登入請求皆回 401。PR #561 合併後由 Cloudflare 建置。
- 待驗收：正式站以老師／缺席學生帳號實際操作（桌面與 412px）、週報「本週請假與補課」、Workbook 5「看影片」抽查。
- Workbook 5 對照（2026-10-13）：影片章節為題號，已用教師版 PDF（104 頁，逐頁題號）對出頁碼，34 段與 35 個音檔頁碼完全吻合（155–164 題跨 P.81–82）。已加入 `workbookVideoChapters.js`（教材頁「看影片」按鈕）與 seed migration，總計 Workbook 1–5 共 228 段；seed SQL 已在正式庫以唯讀查詢驗證邏輯。Workbook 6 無影片。
- 對照表：`20261013021627_seed_workbook_video_segments.sql` 由既有 `workbookVideoChapters.js` 產生 Workbook 1～4 共 194 段（每段結束於下一章開始；可重複執行）。Workbook 5 影片章節為「1~7、8~14…235~241」，與音檔頁碼（P2～P99）對不上，待擁有者確認數字意義後再建；Workbook 6 無影片連結。
- 驗證：`scripts/attendance-makeup.test.mjs` 4/4；新增與修改的 8 個前端檔 ESLint 無錯誤；`makeupVideo` 斷言以 node 直接執行通過；`Attendance.scss` 編譯成功；`git diff --check` 通過。
- 未驗證：CRA Jest 在 `.claude/` 路徑下找不到／無法轉譯測試檔，`makeupVideo.test.js`、`StudentAssignments.test.jsx`、`MainNavbar.test.jsx` 尚未以 Jest 執行；Production build 未執行；Edge Function 未經 Deno 型別檢查（本機無 Deno）；因資料表與 Function 尚未上線，老師／學生畫面未做實際操作與 412px 手機驗收。
- 部署：全部未部署。屬高風險（新 migration、新 Edge Function、作業隔離相關），須擁有者針對本批明確同意後才套用 migration 與部署 Function。回復方式：停用 Function 並移除前端入口；5 張新表不影響既有資料，可保留。
- 下一步：擁有者同意 → 套用 migration → 部署 `attendance-manager` → 合併 main → 正式站以老師／缺席學生帳號驗收（桌面與 412px）。管理員需先為常用習作本建立頁碼→影片時間對照。

### A–Z 練習大小寫隨機、關卡摘要文字（2026-10-13，分支 `feature/speaking-level-dialog-practice-count`，待擁有者說「幫我合併」）

- PR #559 已於 2026-10-13 發布：Workers Builds 成功；正式站 JS／CSS 含 `handwriting-paper`。PR #558（收尾）已合併，其建置結果未等待確認。
- `WorkbookOneFoundationChallenge.jsx`：A–Z 練習／工作人員預覽的 `display_text` 由固定大寫改為前端隨機大小寫（挑戰模式仍由 `speaking-challenge` 伺服器決定）。`SpeakingMapEntry.jsx`、`TextbookSpeakingChallenge.jsx`：移除寫死的「70 分」文字。
- 驗證：相關 5 組測試 117 項通過；管理員預覽實讀關卡摘要文字。未驗：練習模式大小寫隨機的實際畫面（內建瀏覽器截圖逾時）。
- 練習次數（擁有者選定「進去練習過幾回」並同意後端修改）：新增 `_shared/speaking-practice-count.ts`，以 `speaking_pronunciation_attempts` 中該學生 `challenge_mode=easy` 且有 `client_session_id` 的紀錄，按題組計算不重複場次；`speaking-challenge` 目錄每關多回傳 `practice_session_count`（示範模式為 0）。唯讀、無 migration。合併後需由 main 重新部署 `speaking-challenge`；回復＝部署前一版。
- 驗證補充：`scripts/speaking-practice-count.test.mjs` 2/2；`SpeakingMapEntry` 等 52 項通過。正式資料唯讀確認近期練習紀錄（A–Z 與看圖補句）皆有場次編號。`textbook-speaking-generator-contract` 仍為既有的 4 項失敗。未驗：部署後學生帳號實際看到的次數。
- 解鎖規則（擁有者指定）：`speaking-challenge-progression.ts` 改為 preparation 全部通過後才開放 textbook 第一關，topic 仍獨立；無 preparation 的教材由 textbook 第一關開始。目錄與 `assertStudentChallengeUnlocked` 共用此函式，前後端一致。正式資料唯讀統計：Workbook 1 目前沒有任何學生有課本頁挑戰通關紀錄（0 人），也沒有人通過 A–Z，因此不會有人被鎖回。`speaking-challenge-progression`／`speaking-cost-access`／`speaking-practice-count` node 測試 10/10（`speaking-cost-access` 的假資料庫已補上練習次數查詢）。

### A–Z 字母卡四線格手寫字母（2026-10-13，分支 `feature/alphabet-four-line-tiles`，待擁有者說「幫我合併」）

- 2026-10-12 擁有者已於後台核准 Azure Aria 為 A–Z 正式示範聲音（內建瀏覽器不顯示確認視窗，依擁有者明確指示代為送出）；正式資料庫確認 `en-US-AriaNeural` 為 active、學生端 sequence 指向同一檔。Leda 候選狀態為 superseded，無法由後台一鍵切回。
- 擁有者提供參考圖（三格等高、單層 a／g 的手寫印刷體）。以 canvas 量測約 90 種 Google 字體，直立且單層 a／g 的字體 x-height 皆約為大寫高度的 0.7，無法落在等高三格；符合比例的 Edu 系列為斜體手寫。因此新增 `HandwritingLetters.jsx`：52 個字母以直線與圓弧畫在 y=0／10／20／30 的格線上，輸出 inline SVG。
- `WorkbookOneFoundationChallenge.jsx` 字母卡改用 `HandwritingPair`（外層 `aria-label` 不變）；`SpeakingMinimalLevel.scss` 以背景漸層畫四條線（位置對應 SVG 的 2／12／22／32）。
- 驗證：`WorkbookOneFoundationChallenge` 測試通過（字母卡斷言改為檢查兩個 SVG）。管理員預覽 417 寬實看 26 張卡片與播放中／已聽過狀態；340／768／1440 寬量測每張卡片字母左右皆有留白。未驗：電腦寬度實際截圖、iPhone Safari 與 Android 實機。

### PR #557 已發布（2026-10-12）

- main `6fbe8e93`：Workers Builds 成功；正式站 JS 含 `practice_question_id`、CSS 含 `speaking-review-listen`。
- migration 已套用至正式站，實際版本 `20261012145217`（檔名已改為一致）；套用後確認 `record_speaking_foundation_challenge_v4` 含新門檻，僅 `service_role` 可執行。`pronunciation-coach` 已由 main 部署，未帶權杖呼叫回 401。
- 未驗：學生帳號實際錄音在 60–69 分通過；練習回聽頁真實觸發情境；Azure A–Z 候選尚待管理員產生與核准。

### A–Z 單字母 60 分過關、訊息與練習回聽頁（2026-10-12，分支 `fix/alphabet-letter-pass-score`，擁有者已指定 60 分；待「幫我合併」後套用 migration 並部署）

- PR #556 已合併（main `2db92141`）；`speaking-tts-manager`、`speaking-challenge`、`speaking-content-manager` 已由 main 部署，未帶權杖呼叫皆回 401（可啟動）。Azure 候選尚未實際產生，待管理員在後台產生並試聽。
- 後端：`_shared/speaking-azure-alphabet.ts` 單一字母門檻 60（`ALPHABET_LETTER_PASS_SCORE`），拼字維持 70，回應多 `pass_score`。由 `pronunciation-coach` 使用，需重新部署該 Function。
- 資料庫：正式站 `record_speaking_foundation_challenge_v4` 內另有寫死的 `>=70`（已唯讀確認與 migration 檔一致），只改 Function 的話挑戰模式仍會以 70 擋下。新增 additive migration `20261012145217_speaking_alphabet_letter_pass_score.sql`：以 round 所屬題組的 `interaction_type` 決定門檻（`alphabet_round` 60，其餘 70），其餘內容與權限不變。**尚未套用。** 回復：以 `20261007155958` 的定義重新建立該函式。`complete_speaking_session_question_v2` 的 70 未動（A–Z 不走這條路徑）。
- 前端：`WorkbookOneFoundationChallenge.jsx` 重試訊息區分「字母不對」與「字母對但分數不足」；`SpeakingReviewPractice.jsx`／`.scss` 重新設計練習回聽頁。
- 驗證：`speaking-azure-alphabet`＋`speaking-local-handler` node 測試 15/15；`SpeakingReviewPractice`、`WorkbookOneFoundationChallenge` 26/26。練習回聽頁以暫時強制顯示的方式（已還原）在 340／412／417／768／1440 寬量測位置，417 寬實看截圖。未驗：實際錄音在 60–69 分時於挑戰模式通過（需套用 migration 並部署後以學生帳號實測）；練習回聽頁在真實觸發情境、電腦寬度實際截圖、iPhone Safari。
- 練習回聽頁會停在觸發限制的那一題：`onPracticeOnly(reason, questionId)` → `challenge.practice_question_id` → `SpeakingReviewPractice` 的起始題；不知道題目時仍從第 1 題開始。已加測試。

### A–Z 示範音檔新增 Azure 逐字母候選（2026-10-12，分支 `feature/alphabet-azure-voice`，擁有者已同意後端修改；待「幫我合併」後部署）

- PR #555 已於 2026-10-12 發布：Workers Builds 成功；正式站 CSS 含置中的 `speaking-help-toggle`。
- 原因：現行候選（Google Chirp 3 HD）以單一 SSML 連續念完 A–Z，句調由高降到低。
- `_shared/alphabet-master-voice.ts`：`ALPHABET_CANDIDATE_PROFILES` 增加 `provider`，並在最前面加入 Azure `en-US-AnaNeural`／`JennyNeural`／`AriaNeural`；`buildAzureAlphabetSsml` 以 26 個獨立 `<voice>` 區塊、各帶 800ms break 產生；`alphabetCandidateRecipe` 決定設定指紋（Google 候選的指紋與先前相同，既有候選可沿用）。assembler 版本字串沿用 `alphabet-chirp3-silence-sequence-v1`（單一 WAV＋靜音切段），因此 `speaking-content-manager` 與資料庫 RPC 不需修改。
- `speaking-tts-manager`：`requestAzureAlphabetMaster` 以 `AZURE_SPEECH_KEY`／`AZURE_SPEECH_REGION` 呼叫 Azure TTS REST（raw 24kHz 16-bit mono PCM，後端包成 WAV）；單一聲音失敗不再讓整批候選失敗，回應多 `failed` 清單。前端 `SpeakingContentAdmin.jsx` 只改說明文字與失敗提示。
- 部署需求（合併後、由 main）：`speaking-tts-manager`、`speaking-challenge`、`speaking-content-manager` 三個 Function 都引用語音允許清單，需一併重新部署；無 migration、無新 Secret。
- 驗證：`scripts/speaking-alphabet-wav.test.mjs` 8/8、`SpeakingContentAdmin` 的 A–Z 測試通過。`scripts/textbook-speaking-generator-contract.test.mjs` 有 4 項失敗（16、18、19、21），其檢查的檔案與 main 完全相同，屬既有失敗，未在本批處理。未驗：實際呼叫 Azure（金鑰是否允許語音合成、三個聲音的實際音質、靜音切段是否抓到 25 個停頓）——需部署後由管理員產生候選並試聽。

### 口說關卡內電腦版版面修正（2026-10-12，分支 `fix/speaking-level-desktop-layout`，待擁有者說「幫我合併」）

- PR #554 已於 2026-10-12 發布：Workers Builds 成功；正式站 Worker 含 `whisper-base.en`、JS 含 `ae-speaking-local-model`。
- 只改 `SpeakingMinimalLevel.scss`：返回鈕任何寬度皆為 48px 圖示鈕（`font-size: 0`，文字仍供螢幕閱讀器）；`.speaking-lesson-workspace` 改為單欄（原兩欄格線在看圖補句的整列按鈕後會把題目擠在左半）；「看提示」置中；≥768px 頂列與卡片同為 720px。
- 驗證：管理員預覽以 340／412／768／1024／1280／1440／1920 寬逐一進入 A–Z、拼讀、文字問答、看圖問答、看圖補句、Yes/No、加減法、對話共 11 個入口，以程式量測按鈕位置、是否超出畫面／重疊／被裁切，皆無異常；417 寬實看截圖正常；擁有者 Chrome 實看 A–Z 關卡返回鈕已恢復。未驗：電腦寬度的其他關卡只有量測數值、沒有實際截圖（內建瀏覽器大尺寸截圖失真，擁有者 Chrome 的學生帳號其餘關卡未解鎖）；錄音中／結果／通關畫面；iPhone Safari。未跑測試（僅樣式）。

### 本機辨識改用 whisper-base.en；地圖回到目前關卡（2026-10-12，分支 `feature/speaking-local-model-base`，待擁有者說「幫我合併」）

- PR #553 已於 2026-10-12 發布：Workers Builds 成功；正式站含 `speaking-mic-rings` 與 `is-recording`。
- `public/speaking-local/worker.mjs`：`load` 接受 `model`（`base`／`tiny`），兩者皆固定 revision；無 SIMD 時一律 tiny。`localSpeakingRecognizer.js`：嘗試順序 base → tiny 加速 → tiny 一般；`localStorage` `ae-speaking-local-model` 記錄未完成啟動次數（3 次後改 tiny）與 `small`（記憶體／引擎錯誤，或單題推論超過 8 秒）；省流量或 `deviceMemory < 4` 直接 tiny。Worker 網址改 `?v=2`。評分規則、後端與付費評分路徑未動。
- `TextbookSpeakingChallenge.jsx`：地圖定位在離開關卡、目錄重新讀取完成後都會再執行，並改為置中。
- 驗證：`localSpeakingRecognizer`／`SpeakingRecognizerWarmup`／`SpeakingPronunciationRecorder`／`SpeakingChallengeFlow`／`TextbookSpeakingChallenge` 測試通過。桌機 Chrome 以 P28 示範音檔前 12 秒直接驅動 Worker：tiny 3.3 秒、base 5.6 秒，兩者皆正確載入並輸出文字；管理員預覽由 P.28 關卡返回地圖，該關位於畫面中間。未驗：實體手機的下載時間、記憶體與單題耗時（預期較舊手機會自動退回 tiny）、孩童實際錄音的準確度差異、真正完成一關後的定位（本機連正式後端，未產生作答資料）。

### 口說關卡內淺色風格、Workbook 1 下架兩個主題（2026-10-12，分支 `feature/speaking-level-style`，樣式待擁有者說「幫我合併」；資料變更已套用）

- PR #552 已於 2026-10-12 發布：Workers Builds 成功；正式站含 `student-materials-page`。
- **正式資料變更（已套用，擁有者要求）**：`speaking_question_sets` id 3「02 打招呼與禮貌對話」、id 5「04 數字與簡單算術」由 `published` 改為 `archived`（與 `speaking-content-manager` 的 `archive_question_set` 對已發布題組的做法相同；事前確認無新版草稿指向它們）。畫面上的「主題1／主題2」即這兩組（由 `TOPIC_TEMPLATE_KEYS` 歸類，非標題編號；id 1「01 我的名字與自我介紹」在地圖上顯示為 P.18～20，未動）。還原：把兩筆 `status` 改回 `published`。題目與學生紀錄未刪。
- 樣式：`SpeakingMinimalLevel.scss` 於 `body.speaking-challenge-active` 覆寫關卡內外觀（背景、頂列、卡片、空格、麥克風、上一題／下一題、開場卡片）；JSX 與評分流程未動。地圖頁未改。
- 驗證：以管理員預覽實看 375 寬的看圖補句（P.28）、文字問答（P.42）、拼字（P.14）開場與題目畫面。未驗：A–Z 關卡、錄音中／評分結果／通關畫面的新配色、學生身分、桌面寬度、iPhone Safari；未重跑口說測試（僅樣式）。

### 教材與冒險改為頁面（2026-10-12，分支 `feature/materials-adventure-pages`，待擁有者說「幫我合併」）

- PR #549 已於 2026-10-12 發布：Workers Builds 成功；正式站含 `is-homework` 與作業入口。
- 擁有者要求教材與冒險「跟其他頁面一樣的顯示方式，不要有抽屜」（此前曾要求教材用抽屜，現改回頁面）。
- 純前端：新增 `Pages/StudentMaterials.jsx` 與路由 `/student/books`（學生、需有效會員；沿用 `catalog` 快取與 `getStudentMaterialCategories`，不列出鎖定教材）。`StudentNavbar.jsx` 的教材／冒險改為連結，移除 materials／speaking 抽屜與桌面下拉；抽屜僅剩設定。`ae:open-student-menu` 的 `materials`／`speaking` 請求改為導頁。無口說權限時「冒險」為停用按鈕。
- 影響：休眠中的 `BossChallengeEntry` 火焰卡片原本放在冒險抽屜內，現無放置位置（導覽上的火焰標記仍保留）；`StudentNavbar.scss` 仍留有 `is-materials`／`is-choice` 等已不使用的樣式，未清理。
- 驗證：MainNavbar、StudentMaterials、StudentProgressOverview、User、StudentSettings 共 61 項通過。未驗：實際畫面（預覽視窗為管理員登入）、iPhone Safari。

### 學習平台移除 AdSense 廣告程式（2026-10-12，已發布）

- 發布紀錄：PR #550 合併為 main `95589036`，Cloudflare 部署完成。正式站實測 `/`、`/login`、`/links`、`/student/dashboard` 都不再載入 `adsbygoogle.js`，且都有 `google-adsense-account` meta 標記；`/zh-tw/` 與 `/zh-tw/math/bmi-calculator/` 仍載入廣告程式；`/ads.txt` 與 `/api/basic-reading/catalog` 正常。未驗：AdSense 複查是否受影響（待審核結果）。

- 背景：`public/index.html` 載入了 `adsbygoogle.js`，所有 SPA 頁面（含登入、學生、老師、商店、付款）共用這個檔案。AdSense 審核通過並開啟自動廣告後，廣告會出現在國小學生的學習頁面。
- 修改：把 `<script src="…adsbygoogle.js">` 換成 `<meta name="google-adsense-account">`，只保留網站擁有權驗證。工具箱頁面（Worker 轉送的 `/zh-tw/` 等）由工具箱自己載入廣告程式，不受影響；`public/ads.txt` 不變。
- 風險：低，只少載入一支第三方 script。未知：AdSense 複查進行中（2026-10-12 送出），驗證方式由程式碼改為 meta 標記是否影響審核無法事先確認；兩者都是 Google 列出的驗證方式。還原方式：revert 本次 commit。
- 驗證：`git diff --check` 通過；未執行 Production build（僅改 `<head>` 內一個標籤，`generate-static-seo-pages.mjs` 取代的標籤不含這一個）。
- 未驗：正式站部署後須確認 `/`、`/login` 不再載入 `adsbygoogle.js` 且有 meta 標記，`/zh-tw/` 仍載入廣告程式。

### 學生導覽列新增「作業」（2026-10-12，分支 `feature/student-nav-assignments`，待擁有者說「幫我合併」）

- PR #548 已於 2026-10-12 發布：Workers Builds 成功；正式站含 `weekly-student__tiles`、`/student/notification-settings`、`account-security__title` 與新版導覽。學生畫面仍待擁有者實機確認。
- 純前端：`StudentNavbar.jsx` 於 `features.assignments === true` 的有效會員顯示「作業」（底部與桌面），`/student/assignments` 不再點亮「我的進度」；圖示色塊 `is-homework`。權限仍由後端判斷，入口僅為顯示。
- 驗證：`MainNavbar.test.jsx` 35 項通過（含四個入口順序、非英文班學生無「作業」）。未驗：實際畫面（預覽視窗為管理員登入）、窄螢幕四個按鈕的間距、iPhone Safari。

### 通知設定獨立、帳號與會員頁精簡、使用教學重寫（2026-10-12，分支 `feature/student-settings-pages`，待擁有者說「幫我合併」）

- PR #547 已於 2026-10-12 發布：Workers Builds 成功；正式站含 `ae-growth-header__name`、`100dvh`（11 個 CSS 檔）、`overscroll-behavior-y`。iPhone 實機效果待擁有者回報。
- `StudentSettings` 新增 `view="notifications"`，路由 `/student/notification-settings`；個人資料頁不再含通知區塊。
- `AccountSecurity.jsx`：移除 hero 與說明，欄位單欄（樣式於 `Platform.scss`）。密碼更新邏輯未動。
- `MembershipCenter.jsx`：標題改為「會員與功能」，新增 `css/MembershipMinimal.scss` 以 `.membership-student-view` 隱藏升級說明、AI Premium 橫幅、教材清單、方案與加購、實體教材；JSX 與結帳邏輯保留。**影響：學生端暫無訂閱／加購入口**（擁有者正重新考慮收費模式）。
- `GuidedTour.jsx`：學生與教職員步驟重寫，`TOUR_VERSION` 1 → 2（所有帳號會再看一次）；`StudentNavbar.jsx` 新增 `data-tour`（progress／materials／adventure／settings）。
- 每週報告學生視角：新增 `Pages/WeeklyReportStudent.jsx`（讀取既有回傳的 `metrics.active_days`、`listening.plays`、`speaking_challenge.completed_questions`、`assignments`、`daily_breakdown`，頁面不自行計算），`WeeklyReport.jsx` 於非管理者顯示；原摘要、折線圖與建議以 `StudentPagesMinimal.scss` 對學生隱藏。後端未動。擁有者希望呈現「會多少單字」——後端目前無單字掌握數，僅能以口說通過句數呈現；若要單字數需另行設計資料來源。WeeklyReport、WeeklyReportStudent 共 10 項通過；學生畫面未實看。
- 驗證：StudentSettings、MainNavbar、MembershipCenter 共 62 項通過；本機以管理員實看帳號與密碼頁及新版教職員導覽第一步（未按下一步，以免寫入正式庫的導覽完成紀錄）。**未驗**：學生的通知設定、個人資料、會員與功能實際畫面與學生版導覽（預覽視窗為管理員登入）；iPhone Safari。

### 頂端列名字、頁面高度改用可視高度（2026-10-12，分支 `fix/header-name-and-page-height`，待擁有者說「幫我合併」）

- PR #545、#546 已於 2026-10-12 發布：Workers Builds 成功；正式站 JS／CSS 含 `ae-student-menu-list`、`.ae-mobile-offcanvas.is-staff`、`/student/profile` 與 `.ae-navbar.is-staff`。
- 擁有者以 iPhone 截圖回報：頂端列應先顯示名字、等級靠右；內容短的頁面仍可上下滑動。
- `StudentGrowthHeader.jsx` 新增 `name`（由 `StudentNavbar` 傳入 `profileName`），樣式於 `StudentGrowthHeader.scss`；1280px 以上隱藏名字。
- 根因：`.app-shell { min-height: 100vh }`。iOS 的 `100vh` 為最大視窗高度，瀏覽器工具列顯示時大於可視高度，短頁面因此可捲動。改為在 `100vh` 之後加上 `100dvh`（保留舊瀏覽器後備）；同樣以腳本套用到全站 `min-height: 100vh` 宣告（18 個樣式檔，僅加一行，未改其他值）。另於 `StudentNavbar.scss` 對學生外殼加 `overscroll-behavior-y: none`。
- 驗證：所有改動的 SCSS 皆可編譯；StudentGrowthHeader、MainNavbar 共 40 項通過。**未驗**：此問題僅在實機 iOS 出現，桌面模擬無法重現（模擬環境 vh＝dvh），且預覽視窗目前為管理員登入、無法看學生頁；需擁有者以 iPhone 確認。

### 教職員筆電寬度顯示上方選單（2026-10-12，分支 `feature/staff-laptop-nav`，待擁有者說「幫我合併」）

- PR #545 已合併至 `main`（merge `2ef22290`）；建置與正式站檢查結果見對話回報。
- 純前端：`MainNavbar.jsx` 的 `Navbar` 於教職員加上 `is-staff`；`StaffMenuLight.scss` 於 1200–1500px 對 `.ae-navbar.is-staff` 顯示桌面選單並隱藏漢堡按鈕（原 `Navigation.scss` 於 1500px 以下一律收合，對學生與公開頁維持不變）。
- 實測（本機、管理員）：1280 寬時商標右緣到選單左緣尚有 332px 空白；1200 寬時 152px；兩者皆無水平捲動。`MainNavbar.test.jsx` 35 項通過。未驗：老師帳號（項目較少，理應更寬鬆）、實際筆電。

### 學生設定集中到選單、新增個人資料頁（2026-10-12，分支 `feature/student-menu-settings`，待擁有者說「幫我合併」）

- PR #544 已於 2026-10-12 發布（merge `b86e06ab`）：`/try`、`/parents` 與 `/trial/*.png` 回 200，正式站已含新版程式。擁有者確認「目前這樣很好」。
- 擁有者決定：我的進度只留學習；設定全部移到漢堡選單；頭貼／暱稱採獨立頁；選單頂端的頭貼＋等級區塊移除；選單換較舒服的配色。
- 純前端：`StudentSettings.jsx` 新增 `view` 參數（`progress`／`profile`），新路由 `/student/profile`；帳號連結清單自頁面移除。`StudentNavbar.jsx` 的選單改為 `settingsLinks`（六項＋登出），桌面帳號區改為開啟同一個選單的按鈕；樣式附加於 `StudentNavbar.scss`。
- 驗證：MainNavbar、StudentSettings、StudentProgressOverview 相關測試通過（數字見對話回報）；本機測試學生 375 寬實看我的進度與個人資料頁，選單以版面數值確認（六列＋登出、寬 330px）。未驗：選單完整截圖（預覽工具在抽屜開啟時截圖異常）、桌面寬度、iPhone Safari。
- 教職員選單：新增 `assets/scss/StaffMenuLight.scss`（`MainNavbar.jsx` 於 `Navigation.scss` 之後載入），以 `.ae-mobile-offcanvas.is-staff` 限定教職員抽屜的淺色主題；抽屜分組順序與桌面上方選單順序調整為 首頁／學生／作業／教材／設定。已以管理員身分實看 375 寬抽屜（上半、教材管理段）與 1680 寬上方選單項目順序（管理首頁、學生、作業、教材、設定以數值確認為調整前順序，調整後僅以測試確認）。備註：1500px 以下教職員一律使用抽屜為既有設計，未更動。
- 安全備註：擁有者在對話中貼出管理員帳密並要求代為登入；依規定未輸入（正式 Firebase 身分驗證不屬於本機測試例外），已建議更換該密碼。之後擁有者自行於本機預覽以管理員登入，才進行教職員選單實看。

### 試聽頁實物圖、家長頁精簡（2026-10-12，分支 `fix/trial-pictures`，待擁有者說「幫我合併」）

- PR #541 已於 2026-10-12 發布（merge `3745070a`）：Workers Builds 成功；`/try`、`/parents` 回 200，`/samples/workbook-1-p28.mp3` 回 200 audio/mpeg、3,998,210 bytes（md5 與本機來源相同）。擁有者決定試聽音檔維持 2026-09-28 版（與正式站 R2 的 2024-05 版不同）。合併前已把家長頁「每週一封 Email」改為「每週學習報告」（自動寄送仍關閉）。
- 擁有者回饋：試聽頁的蘋果（純色圓圈）不好 → 先改為 emoji，擁有者選擇「用固定圖案」後先改為自繪 SVG，擁有者認為不好看並要求「上網找下載好看的圖片」，最後採用 Microsoft Fluent Emoji 3D PNG（MIT 授權，來源 `github.com/microsoft/fluentui-emoji`；檔案與授權文字在 `public/trial/`，共 8 張約 260KB）；天空與雲以藍色底板合成；家長頁太冗長 → 由約 2480px 縮為約 864px（375 寬）。純前端。
- 驗證：`TrialLesson.test.jsx`、`ParentGuide.test.jsx` 共 9 項通過；本機 375 寬實看兩頁。已以暫時的對照頁一次看過 8 張圖（已刪除該暫時檔）。未驗：實際錄音辨識、iPhone Safari。

### 首頁連到工具箱、Cloudflare 補上 SEO／noindex 路由（2026-10-12，已發布）

- 發布紀錄：PR #542 合併為 main `42642426`，Cloudflare 部署完成。正式站實測：`/` 為 `index,follow`；`/links` 與 `/links/` 回傳自己的標題與 canonical `https://alanenglish.com.tw/links`；`/login`、`/student/dashboard`、`/shop/cart`、`/try` 為 `noindex,nofollow`；`/ads.txt`、`/sitemap.xml`、`/manifest.json`、`/api/basic-reading/catalog` 與工具箱路徑正常。瀏覽器實看首頁頁尾有「免費學習工具」連結、`/login` 登入表單正常顯示且主控台無錯誤。未驗：實際登入後的學生與老師流程。

- 背景：`public/_redirects` 不會進 `cloudflare-build`，所以正式站的 `/links` 與所有登入後路由實際都回傳首頁 HTML（`index,follow`、canonical 指向 `/`），`seo-links.html` 與 `noindex.html` 沒有被使用。
- 修改：`worker/index.mjs` 新增 `seoAssetPathFor`，GET／HEAD 時 `/links` 改讀 `/seo-links`，其餘非首頁、無副檔名、非 `/static/`、非 `/api/` 的路徑改讀 `/noindex`；首頁、靜態檔、API 與其他 HTTP 方法不變。未移植 `_redirects` 中 `/home`、`/shop` 等轉址，避免改變現有 SPA 行為。
- 修改：`Showcase.jsx` 頁尾新增「教材音檔」「免費學習工具」「教學文章」連結（後兩者為一般 `<a>`，由 Worker 轉送到工具箱）；`Showcase.scss` 讓頁尾連結可換行；`public/index.html` 的 `<noscript>` 加上同樣三個連結。
- 風險：中。所有登入後路由的初始 HTML 由首頁殼改為 noindex 殼，兩者是同一份建置輸出，只差 title、description、robots 與 canonical。還原方式：revert 本次 commit。
- 驗證：`node --test worker/index.test.mjs` 13 項通過（含 3 項新增）；`git diff --check` 通過。未在本機執行 Production build，由 Cloudflare 建置。
- 未驗：正式站部署後須實測 `/links`、`/login`、`/student/dashboard` 的 robots 標記與登入流程是否正常，以及首頁頁尾在手機寬度的排版。

### 免費試聽一課 `/try`、家長介紹頁 `/parents` 草稿（2026-10-12，分支 `feature/free-trial-lesson`，草稿、未合併）

- PR #540（後台選單）已合併至 `main`（merge `16526f16`），先與 #539 的文件衝突合併解決。
- 背景：擁有者想對外開放、吸引非英文班家長；討論後先以「單一免費試聽單元」驗證需求，暫不改收費與權限模型。擁有者同意以 Workbook 1 P28「顏色」為試聽內容。
- 純前端、無後端：`Pages/TrialLesson.jsx`、`css/TrialLesson.scss`、測試；`App.jsx` 新增公開路由 `/try`（lazy）。影片用 `youtube-nocookie` 嵌入、點擊後才載入；口說為自我練習（不錄音、不評分），題目文字取自已發布題組並內嵌於頁面。尚無任何入口連結。
- 擁有者回覆（2026-10-12）：音檔「直接從我的電腦中找」→ 採用 `D:彬的檔案AlanEnglish 檔案Workbook 1-5 最新MP3 (2026-09-28)Workbook 1-p28.mp3`（與「單頁MP3草稿」資料夾的 `Workbook_1_P28.mp3` 內容相同，3,998,210 bytes），複製為 `public/samples/workbook-1-p28.mp3`。注意：正式站 R2 的同名音檔為 4,404,096 bytes、etag 不同，**不是同一個版本**，待擁有者確認內容。口說改為「可錄音評分、用本機辨識」；新增家長介紹頁。
- 資料修正（已套用正式庫，擁有者同意）：`speaking_questions.id = 231`（Workbook 1「P28 顏色」第 7 題）的 `simple_answer`／`model_answer` 由 `pruple` 改為 `purple`；修正後全庫已無 `pruple`，既有 TTS 資產文字不含該錯字。第 6 題「African berry … blue」語意仍待擁有者確認。
- 口說錄音：新增 `hooks/useTrialSpeaking.js`，沿用 `localSpeakingRecognizer`（whisper-tiny.en，於裝置上執行）與 `convertAudioBlobToWav`；最多錄 6 秒，辨識文字含目標單字即通過，不呼叫後端。新增 `Pages/ParentGuide.jsx`、`css/ParentGuide.scss`、路由 `/parents`。
- 驗證：`TrialLesson.test.jsx`、`ParentGuide.test.jsx` 共 9 項通過；本機 375 寬實看兩頁首屏、試聽音檔可載入（約 167 秒）。**未驗**：實際錄音與辨識（需麥克風）、影片播放、桌面寬度、iPhone Safari。家長頁提到「每週一封 Email」——目前自動寄送仍為關閉，上線前需開啟或改文案。

### 後台選單整理（2026-10-12，分支 `feature/admin-nav-tidy`，待擁有者說「幫我合併」）

- PR #538 已於 2026-10-12 發布：Workers Builds 成功，正式站 JS／CSS 含 `gamification-page--student`、`weekly-report-page--student`、`speaking-book-card__tally` 與排行榜快取鍵。
- 擁有者決定（2026-10-12）：後台選單改為「學生／作業／教材／設定」；獎品管理、等級與晉級測驗、Boss 預覽、後台排行榜、新增連結「先收起來只要隱藏」。擁有者另表示方向為「完全開放、免費使用，口說只用本機辨識不用付費 AI」——此為方案與權限的重大變更，**尚未實作**，待釐清範圍；據此一併把教材商品包、商城訂單與出貨的入口收起（僅隱藏）。
- 純前端：只改 `MainNavbar.jsx` 的教職員桌面與手機選單及其測試；路由、頁面、後端與權限未動。教職員頂層不再顯示發音教練示範／口說預覽／AI 教材，改放入「教材」選單；新增「作業」入口。
- 驗證：`MainNavbar.test.jsx` 35 項通過（含新增「已收起頁面無入口」「老師無設定選單」斷言）。**未做畫面實看**：本機預覽登入的是學生帳號，無法看教職員選單；需擁有者以管理員帳號確認。
- 後續（未做）：管理首頁與各管理頁面的版面精簡，需擁有者逐頁確認用途後分批進行。

### 主網域掛載 Alan 工具箱公開頁（2026-10-12，已發布）

- 發布紀錄：PR #539 合併為 main `3db37dfb`，Cloudflare 部署完成。正式站實測 `alanenglish.com.tw/zh-tw/`、`/zh-tw/math/gcd-calculator/`、`/sitemap-index.xml`、`/_astro/*` 皆由工具箱回應 200，`/zh-tw` 301 至 `/zh-tw/`；`/`、`/login`、`/links`、`/ads.txt`、`/api/basic-reading/catalog` 正常。工具箱 repo 已把 canonical 與 sitemap 改為主網域（commit `63a7ab1`）。擁有者已於 AdSense 後台要求複查，狀態為「正在接受審查」。

- 背景：AdSense 以「缺乏價值的內容」拒絕 `alanenglish.com.tw`；主網域可索引頁僅 `/` 與 `/links`。工具箱（另一個 repo `teacher-toolbox`，Astro 靜態站，Netlify 部署於 `tools.alanenglish.com.tw`）有約 90 個繁中工具頁與 24 篇文章。
- 修改：`worker/index.mjs` 新增 `isToolboxPath`／`handleToolbox`，只對 GET／HEAD 且路徑為工具箱語系前綴（`/zh-tw/`、`/en/` 等 12 個）、`/_astro/*`、`/sitemap-index.xml`、`/sitemap-0.xml` 與 4 個工具箱靜態檔的請求，轉送到 `https://tools.alanenglish.com.tw`；不轉送 Cookie 與 Authorization；上游轉址改寫回主網域；上游失敗回 502。其餘路徑行為不變。`public/robots.txt` 新增工具箱 sitemap。
- 風險：動到正式 Worker 路由，但不涉及登入、權限、付款、資料庫或 Edge Function；語系前綴與現有 SPA 路由無重疊。還原方式：revert 本次 commit。
- 驗證：`node --test worker/index.test.mjs` 10 項通過（含 4 項新增）；`git diff --check` 通過。`scripts/seo-foundation.test.mjs` 有 2 項因本機沒有 `build/` 而失敗，與本次修改無關，未執行 Production build。
- 未驗：Worker 實際對同一 Cloudflare zone 的子網域發出 subrequest 是否正常，須於正式站部署後以 `alanenglish.com.tw/zh-tw/` 實測。
- 後續（工具箱 repo）：正式站驗收後，把工具箱的 canonical、sitemap 網址改為主網域。

### 三頁精簡、口說流程測試修復（2026-10-12，分支 `feature/daily-goal-and-tidy`，待擁有者說「幫我合併」）

- 純前端，無後端變更。PR #536（頂端列頭貼）已於 2026-10-12 發布，Workers Builds 成功、正式站含 `ae-growth-header__mark has-avatar`。
- 測試修復：`SpeakingChallengeFlow.test.jsx` 原 9 項（加上 AE Points 收起後共 10 項）失敗，原因是 `c58a8ab6`（僅挑戰模式計通關）之後測試未更新：朗讀關卡不再強制改為 easy、關卡摘要同時提供自由練習與挑戰、easy 完成標題為「練習完成！」、下一關僅在挑戰通過後提供。已改為現行行為，22 項通過；未改任何元件。
- 每日小目標：曾實作「今天聽了 n / 3 首」，擁有者實看後認為用處不大，已於同分支移除（相關檔案還原為 main 版本）。
- `SpeakingBookCard.jsx` 新增 `speaking-book-card__tally`，其餘以 `SpeakingMinimalLevel.scss` 隱藏；新增 `css/StudentPagesMinimal.scss`，以 `gamification-page--student`／`weekly-report-page--student` 限定學生視角精簡排行榜與每週報告。
- 換頁速度：新增 `hooks/useStudentWarmup.js`（由 `MainNavbar` 以學生目錄呼叫）：閒置時預載 `StudentAssignments`／`TextbookSpeakingChallenge`／`WeeklyReport` 的 chunk，並以既有 `studentPageCache` 預抓 `leaderboard:{class|overall}:week` 與最多 8 本未鎖教材的 `book:{code}`（最近聆聽者優先、逐一請求、已有快取不重抓）。`LearningLeaderboard.jsx` 學生視角改為先顯示快取再強制更新。未改後端與權限：每個請求與頁面本身發出的相同。實測（本機、測試學生）：排行榜「載入中」由約 0.7–0.8 秒降為 0。
- 驗證：相關測試通過（數字見對話回報）；本機測試學生實看 375 寬的口說教材卡片、排行榜、每週報告（週次切換原為白字白底，已修）。未驗：1440 桌面、iPhone Safari。
- 未做：家長每週報告自動寄送的開關仍為關閉，需擁有者於管理後台先手動寄一封測試信再開啟。

### 頂端列顯示學生頭貼（2026-10-12，分支 `feature/header-avatar`，待擁有者說「幫我合併」）

- 純前端：`StudentGrowthHeader.jsx` 的 `ae-growth-header__mark` 只在有 `avatarUrl` 時渲染 `StudentAvatarImage`（無頭貼不顯示圖案；1280px 以上隱藏，因桌面帳號區已有頭貼）。`StudentNavbar.jsx` 的「我的進度」按鈕圖示由頭貼改為 `FiTrendingUp`。
- 驗證：StudentGrowthHeader、MainNavbar 共 40 項通過；本機測試學生實看 375 寬與面板寬度。未驗：未設定頭貼的帳號畫面（僅測試確認）、1440 桌面、iPhone Safari。

### 「加到手機桌面」教學頁 `/install`（2026-10-12，已發布）

- 發布紀錄：PR #533 合併為 main `e3605a7b`，Workers Builds 成功。正式站 `alanenglish.com.tw/install` 回應 200，桌面寬度實看標題、QR Code、Safari／Chrome 切換、三步驟與示範手機圖示皆正常、無水平溢出。未驗：iPhone／Android／LINE 實機。
- 修正（同日，尚未部署）：擁有者回報用手機開啟仍看到 QR Code。原本只看 User-Agent，手機開「電腦版網站」或 UA 被判成電腦時會誤顯示；改為還要同時符合「非觸控主要指標」且寬度 ≥ 760px 才顯示（`isHandheldScreen`）。被誤判的手機若 UA 含 Linux 預設顯示 Android 步驟。`InstallGuide.test.jsx` 11 項通過。擁有者實際使用的手機與瀏覽器未確認。

- 分支 `claude/web-app-home-screen-guide-e55323`，基準 main `fe2235a0`。純前端、公開頁，不涉及登入、權限、資料庫或 Edge Function。
- 新增 `Pages/InstallGuide.jsx`、`css/InstallGuide.scss`、`fragment/InstallEntry.jsx`、`utils/installGuide.js`；`App.jsx` 新增公開路由 `/install`（未列入 `publicSeo.json`，維持 noindex）；`Showcase.jsx`（主視覺卡片、FAQ、頁尾連結）與 `Login.jsx` 加入口。
- 行為：依 User-Agent 判斷 iOS／Android／桌面與 LINE、Facebook、Instagram 內建瀏覽器；LINE 用 `openExternalBrowser=1` 轉到外部瀏覽器；Android Chrome 若觸發 `beforeinstallprompt` 顯示一鍵安裝；桌面顯示 QR Code；已是 standalone 時隱藏入口。示範為 CSS 繪製的手機動畫（尊重 reduced-motion），沒有真實截圖或影片檔。
- 後續（同日）：依擁有者要求，iPhone／iPad 同時教 Safari 與 Google Chrome 兩種做法（`GUIDES` 拆成 `ios-safari`／`ios-chrome`，新增瀏覽器選擇鈕；UA 含 `CriOS` 時預設 Chrome）。`InstallGuide.test.jsx` 10 項通過，本機 390 寬實看 Chrome 步驟。iPhone 上 Chrome 的實際選單位置未以實機確認。
- 後續（同日）：瀏覽器圖示改為內嵌 SVG 的 Safari／Chrome 標誌；依擁有者要求把頁面精簡為標題、裝置與瀏覽器切換、三步驟（各一句）與示範手機，移除步驟說明小字、播放鍵、完成畫面與頁內常見問題（排錯內容改記在使用手冊）。示範手機的獅頭圖示不再隨步驟重新掛載，並加上外框。擁有者回報「Safari 的示範手機看不到獅頭圖示」，本機 Chromium 無法重現，原因未確認。`InstallGuide.test.jsx` 10 項通過，本機 390 寬實看。
- 驗證：`InstallGuide.test.jsx` 與 `Login.test.jsx` 共 12 項通過；本機 `localhost:3210` 實看 `/install`（375／390 寬與桌面 1024 寬）、首頁與登入頁入口，無水平溢出。未跑完整測試與 production build（低風險 UI，依 16.1）。
- 未驗：iPhone Safari、Android Chrome、LINE 內建瀏覽器實機（含一鍵安裝與 LINE 轉外部瀏覽器是否生效）；iOS 各版本「分享」按鈕位置不同，文案以「沒看到就先點⋯」涵蓋。
- 已知：`Showcase.test.jsx` 的 2 項斷言在本次修改前就已過期（找不到「AI 口說大挑戰」等標題），本次未處理。此 worktree 路徑含 `.claude`，`react-scripts test` 的 testMatch 找不到測試，需以相對 glob 的 jest 設定執行。

### 後端停止發放 AE Points、關閉兌換（2026-10-12，已發布）

- 發布紀錄：PR #534 合併至 `main`（merge `b4647c80`）。正式庫 migration 版本 `20261011170703 disable_ae_points_earning`（repo 檔名已對齊）；`gamification` 部署為 v44。套用後唯讀驗證：函式本體為 `select false`、對所有學生皆回 false、`authenticated` 無執行權、`service_role` 有；下載線上 `gamification` 原始碼確認含 `REWARD_SHOP_OPEN = false` 與兩處 410；既有餘額（1 位測試帳號）與 ledger（4 筆）未變。PR #532 的 Workers Builds 成功，正式站 JS／CSS 已含新播放器與暫停提示。未驗：以學生身分實際呼叫 `rewards` 得 410、實際聽完一首確認只發 XP。

- 擁有者已同意改後端（2026-10-12）。高風險：migration＋Edge Function。
- `supabase/migrations/20261012090000_disable_ae_points_earning.sql`：只重新定義 `private.ae_student_can_earn_points(bigint)` 為 `select false`。所有發獎路徑（`ae_gamification_grant_v2`、口說通關、生日）皆以此判斷是否給點並將正點數歸零，因此 XP／等級／ledger／既有餘額不變，不刪改任何資料列。還原方式寫在 migration 註解（恢復原函式本體）。
- `supabase/functions/gamification/index.ts`：新增 `REWARD_SHOP_OPEN = false`，`rewards` 與 `redeem` 回 410 `reward_shop_closed`；admin 動作不變。還原：改回 true 重新部署。
- 套用前唯讀確認（正式庫）：線上函式本體與 repo 相同、無多載；有點數餘額的學生 1 位（測試帳號）；兌換紀錄 0 筆；啟用中的獎品 1 項；最後 migration `20261011124042`。
- 套用步驟（合併至 `main` 後）：`apply_migration` → 部署 `gamification` → 唯讀驗證函式本體與以測試學生呼叫 `rewards` 得 410。
- 未驗：無法在本機執行 Deno 測試；發獎回傳值為 0 點需於套用後以實際完成一次有效聆聽確認（會動到測試帳號資料，待擁有者同意）。

### PR #532 已發布（2026-10-12）

- `feature/player-simplify` 合併至 `main`（merge `756175e3`）：播放器精簡、獎品商城與 AE Points 前端收起、暫停提示改版。Workers Builds 結果與正式站字串檢查見對話回報。

### 獎品商城與 AE Points 前端收起、暫停提示改版（2026-10-12，同分支 `feature/player-simplify`／PR #532，待擁有者說「幫我合併」）

- 擁有者決定：收起獎品商城，聽力只給經驗值（目前無正式學生帳號）。
- 新增 `src/constants/rewardShop.js` 的 `REWARD_SHOP_ENABLED = false`；`/student/rewards` 導回 `/student/settings`，`MainNavbar`／`LearningLeaderboard` 的 `hasRewardsAccess`、`StudentGrowthHeader` 點數按鈕、`ListeningRewardFeedback`、`listeningRewardText`、`SpeakingBookCard`、`SpeakingChallengeAnimation`、`WeeklyReport`、`AcademyInviteSignup` 的 AE Points 顯示皆依旗標隱藏。既有「商城開啟」測試以 `jest.mock` 明示旗標為 true 保留；新增 `rewardShopOff.test.jsx` 驗證出貨預設。
- `PlaybackPausedDialog` 與「還在學習嗎？」改文案與樣式（`FooterPlayerMinimal.scss`），焦點鎖定、倒數與恢復邏輯未動。
- **尚未做（高風險，需擁有者該批明確授權）**：後端 `record-play`／`gamification`／`speaking-challenge` 仍會寫入 AE Points ledger，`gamification` 兌換端點仍可被有效在校生直接呼叫。建議下一步：後端停止新增 AE Points 並讓兌換端點回 410，採 additive migration／函式更新，於 `main` 部署。
- 驗證：11 組共 151 項通過；本機測試學生實看頂端列無金幣、`/student/rewards` 導回、排行榜無金幣、「播放已暫停」新樣式（以模擬分頁隱藏觸發，未恢復播放）。未驗：「還在學習嗎？」實際畫面、升等與熟練慶祝畫面、iPhone Safari。

### 聽力播放器精簡（2026-10-12，分支 `feature/player-simplify`，待擁有者說「幫我合併」）

- 純顯示層。`MusicPlayer.jsx` 新增 `CoverageRing`（以既有 `coveragePercent`／`sessionIneligible` 繪製，80% 為滿），取代迷你列、桌面列的音符圖示；全螢幕播放器的圖示區改為頁碼＋教材名，並新增圈圈說明列。新增 `FooterPlayerMinimal.scss`（於 `FooterPlayer.scss` 之後載入）覆寫外觀：淺色全螢幕、隱藏喜歡／不喜歡、熟練說明句、桌面浮動狀態列（保留給輔助科技），全螢幕底部預留學生底部導覽高度，設定選單置中。
- 未動：覆蓋率計算、`record-play`、seek／倍速判定、noInteraction、續播與音檔載入；`toggleTrackReaction` 邏輯仍在，只是按鈕不顯示。
- 驗證：MusicPlayer.visibility、ListeningRewardFeedback、Playlist 共 38 項通過；本機 `localhost:3000` 測試學生播放約 3 秒即暫停（不灌次數），實看 375 寬迷你列、全螢幕與設定選單。未驗：聽滿 80% 的打勾狀態與加速狀態（需實際聽完）、桌面列僅以計算樣式確認、iPhone Safari。

### PR #531 已發布（2026-10-12）

- `fix/page-length` 合併至 `main`（merge `fe2235a0`），Workers Builds 成功；正式站 `alanenglish.com.tw` 的 JS／CSS 已含「接著聽」「作業遲交」「今天還能練幾輪」「上次聽到這裡」等字串與 `student-progress__listen`、`playlist-track--last-heard`。未做：正式站登入後逐頁實看、iPhone Safari。

### 口說大挑戰首頁精簡、作業用語「遲交」（2026-10-12，併入 PR #531，待擁有者說「幫我合併」）

- 同分支 `fix/page-length`。純前端顯示，額度與作業狀態判斷未動。
- `TextbookSpeakingChallenge.jsx`：`speaking-catalog-help` 移入首頁標題卡，summary 改為「麥克風＋剩餘／上限」計數；樣式在 `SpeakingMinimalLevel.scss`（隱藏小標、說明句、三步驟與重複數字）。老師預覽維持原標題文字、不顯示計數。
- `SpeakingChallengeRules.jsx` 學生與家長可見文字改為白話（移除「Azure」「本機」），僅文案、規則數值未動；`SpeakingChallengeRules.test.jsx` 原有 2 項過期斷言已更新並新增「不得出現 Azure／本機」檢查，`TextbookSpeakingChallenge.test.jsx` 同步；兩組共 57 項通過。窄畫面計數字級縮小。
- 修正：計數標示原本被 `speaking-challenge-hero__copy`（z-index 2）蓋住而點不到；改為 summary `z-index: 3`、標題層 `pointer-events: none`，並加上「規則」文字與箭頭。
- `studentLearning.js` 的 `assignmentStateLabel.overdue` 改為「遲交」，`StudentAssignments.jsx`、`Playlist.jsx` 提醒文字同步；老師與管理端用語未動。
- 驗證：TextbookSpeakingChallenge、StudentAssignments、Playlist、StudentProgressOverview 等 5 組共 87 項通過；本機測試學生實看口說首頁 375 寬的收合與展開。未驗：桌面寬度、iPhone Safari。

### 我的進度：「接著聽」大卡與彩色圖示（2026-10-12，併入 PR #531，待擁有者說「幫我合併」）

- 同分支 `fix/page-length`。純前端：`StudentProgressOverview.jsx`、`css/StudentSettings.scss`、對應測試。
- 最近一本的書籤改為獨立卡片 `student-progress__listen`（頁碼為主、教材名為輔）；有作業時排在作業卡下，無作業時取代原「繼續聽」森林卡。其他教材的書籤列移除。
- 清單列圖示改為彩色方塊 `student-progress__tile--*`；「作業」列僅在未完成數不等於 1 時顯示（還有 N 份／都完成了）。
- 作業卡改橫向（文字左、圓形按鈕右），標籤「作業已逾期」改「作業遲交」；作業頁與聽力頁的「已逾期」用語未動。
- `assignmentListening.js` 新增 `assignmentDisplayTitle`（僅顯示層：標題開頭的 YYYYMMDD 轉為 YYYY/MM/DD，資料不變），用於我的進度、`StudentAssignments.jsx`、`Playlist.jsx`；老師端不變。圓形按鈕移除陰影。新增 `assignmentListening.test.js`；四組測試共 32 項通過。
- 驗證：StudentProgressOverview、StudentSettings 共 23 項通過；本機測試學生實看 375 與 1440 寬。未驗：iPhone Safari。

### 作業標示教材名稱、教材聽力頁標題旁完成數（2026-10-12，併入 PR #531，待擁有者說「幫我合併」）

- 同分支 `fix/page-length`。純前端顯示，計次與作業邏輯未動。
- `StudentAssignments.jsx`：作業卡片聽力區標題改顯示教材名稱（無教材資料時維持「指定音檔」）。
- `Playlist.jsx`：作業模式的列表標題改為教材名稱＋「指定音檔 N 個」，頁首重複的教材名稱只留給輔助科技；一般教材模式移除「聽力任務列表」標題，改在頁首教材名稱右側顯示 `已完成 / 全部`（沿用既有 `stats`，完成＝熟練 30 次），列表區塊改用 `aria-label`。樣式在 `StudentAssignmentsMinimal.scss`。
- 上次聽到標示：`Playlist.jsx` 在一般教材模式為上次聽到（或 `?resume=`）的音檔外層加 `playlist-track--last-heard` 與「上次聽到這裡」標籤；黃框常駐，`:target` 時閃爍（reduced-motion 關閉）。
- 驗證：Playlist、StudentAssignments、MusicCard 共 31 項通過；本機 `localhost:3000` 以測試學生實看 375 與 1440 寬。未驗：iPhone Safari、口說關卡練習音檔模式（標題維持原樣）。

### 作業頁重新設計、Boss 挑戰入口元件（2026-10-11，併入 PR #531，待擁有者說「幫我合併」）

- 同分支 `fix/page-length`。純前端。
- 作業：新增 `css/StudentAssignmentsMinimal.scss`（由 `StudentAssignments.jsx` 與 `Playlist.jsx` 最後載入），以覆寫方式隱藏說明性區塊並統一為單欄卡片；頁面標題文字改為「作業」。JSX 結構、資料與作業計次邏輯未動，被隱藏的元素仍在 DOM。
- Boss：新增 `BossChallengeEntry.jsx`／`BossChallengeEntry.scss`（火焰卡片，含 reduced-motion），`StudentNavbar` 新增 `bossEvent` 參數（預設 null）並在冒險選單與底部導覽顯示。目前沒有任何資料來源傳入 `bossEvent`，學生端不會出現；正式 Boss 場次、通知與後端仍不存在（main 上只有管理員單機預覽 `/admin/boss-preview`）。
- 驗證：StudentAssignments、Playlist、MusicCard、MainNavbar 共 66 項通過；本機 `localhost:3000` 以測試學生實看作業列表與作業聽力頁（390 與 1440 寬，1440 寬初版卡片被舊 grid 擠窄，已修）；Boss 按鈕以暫時強制開啟方式實看後已還原為 null。
- 後續：擁有者指出作業聽力頁的音檔卡片分成上下兩層。`MusicCard` 標題去掉重複的教材名稱前綴、作業模式新增精簡次數 `music-card__count`（原文字保留給輔助科技）；`MusicCard.scss` 把聽力頁音檔卡片在所有寬度改為單列（播放、名稱、右側次數與影片圖示），影片按鈕在卡片上只顯示圖示。本機 390 寬實看作業聽力頁與一般聽力頁，卡片高 90px、無水平溢出；MusicCard、Playlist、StudentAssignments 共 31 項通過。
- 未驗：混合任務包（mission pack）與 AI 測驗型作業的卡片（測試帳號只有聽力作業）；iPhone Safari。

### 我的進度版面整理（2026-10-11，併入 PR #531，待擁有者說「幫我合併」）

- 同分支 `fix/page-length`。`StudentSettings`：標題改為僅供輔助科技讀取；個人卡移除「我的學習角色」、AI Premium 徽章、頭貼格式說明與暱稱長說明，暱稱表單改為卡片的直接子元素並跨兩欄。`StudentProgressOverview`：「接下來」卡加回 `unified-forest-a-v1.webp` 底圖、標籤與卡內按鈕樣式。
- 驗證：StudentSettings、StudentProgressOverview 共 22 項通過；ESLint、SCSS 編譯通過。於本機 `localhost:3000`（已登入測試學生）在 390、768、1440 寬實看與量測：無水平溢出，頭貼與名稱不重疊（初版在 1440 寬重疊，已改欄寬）。
- 未驗：iPhone Safari 實機。

### 學生頁面底部多餘空白（2026-10-11，PR 待擁有者說「幫我合併」）

- 擁有者以 iPhone 截圖回報我的進度頁尾有大片空白並要求檢查所有頁面長度。發布紀錄補記：PR #530 已合併為 main `b927838f`，Workers Builds 成功，線上口說 chunk 含 `speaking-gap-cue`。
- 原因：`.app-content` 已為底部導覽列保留 `94px + offset`（播放時更多），但多數頁面根元素仍各自加 58～190px 的 `padding-bottom`，且 Playlist、WeeklyReport、ReviewCenter、AIMaterialGenerator 等在殼層內又設 `min-height: 100vh`，兩者疊加。另發現播放時 `Containerfull` 以 inline `paddingBottom`（預設 110px／`curr_margin`）蓋掉學生版 `has-player` 規則。
- 修正（只加在 `StudentNavbar.scss`，範圍 `max-width:1279px` 且有底部導覽、排除 `speaking-challenge-active` 與 `sr-immersive`）：`.app-content` 改為直向 flex，頁面根元素 `flex:1 0 auto; min-height:0; padding-bottom:16px`（皆 `!important`）；`has-player` 的 padding 以 `!important` 還原為 `176px + offset`；`html` 背景設為 `#f7f9fc`。各頁 SCSS 未逐一修改。
- 量測（以實際編譯的殼層與八個學生頁面樣式組成的模擬頁，390×800）：短內容時 playlist、weekly-report、review-center、ai-studio 的多餘捲動由 183px 變 0；長內容時頁尾留白由 156～214px 統一為 130px，內容底端高於導覽列 42px；播放中的 padding 為 196px。
- 後續（同日）：依擁有者要求以 `npm start` 在本機 `localhost:3000` 啟動本分支並以已登入的測試學生實測（連正式後端，僅瀏覽、未送出任何資料）。12 個學生頁面於 390×844、768×1024、1440×900 量測：手機／平板頁尾留白 130～173px（含導覽列 88px）；桌面原本未套用規則，短頁面（review、speaking-challenges、account/security）被撐出 19～147px 的多餘捲動、頁尾 136～306px，因此把頁面填滿規則改為所有寬度的學生頁面（`body:has(.ae-student-navbar)`），重量後短頁面多餘捲動為 0、頁尾 94～137px。三種寬度皆無水平溢出。`localhost:3100` 無法登入（後端允許來源只有 3000）。
- 未驗：iPhone Safari 實機；老師／管理員頁面未套用也未檢查。截圖中導覽列下方半個螢幕的白色區域無法在此重現，推測是 iOS 捲過頭的回彈區，僅以 html 背景色處理，未確認。

### 看圖挖空句：大字、空格中文、移除圖片（2026-10-11，PR 待擁有者說「幫我合併」）

- 擁有者以 iPhone 截圖回報 #525／#527 沒有套到看圖挖空句畫面：該畫面由 `WorkbookOnePictureChallenge` 渲染，句子在 `.speaking-gap-sentence`（非 h2），且 `hideHelp` 在 easy 模式一律為 true，所以沒有放大、也沒有提示按鈕。
- 發布紀錄補記：PR #528（`4e0a03a1`）、#529（`97f82874`）已合併；`guardian-email` 已由 main 部署（OPTIONS 200、未登入 401、假排程憑證 403）；Workers Builds 成功。`guardian_email_settings.enabled` 仍為 false。
- 分支 `feature/speaking-gap-chinese`，基準 main `97f82874`。純前端。
- `WorkbookOnePictureChallenge`：gap 模式不再渲染 `SpeakingVisualAid`；以 `pictureCueZh(visual_aid.alt_zh)` 取中文（取第一個名稱並去量詞），單一空格放進空格、多空格則顯示 `.speaking-gap-cue`；easy 模式且 `hint_voids_pass` 時顯示提示按鈕。正式庫 92 題皆有中文 alt（唯讀核對），其中 10 題為多空格。
- `SpeakingMinimalLevel.scss`：`.speaking-gap-sentence` 28～42px、隱藏 `.speaking-foundation-count`。
- 驗證：WorkbookOnePictureChallenge 16 項（含 `pictureCueZh` 6 例）、SpeakingPracticeSteps、TextbookSpeakingChallenge 通過；編譯全部口說樣式後於 390px 量測句子 30.4px、空格中文 24.9px 黃底。模擬頁因缺少全站 box-sizing 重設而有卡片溢出，非本次變更造成，未能以此確認實機寬度。
- 未驗：真實學生帳號的關卡、92 題中文是否都恰當、iPhone Safari。

### 家長每週學習報告 Email：只寄已驗證信箱、加入口說與作業（2026-10-11，PR 待擁有者說「幫我合併」／後端尚未部署）

- 分支 `feature/guardian-weekly-email`，基準 main `ea9da6ad`。只改 `supabase/functions/guardian-email/index.ts`，無 migration、無前端變更。
- 既有狀況（正式庫唯讀核對）：`guardian-email` 函式、Resend 寄信、`guardian_email_settings`（週一 9 點、寄件信箱已設定）與每小時排程 `alan-english-guardian-weekly-dispatch` 都已存在，但 `enabled = false`，從未寄出過週報；目前 1 筆家長聯絡資料。
- 變更：收件人必須有 `email_verified_at`（批次查詢與逐筆檢查都加上，未驗證回報 `guardian_email_not_verified`）；報告新增口說大挑戰（`speaking_challenge_mode_progress` 當週通過題數、`speaking_pronunciation_attempts` 當週練習次數）與做到一半的作業數，口說練習也計入練習天數；信件改為三個大數字加明細，AI 教材與智慧複習只在有資料時顯示，加上行動裝置 viewport。
- 驗證：把信件產生函式抽成純 JS 以假資料執行，文字版與 HTML 皆正常，並於 400px 截圖目視。Edge Function 本身未在 Deno 環境執行或型別檢查；沒有實際寄出任何信。
- 待發布：合併後由 main 部署 `guardian-email`；部署後請管理員先對一位學生手動寄一封確認，再決定是否把自動寄送打開。

### 我的進度頁重做：一個下一步＋一張清單（2026-10-11，PR 待擁有者說「幫我合併」）

- 分支 `feature/progress-page-polish`，基準 main `ea9da6ad`。純前端。
- 發布紀錄補記：PR #525（`f42dba84`）、#526（`2bf2a561`）、#527（`ea9da6ad`）已於 2026-10-11 合併，Workers Builds 成功，正式 `main.97151943.js`／`main.a24adfd2.css`；`speaking-challenge` 已由 main 以 CLI 部署，OPTIONS 200、未登入 401。線上確認：favicon 連結帶 `?v=lion1`、manifest 與 apple-touch 指向 v3 圖示、分享圖仍為 `og-image.png`、口說 chunk 含 `hint_voids_pass` 與 `speaking-answer-slot`。#526、#527 合併前各自同步 main 並解掉文件與 `SpeakingPracticeSteps.jsx` 的衝突。帶登入的口說 easy 挖空題流程未驗。
- `StudentProgressOverview` 重寫：頂部單一「接下來」卡（作業 → 續聽 → 選教材），下方沿用 `student-settings-list` 的列表（作業數、最近教材位置、進行中的口說教材、每週報告、排行榜）。資料來源與權限判斷不變。
- `MusicPlayer` 的精簡獎勵文字改用 `LISTENING_MASTERY_REQUIRED_PLAYS`（原本寫死 /10）。
- 驗證：StudentProgressOverview 7 項、StudentSettings、MusicPlayer.visibility 通過；ESLint、SCSS 編譯通過；編譯後樣式的靜態預覽於 400px 截圖目視，無水平溢位。
- 未驗：真實登入、桌面寬度、iPhone Safari。已知：`SpeakingChallengeFlow.test.jsx` 仍有既有的 9 項失敗未查。

### 口說簡單版：看圖挖空句隱藏答案、提示取消該題通過（2026-10-11，PR 待擁有者說「幫我合併」／後端尚未部署）

- 分支 `feature/speaking-easy-gap`，疊在 `feature/speaking-level-minimal`（PR #525）之上。擁有者決定：圖片挖空句用圖片當線索（不補中文）、中文線索問答保留原樣、不做 Azure 拼字題；因此不需要新資料表，先前草擬的 `speaking_question_easy_gaps` migration 已移除，從未套用到遠端。
- `speaking-challenge`：easy 模式且題型為 `picture_gap_sentence` 時不回傳答案並標記 `hint_voids_pass`；`reveal_hint` 在 easy 模式只允許這類題目；`complete_question` 的提示檢查改為兩種模式都執行。解鎖與獎勵規則未動（仍以挑戰模式為準）。
- 前端：`revealSpeakingChallengeHint` 帶入目前模式；`SpeakingPracticeSteps` 以 `hintVoidsPass` 統一挑戰模式與 easy 挖空題的提示行為。
- 驗證：SpeakingPracticeSteps、TextbookSpeakingChallenge、speakingChallengeService 相關測試通過。Edge Function 沒有在 Deno 環境執行或型別檢查（本機無 Deno）。
- 待發布：合併後由 main 部署 `speaking-challenge`；部署前後端不一致期間，easy 挖空題仍會顯示完整答案（舊後端），不會壞。
- 未驗：真實學生帳號的 easy 挖空題流程、提示後 409 的畫面呈現。

### 獅頭 Favicon、學生頂端列移除 Logo、成長列改版（2026-10-11，PR 待擁有者說「幫我合併」）

- 分支 `feature/lion-favicon-growth-header`，基準 main `2aa78382`。純前端與靜態資產。
- Favicon：來源為擁有者提供的「Alan English 獅頭剪裁圖.png」（1360×1156，透明底），裁到可見範圍後置中縮成 16／32／48px；覆寫 `public/favicon-16x16.png`、`favicon-32x32.png`、`favicon.ico`（內含三種尺寸），`index.html` 與 `App.jsx` 的連結加上 `?v=lion1` 以避開瀏覽器快取。另新增 `apple-touch-icon-v3.png`、`android-chrome-192x192-v3.png`、`android-chrome-512x512-v3.png`（白底，獅頭占 62～72% 以符合 maskable 安全區），並更新 `index.html`、`App.jsx`、`manifest.json`、`web-push-sw.js` 的引用；舊檔保留。分享預覽圖 `og-image.png` 依擁有者決定維持原圖。推播通知的小徽章沿用 favicon-32，會一併變成獅頭。
- `StudentNavbar` 移除 `Navbar.Brand`（老師／管理員的 `MainNavbar` 品牌保留）。
- `StudentGrowthHeader.scss`：成長列改為兩個獨立圓角格（等級白底、點數淡黃底），等級與點數 18px（手機 16px）、進度條 6px、觸控高度 48px；格內的小字說明以 CSS 隱藏，JSX 與詳情視窗未改。
- 驗證：MainNavbar、StudentGrowthHeader 共 39 項通過；ESLint、SCSS 編譯通過。以編譯後樣式的模擬頂端列在 390px 量測：成長列 266px、與通知／選單按鈕同列、無水平溢位；截圖工具多次逾時，只目視到等級格。
- 未驗：真實登入後的頂端列、桌面寬度、iPhone Safari、分頁圖示實際顯示。

### 口說關卡畫面精簡（2026-10-11，PR 待擁有者說「幫我合併」）

- 分支 `feature/speaking-level-minimal`，基準 main `2aa78382`（PR #524 已合併並由 Workers Builds 成功發布，正式 `main.77029cef.js`／`main.95262401.css` 含雙欄教材卡片）。純前端顯示，未動錄音、評分、進度或獎勵邏輯。
- 新增 `css/SpeakingMinimalLevel.scss`（最後載入，以 `body.speaking-challenge-active` 為範圍）：隱藏說明性元素，狀態訊息改為僅螢幕閱讀器可讀，句子字級 `clamp(32px, 8.6vw, 46px)`。因既有口說樣式在多個斷點重複覆寫字級，這份樣式使用 `!important`。
- `SpeakingPracticeSteps`：參考句型的挖空改為顯示中文標籤（`speaking-answer-slot`），不再替換成底線；`answerPatternForLearner` 仍保留給其他用途。
- 驗證：SpeakingPracticeSteps、SpeakingPronunciationRecorder、TextbookSpeakingChallenge 共 113 項通過；ESLint、SCSS 編譯通過。把全部口說樣式編譯後套在模擬的關卡 HTML 上，於 390px 實測：題目與參考句 33.5px、挖空中文 27.5px、12 類說明元素皆不可見、無水平溢位，並有截圖目視。
- 已知：`SpeakingChallengeFlow.test.jsx` 在改動前的 main 就有 9 項失敗（以 main 版本的兩個檔案重跑確認），與本次無關，原因未查。
- 未驗：真實登入的關卡、圖片題與字母題版面、評分結果畫面、iPhone Safari。

### 教材選單改為雙欄名稱卡片（2026-10-11，PR 待擁有者說「幫我合併」）

- 擁有者回報 PR #523 的教材抽屜仍是逐層選單，要的是雙欄、只有教材名稱的卡片。分支 `fix/materials-drawer-grid`，基準 main `dcd2546c`（PR #523 已合併並由 Workers Builds 成功發布，正式 `main.8a05bf56.js`）。
- `StudentNavbar` 的學生教材抽屜與桌面下拉改為 `ae-student-material-grid`：列出 `categories` 內所有已授權教材的名稱連結；不再使用 `MaterialsNavigator`（老師／管理員導覽仍使用）。
- 驗證：MainNavbar 35 項通過，ESLint 與 SCSS 編譯通過。未做瀏覽器目視、真實登入與 iPhone 檢查。

### 熟練 30 次、生日停用、好友後端停用：後端已套用（2026-10-11）

- 擁有者於本對話指示「把後端三項套用」。程式內容與 main `520871f0` 的 `supabase/` 完全相同（`git diff origin/main -- supabase/functions` 為空）。
- Migration 已套用到正式庫：`20261011124017_listening_mastery_thirty_listens`、`20261011124042_disable_birthday_rewards`；本機檔名已改成遠端版本號。
- Edge Function 以 Supabase CLI 2.120.0（`--use-api`）部署：`get-playback-progress`、`record-play`、`student-social`，皆維持 `verify_jwt = false`（函式內驗證 Firebase ID Token）。
- 套用後核對：`student_track_mastery` check 為 0～30；`complete_listening_reward_session_v3` 三處門檻為 30、權限仍只有 postgres 與 service_role；`birthday_reward_settings.enabled = false`；三支函式 OPTIONS 200、未帶登入的 POST 401。
- 未驗：沒有用真實學生帳號跑完整聆聽計次、第 30 次熟練獎勵，或實際送出好友請求確認 410。
- 回復：migration 註解內有反向做法；生日可由管理員在獎品管理重新啟用；三支函式可由前一個 commit 重新部署。

### 我的進度成為學生首頁、教材改回選單、設定列表（2026-10-11，本機完成／PR 待擁有者說「幫我合併」）

- 負責：Claude Code。分支 `feature/progress-home`，基準 main `520871f0`（PR #522 已於 2026-10-11 合併並由 Workers Builds 成功發布，正式 `main.730e07fc.js` 含影片對照表）。純前端。
- 路由：刪除 `StudentLearningHome`（含測試與 SCSS）；`/student/dashboard` 保留 `requiresActiveMembership` 後轉址 `/student/settings`，所以 `getRoleHome` 與各頁「回到首頁」連結不需改動。
- 導覽：`StudentNavbar` 的「教材」改回開啟 `MaterialsNavigator`（手機抽屜、桌面下拉），教材頁時標示為目前位置；Logo 連到我的進度。
- `StudentProgressOverview` 新增作業區塊（下一份未完成作業＋其餘數量，僅 `features.assignments`）；空的聽力紀錄改以 `ae:open-student-menu` 開教材選單。
- `StudentSettings`：移除成長卡、捷徑面板、個人資料與紀錄（基本資料、生日、暱稱紀錄）及其生日儲存程式；「教材與方案」以 `SHOW_PLAN_DETAILS = false` 隱藏；通知與帳號改為列表，推播為 `role="switch"` 開關，家長 Email 為可展開列。
- 驗證：MainNavbar、StudentSettings、StudentProgressOverview、ProtectedRoute、RoleHomeRedirect、Playlist、MusicCard 共 93 項通過；變更檔 ESLint、SCSS 編譯通過。編譯後樣式的靜態預覽在 412px 量測：無水平溢位、開關 56×44px、開啟時藍色軌道與滑塊位移正確；進度區塊有截圖目視，設定列表截圖工具逾時，僅以量測確認。
- 未驗：真實登入後整頁、桌面下拉、iPhone Safari。
- 仍待處理：家長每週學習報告 Email 未動工。

### 習作本音檔 YouTube 跳轉（2026-10-11，本機完成／PR 待擁有者說「幫我合併」）

- 負責：Claude Code。分支 `feature/track-video-jump`，基準 main `31edaed7`。純前端。
- `src/constants/workbookVideoChapters.js`：Workbook 1～4 的「頁碼 → 影片秒數」對照表，取自四支公開 YouTube 影片說明的時間表（影片 ID 與 `/links` 的習作本 1～4 相同）。`MusicCard` 依 `music.type`（教材 code）與 `page` 產生 `watch?v=…&t=…s` 連結，另開分頁。
- 對照結果（以正式庫音檔頁碼比對）：Workbook 1 33/48、Workbook 2 65/66、Workbook 3 48/51、Workbook 4 48/50，共 194/215。Workbook 5 的時間表是題號範圍，無法對頁碼。
- 驗證：對照表 2 項、MusicCard 新增 1 項與 Playlist 既有測試共 31 項通過；ESLint、SCSS 編譯通過。未做瀏覽器目視與實際點擊 YouTube 的檢查。

### PR #521 發布結果（2026-10-11）

- 擁有者指示「幫我合併」。PR #521 squash 合併為 main `31edaed7`；Workers Builds 於 2026-10-11 20:01 台灣時間成功。
- 正式站核對：`/`、`/student/dashboard`、`/student/settings`、`/student/friends` 皆 HTTP 200；主程式 `main.07a349d7.js` 含「我的進度／上次聽到這裡／另外還有」，且不再含「今日學習／我的好友／生日月快樂／目前學習區」。未做登入後實測。
- 後端尚未套用：合併前已在正式庫以「執行後還原」方式試跑兩個 migration 並確認結果正確（門檻 30、函式權限不變、生日開關關閉），但正式套用與三個 Edge Function 部署被本工作階段的權限分類器擋下（Production Deploy），未繞過。
- 目前線上不一致：前端顯示「N / 30」，但後端仍在第 10 次發熟練獎勵、生日活動仍啟用、`student-social` 仍接受好友請求。正式庫目前只有 1 個學生帳號。
- 以上後端項目已於同日稍後套用，見上方「後端已套用」一節。

### 教材頁再精簡、熟練 30 次、生日／好友後端停用（2026-10-11，本機完成／尚未合併、尚未套用任何遠端變更）

- 負責：Claude Code。同分支、同 PR #521。擁有者於本對話指示執行這四項；合併仍待「幫我合併」。
- 教材頁：`StudentLearningHome` 移除成長卡、作業提醒與「老師的任務」清單，作業只留主任務卡；不再呼叫 gamification summary。
- 熟練 30 次：`LISTENING_MASTERY_REQUIRED_PLAYS = 30`、`record-play` 與 `get-playback-progress` 的 completed 門檻、migration `20261011090000_listening_mastery_thirty_listens.sql`（放寬 `student_track_mastery` check 至 30，並只替換正式 `complete_listening_reward_session_v3` 的三處門檻，定義不符即中止）。獎勵金額、每日 3 檔上限、作業次數上限 10 未動。
- 生日停用：migration `20261011091000_disable_birthday_rewards.sql` 把既有 `birthday_reward_settings.enabled` 設為 false（同時停止生日禮與 XP×2）。生日欄位、管理員設定卡保留。
- 好友停用：`student-social` 對暱稱以外的 action 一律回 410；前端 service 只留暱稱兩個函式。好友資料表未刪除。
- 遠端唯讀核對（2026-10-11）：正式庫 1 個學生帳號、3 筆 `student_track_progress`、無任何 ≥10 次紀錄，門檻調整不影響既有完成狀態。
- 驗證：相關前端測試通過（教材頁 22 項、聽力相關 48 項、導覽／設定／social service 57 項）。SQL 與 Edge Function 改動沒有在任何資料庫或 Deno 環境執行過。
- 待發布步驟（須在合併到 main 之後、由 main 執行）：套用兩個 migration → 部署 `record-play`、`get-playback-progress`、`student-social` → Cloudflare 正式建置 → 正式站驗收。回復：migration 註解內有反向做法；生日可由管理員重新啟用；三個 Function 可重新部署前一版。
- 未做：家長每週學習報告 Email（需新排程與寄信）；音檔 YouTube 跳轉（/links 目前是一本教材一支影片，沒有每個音檔的時間點資料）。

### 學生三按鈕導覽、我的進度、精簡聽力頁（2026-10-11，尚未部署／同 PR #521）

- 負責：Claude Code。同分支 `claude/homepage-redesign-simplify-1b3133`，接續下方「首頁精簡」。純前端，無後端、資料、權限變更。
- 導覽：`StudentNavbar` 改為「我的進度（/student/settings）／教材（/student/dashboard）／冒險」；桌面移除「我的學習」下拉，其連結由我的進度頁與手機選單承接。下方條目的「首頁」已改名「教材」。
- 我的進度：`StudentSettings` 標題改名並在最上方掛 `StudentProgressOverview`（各教材上次聽到的音檔、口說大挑戰各教材完成關數、作業／週報／排行榜入口）。`studentLearningResume` 另存每本教材一筆的本機書籤（`ae-learning-history-v1:`，12 本、30 天，登出清除），連結仍須通過 catalog 授權比對。
- 聽力頁：`playlist-header__main` 只留教材名稱；移除 `ListeningLearningPanel`、`music-card__eyebrow`、`music-card__book`；新增「上次聽到」定位提示。record-play、覆蓋率、noInteraction 未動。
- 好友：移除 `StudentFriends` 頁、入口、`sendSocialHeartbeat` 心跳；`/student/friends` 轉址到我的進度；social 通知不再有目的地。`student-social` Edge Function 與資料表未動（暱稱仍使用）。
- 生日：只移除教材頁的 `BirthdayRewardNotice`。後端仍會發生日禮與 XP×2；成長詳情提示、設定頁生日欄位、管理員生日設定都還在。
- 驗證：10 個相關測試檔 126 項通過；變更檔 ESLint、三個 SCSS 編譯、`git diff --check` 通過。未跑全套與本機 production build（16.1）。
- 未驗：新版畫面沒有做瀏覽器目視檢查（聽力頁標題區、我的進度卡片、桌面導覽）；真實登入、iPhone Safari。
- 待擁有者決定後另批處理（皆屬第 13 節重大改動或缺資料）：熟練門檻 10→30（DB migration `require_ten_listens_for_track_completion` 與獎勵規則）、家長學習報告 Email（後端排程與寄信）、音檔 YouTube 跳轉（目前沒有每個音檔的影片網址／時間點資料）、生日禮與好友後端停用。

### 學生首頁精簡：今日＋教材合併為「首頁」（2026-10-11，尚未部署／PR 待擁有者說「幫我合併」）

- 負責：Claude Code。分支 `claude/homepage-redesign-simplify-1b3133`（app 建立的 worktree），基準 main `25ecb12e`。純前端，無後端、資料、權限變更。
- 內容：`StudentNavbar` 移除手機「教材」與桌面「我的教材」入口，「今日／今日學習」改名「首頁」，教材頁時首頁維持選取。`StudentLearningHome` 移除問候區（含「更新進度」按鈕）、`learning-home__paths`、書架搜尋、教材數、`learning-home__book-art` 與結尾標語；教材卡改為各寬度皆兩欄、只顯示教材名稱的整張連結。其他頁面的「今日學習」連結文字改為「首頁」。
- 保留：作業提醒、主任務卡、成長卡、老師的任務、生日祝福、分類切換。教材抽屜（`ae:open-student-menu` 的 materials）程式仍在，但目前沒有畫面入口。
- 驗證：首頁 24 項、MainNavbar 35 項測試通過；兩個 JSX ESLint、`git diff --check` 通過；以編譯後 SCSS 的靜態預覽在 412px 確認兩欄、卡片 184×104px、字 20px、無水平溢位。依 16.1 未跑全套與本機 production build。worktree 位於 `.claude` 下，jest 需加 `--testMatch "**/.claude/**/<檔名>"` 才找得到測試。
- 未驗：真實學生登入後的整頁、iPhone Safari、桌面寬螢幕實機。
- 已知取捨：首頁不再有手動「更新進度」按鈕，班級教材讀取失敗時只能重新整理頁面。

### Boss 挑戰管理員預覽頁（2026-10-11，已發布；小螢幕修正發布中）

- 負責：Claude Code。分支 `feature/boss-preview-admin`，基準 main `256a6fa0`。
- 內容：新增 `/admin/boss-preview`（`allowedRoles=["admin"]`，lazy chunk），掛上 `src/components/Pages/TeamBossSpeakingPreview/`。只從 `codex/team-boss-2d-preview` 帶入該頁實際相依的 96 個新檔（戰場元件、角色／裝備／Boss 素材約 44MB）與饅頭黑體字型（OFL-1.1）；既有檔案只改 `src/app/App.jsx` 兩行，未帶入 Boss 分支對口說核心 6 個檔案的修改。
- 性質：純前端單機展示，無後端呼叫、無 migration、無 Edge Function、不寫入正式資料。規則依 Boss 分支 `docs/TEAM_BOSS_SPEC_V2.md`（V2.4）。
- 驗證：規則測試 14 項通過；`CI=true react-scripts build` 編譯成功，預覽為獨立 chunk、main bundle 不含該頁；本機獨立預覽於 380px 寬實測通過。未驗：管理員登入後在網站版面內的顯示（Navbar 與固定血條是否重疊）、桌面寬度、iPhone Safari、實際麥克風錄音到出分的完整流程。
- 發布結果：PR #516 squash 合併為 main `c337c747`，Workers Builds 成功（2026-10-11 15:14 台灣時間）；正式站 main bundle 含 `/admin/boss-preview`、字型與 OFL 可下載，未登入開啟該網址會被導向 `/login`。
- 擁有者實測（iPhone SE 375×667）回報看不到 Boss：固定血條被 `.app-header` 蓋住，戰場被捲出畫面。修正（分支 `fix/boss-preview-pinned-battle`）：血條與戰場合為一個固定區塊並以 `.app-header` 底部為起點，句子卡片緊接其後，同學列與裝備移到卡片之後，小螢幕縮小戰場。本機以 375×667 加模擬 72px header 實測：固定區、問句、答句與三顆按鈕同屏（按鈕底 658px）。未驗：正式站管理員登入後的實際畫面、iPhone 實機、右下「發布作業」浮動按鈕是否遮到跳過按鈕。
- 小螢幕修正已由擁有者合併（PR #517，main `56d8d240`）。
- 示範語音（分支 `feature/boss-preview-demo-audio`，發布中）：「聽示範」改為呼叫既有 `speaking-challenge` 的 `question_set`（mode `easy`）取得該題 `model_audio_url` 播放；已核對該 action 對 admin 為 demoMode、只有 select，不寫入進度、不佔每日次數。這是此頁唯一的後端呼叫（唯讀）；簽名網址短效，每個題庫 4 分鐘後重新取得；失敗時退回瀏覽器語音。`CI=true` 建置通過；實際播放需擁有者以管理員帳號驗證。
- 同一 PR 併入擁有者回報的兩項：（1）被反擊後愛心看起來沒減少——原以文字「♥」加 CSS 顏色區分，該字元在部分環境以彩色 emoji 呈現而忽略顏色，改為 SVG 實心／空心；（2）畫面空洞——移除獨立血條列，愛心與 Boss 血量改為戰場內左上／右上的浮層，隱藏戰場內重複的角色名牌。本機 375×667 加模擬 header 實測：跳過兩次後實心愛心 5→3、Boss 4310/4410、固定區至三顆按鈕同屏（按鈕底 664px）。
- 同一 PR 再併入擁有者看過截圖後同意的全螢幕遊戲風格：開啟頁面時在 `body` 加 `sr-immersive`，以三條頁面外的 CSS 隱藏 `.app-header`、`.ae-student-bottom-nav`、`.assignment-shortcut` 並取消 `.app-shell` 的上方留白，離開頁面時移除；頂列提供「← 離開」（僅在正在錄音或有未送出錄音時確認）與「預覽工具」。深色主題、問句對話框、米黃句子卡、立體按鈕；我方角色放大、Boss 縮小、血量浮層上移。本機 375×667 實測：不捲動即可看到戰場至三顆按鈕（最低 658px），四個分頁文字對比檢查通過。未驗：正式站內隱藏 Header 的實際效果、MusicPlayer 播放中時的畫面、桌面寬度、iPhone 實機。
- PR #518 已依擁有者指示合併（main `a6079045`），Workers Builds 成功。
- 擁有者實測回報「聽示範」仍是瀏覽器語音。查證：Boss 用的題庫 167／169／170（Workbook 4 文字問答）在 `speaking_question_audio` 沒有任何語音，依原設計不產生示範音檔；有語音的是 Workbook 1–3。先前「每題都有示範語音」是未查資料的錯誤判斷。
- 規則調整（分支 `feature/boss-preview-hp-join`，待擁有者說「幫我合併」）：血量倍率 0.7→2；發布時名單為空，同學第一次進場才加上「句數 × 100 × 2」；Boss 倒下後仍可念完剩餘句子累積保底金幣（不造成傷害、不扣愛心）；「聽示範」改為與口說大挑戰相同的「先聽本頁教材」連結（`question_set` 與 `content-access` 的 `book` 讀取）。規則測試 15 項通過；本機實測單人 4200、第二人進場 8300/8400、打倒後可繼續念且金幣照算。未驗：正式站上教材聽力連結是否找得到對應音軌、連到聽力頁後的返回路徑（會回口說大挑戰而不是 Boss）。
- PR #519 已依擁有者指示合併（main `25ecb12e`）。
- 擁有者回報攻擊動畫與特效消失。查證：動畫元件有完整帶入且可播放（本機啟用後事件 1001 進入 attack 節拍）；原因是重排戰場時把 `.tb-native-battle-controls` 與 `.tb-battle-sound` 一併隱藏，而 `NativeBattle` 在 `prefers-reduced-motion: reduce` 的裝置上動畫預設關閉、音效一律預設靜音，按鈕被隱藏後無法開啟。修正（分支 `fix/boss-preview-motion-switches`，待擁有者說「幫我合併」）：兩顆開關以小按鈕顯示在戰場下方中間，仍隱藏「更新戰報」「重播」與音量滑桿。本機 375×667 實測兩顆按鈕可見、其餘按鈕位置不變。擁有者再回報「看得到 Boss 被打的數字與特效，看不到角色動畫」。以替換畫格時鐘的方式在本機量測：既有肢體動畫確實有播放（攻擊時手臂角度 -14°／-17°／31°、身體位移 5px、約 0.9 秒），但在縮小後的戰場上太不明顯；另發現攻擊時戰報字幕會把角色往下推 35px，以及分頁到背景後元件會自行關閉動畫且不再恢復。同一 PR 追加：攻擊者明顯前衝與 Boss 受擊晃動（減少動態效果時停用）、分頁回到前景時重新掛載戰場以恢復動畫、隱藏戰報字幕並把技能／勝利標籤改為戰場內浮層。未驗：擁有者裝置上的實際觀感（本機面板在背景，無法目視動畫）。
- 擁有者表示現有特效、音效、動畫不符期待，同意方向「可愛明快」並同意下載 CC0 音效包。同一 PR 追加：（1）戰場上方的特效層（光球／弧光、命中火花與震動、Boss 身上的傷害數字、技能與合體技的變暗橫幅、Boss 撲擊與角色受擊、愛心碎裂、血條殘影、打倒 Boss 的倒下與金幣），不修改角色外觀，減少動態效果時停用；（2）音效：自 kenney.nl 下載 RPG Audio、Impact Sounds、Music Jingles 三包（CC0，合計約 3 MB，存放於專案外暫存資料夾），挑 10 個轉成 WAV 放在 `public/sounds/boss/`（約 0.3 MB，附 LICENSE.txt），第一次點擊後解鎖、右上角可靜音、背景分頁不出聲；原元件的合成音效開關隱藏。驗證：以暫停動畫逐格截圖檢查光球、火花、橫幅、傷害數字；以攔截播放呼叫確認各事件的音效與時間點（一般命中 cast@0.2＋hit@0.5、合體技 combo@0＋三發重擊、跳過 hurt@0.3＋heart-break@0.42、靜音時無聲）。未驗：實際聽感與音量、動畫節奏、角色前衝與 Boss 撲擊的目視效果、劍士弧光與勝利金幣的畫面、iPhone 實機。
- 擁有者試聽後回報「音效不好聽、鐘聲很怪、角色沒有衝刺」。（1）衝刺：原因是衝刺掛在原元件的 `is-attacking` class 上，而擁有者的裝置為 `prefers-reduced-motion: reduce`，原元件動畫預設關閉，該 class 不會出現；改為由本頁的命中時鐘（`data-impact`）驅動，量測角色位移 62px、Boss 位移 9px、連續攻擊會重新播放。特效改由頁面右上角開關控制並預設開啟，原元件的動畫與音效開關再次隱藏。（2）音效：做了本機試聽頁讓擁有者自己挑，Kenney 三包皆不滿意；改為以 Web Audio 即時合成的 8-bit 風音效（`sound.mjs`，10 種），擁有者試聽後選定。已移除先前加入的 10 個 WAV 與授權說明，本 PR 最終不含任何音檔。以攔截播放呼叫確認：法師命中觸發 6 個振盪器＋1 個雜訊、跳過 4 個、靜音時 0、勝利 20，無音檔請求。
- 流程更正：曾把建置與推送串在同一指令，建置失敗（lint 警告）仍推送了一版；已修正並重新建置通過後再推送，之後一律建置成功才推送。
- 下一步：擁有者說「幫我合併」後合併並驗收。Boss 後端設計另批處理。

### 學生作業與錄音流程改善（2026-10-10，已發布／正式帳號實機待驗）

- 首頁在生日祝福之前顯示簡短的待完成作業提醒，優先進行中，其次未完成逾期；列出名稱、截止日、進度並直接連到對應作業。沒有進行中但仍有逾期時，不再顯示沒有待辦的訊息；已完成作業不納入提醒。
- 聽力作業從共用 `assignments:v1` 讀取伺服器的逐首次數、教師要求與完成狀態；不再拿網址 required 或長期熟練計數推算本次作業。作業與教材頁直接顯示還需幾次，主摘要按指定音檔達標數計算，長期熟練及整本教材累積置於次要位置。記錄更新後重新讀取作業，提供重聽本首、下一首與返回同份作業；失敗保留舊紀錄並提示重試，不冒充更新成功。
- 延用現有計次規則：`assignment_window` 逾期聆聽不增加該作業次數，提示向老師確認；舊 `legacy_lifetime` 作業明確標示累計制，不概括宣稱禁止補做。這批沒有開放新的補交機制，沒有改伺服器計次、80% 真實聆聽、倍速限制、發獎或權限。
- 手動／字母自動收音區分缺裝置、未允許、啟動失敗、背景暫停與中途斷線；中文原因、權限說明、實際重新取得裝置及返回練習。中斷的未完成錄音丟棄，不送評、不記錯；重試保留原題／round／session。已送出的評分不因裝置結束而重送，原完整錄音的送評失敗重試維持。
- 146 項受影響 React 測試、相關 JSX／utils lint、Sass 隔離預覽及 diff 檢查通過。實際元件與共用快取在 Edge 1440／412／320px 完成 18 組流程，再對最終聽力調整補驗 3 組；無 pageerror、水平溢位或外部請求。計次使用模擬服務回覆，收音／回聽使用合成裝置，不能替代正式學生資料、真實音檔及實體麥克風／iPhone Safari。證據 `output/student-flow-clarity-preview/`，驗收清單 `docs/STUDENT_FLOW_CLARITY_ACCEPTANCE.md`，手冊 v3.88。
- Medium Risk 前端顯示及恢復，無後端／migration／正式資料修改。依 AGENTS.md 16.1 不重跑無關全套或本機 production build，由 main 的 Cloudflare 唯一正式建置；可 revert 本批前端回復，無資料回復需求。

PR #514 已合併 main `bc050246a18bf17cfdf0b835c4274d77efabf796`；Cloudflare build `42bcd57f-1df2-4930-8835-1d289524d76f` 於 2026-10-10 21:28:41 台灣時間成功。正式 13 個頁面入口與 27 個 JS／CSS 均 HTTP 200，18 個新功能／保留標記及 manifest 更新通過；主程式 `/static/js/main.a30ab0cd.js`、主樣式 `/static/css/main.1ba25ffd.css`。正式 Edge 於 1440／412／320px 共 9 組公開首頁／登入／未登入今日學習檢查通過，無水平溢位或 pageerror，未登入今日學習導向登入；未送出任何資料。證據 `output/student-flow-production-release/`。三項流程改善已在隔離實際元件驗證；正式學生完整聆聽計次、實體麥克風錄音／評分與 iPhone Safari 待驗，公開頁／資產驗收不能替代登入後實測。

### 生日月祝福關閉偏好（2026-10-10，已發布／正式生日帳號待驗）

- 今日學習的生日祝福右上角提供 44px 關閉按鈕，點擊後才展開「暫時關閉／不再顯示」。Escape 收起選項並回到關閉按鈕，完成關閉後焦點回首頁標題。
- 暫時關閉只保留於目前首頁元件；進度重新讀取不會重新展開，下次進入今日學習或重新整理即恢復。帳號變更重新載入該帳號偏好。
- 不再顯示使用此瀏覽器 localStorage 的 UID 專屬 `ae-birthday-notice-hidden-v1:<encoded UID>`，僅存 `1`，跨切頁與刷新保留；清除此網站資料或換瀏覽器會重設。不跨裝置同步，不存生日、姓名、Token 或獎勵內容。
- 無法儲存時保留祝福、提示改用暫時關閉；無法讀取偏好仍可顯示及暫時關閉。後端生日資格、Asia/Taipei 當日摘要、XP 加倍、AE Points 發獎及端點均不變。
- 34 項生日元件／今日學習測試、2 個相關 JSX lint 與 diff 檢查通過；隔離 Edge 10 組操作於 1440／412／320px 驗證暫時／永久關閉、刷新、切頁、UID 隔離、儲存失敗及鍵盤焦點，無水平溢位、pageerror 或外部請求。證據 `output/birthday-notice-preview/`。依 AGENTS.md 16.1 僅執行受影響測試及局部 Sass／隔離預覽，不重跑全套或本機正式 build；正式 build 由 main 的唯一 Cloudflare 建置執行。正式生日學生帳號與 iPhone Safari 待驗。

PR #512 已合併 main `101bc93a4ee89374a16d2ba8d9d2f7ccc3198a4e`；Cloudflare build `fcb6ad6c-1cd4-4bd9-970a-0db8e49c4e6b` 於 2026-10-10 18:56:29 台灣時間成功。正式 13 個頁面入口與 27 個 JS／CSS 均 HTTP 200，11 個新功能／保留標記及 manifest 更新通過；主程式 `/static/js/main.923b12a8.js`、主樣式 `/static/css/main.9111bd2e.css`。正式 Edge 於 1440／412／320px 共 9 組公開首頁／登入／未登入今日學習檢查通過，無水平溢位或 pageerror，未登入今日學習導向登入；未送出任何資料。證據 `output/birthday-notice-production-release/`。祝福兩種關閉已在隔離實際元件驗證；正式生日學生帳號與 iPhone Safari 待驗，公開頁／資產驗收不能替代登入後實測。

### 切頁與流程恢復（2026-10-10，已發布／真實帳號與 iPhone 待驗）

- 使用者已授權五項製作，分支 `codex/staff-workflow-resilience-20261010`、基準 main `42ae97f`。目標及證據：`docs/WORKFLOW_RESILIENCE_GOAL.md`。
- 教師作業／帳號清單採登入範圍短期記憶體快取與合併請求，成功修改後失效，晚到回應不覆寫；斷線保留清單並重試，401／403／404 清除。學生持久快取原規則保留，登出一併清除後台快取；不把後台學生資料或搜尋寫入 localStorage。
- 帳號每頁 25 筆，返回保留篩選、搜尋、頁碼與位置；帳號、會員及測驗只有修改後才提示離開／關閉／登出。共用返回入口在 POP 發布前確認，取消不卸載草稿；會員儲存一區不覆寫其他尚未儲存區。
- 單一口說題組可重試；網路、登入、資格、鎖定與不存在／未發布教材分流。既有 API、權限、價格、計分與資料模型不變，無套件／migration／正式資料操作。
- 166 項相關 React 測試及局部 lint 通過；隔離 Edge 44 項檢查、18 組 1440／412／320px 無溢位／pageerror／外部請求；650ms 模擬 API 情境首次帳號 1286ms、回訪 69ms，保留第二頁與 600px 位置。合成麥克風拒絕、重試、錄音／回聽／重新錄音通過，不能替代正式帳號或 iPhone Safari。最終正式格式前端建置、靜態 SEO 與 Cloudflare 本機資產產生通過，使用者已授權本批正式部署並已發布。

- PR #510 已合併 main `a85939e6c04f59398fb542c0d095238ff04635ee`，Cloudflare build `f96825ad-24e8-4dca-ba2e-a5ab5d3506d2` 於 2026-10-10 17:08:53 台灣時間成功。正式 13 個頁面入口及 27 個 JS／CSS 均 HTTP 200，13 個新版／保留標記及 manifest 更新通過；主程式 `/static/js/main.083dbe1b.js`、主樣式 `/static/css/main.cf6afa96.css`。正式 Edge 瀏覽於 1440／412／320px 共 24 組通過，無水平溢位或 pageerror；未登入教師／管理／口說頁導向登入，公開首頁與復原分流通過，未送出資料。證據 `output/workflow-production-release/`。真實教師／管理員／學生登入、修改儲存、切頁快取與 iPhone Safari 錄音仍待驗，公開／未登入與資產驗收不能替代上述情境。

### 全站 UIUX 目標（2026-10-10，四批已發布／登入實機待驗）

- 使用者已授權四批修正，分支 `codex/uiux-flow-20261009`，基準 main `339f94b`。目標與驗收表：`docs/UIUX_IMPROVEMENT_GOAL.md`。
- 登入／復原與首次設定分步、資格一致的複習推薦及 404 手動返回；作業明細收合、口說階段、獎品目標 UID 偏好、XP／P 與家長說明；公開首頁四區、安靜背景與操作層級；教師三步作業、進階篩選、會員工作區、內容建立方法及題目表單已完成。
- 171 項受影響流程測試、4 項 SEO、局部 lint、最終 production frontend build／靜態 SEO／Cloudflare 本機資產產生通過。三種寬度隔離畫面、代表頁文字與行高加倍、工作區／表單／焦點互動均通過。
- 本機互動審查：`output/uiux-flow-preview/review.html`。使用者已明確授權本批正式部署，已由 PR #508 合併並發布；無 migration、後端、權限、價格、計分或套件改動。正式帳號、麥克風、寄信、付款與 iPhone 未驗證；原審核分數未逕改 9 分。

- PR #508 已合併 main `ff3e5063cced4baf862a1047daac018641545edb`；Cloudflare build `0333b587-4c1a-49a5-9864-1d5f25ed32c6` 於 2026-10-10 10:49:54 台灣時間成功。正式 13 個頁面入口及 27 個 JS／CSS 均 HTTP 200，新版 12 個資產標記與 manifest 更新通過；主程式 `/static/js/main.80b8b946.js`、主樣式 `/static/css/main.65624127.css`。公開首頁／登入／忘記密碼於 1440／412／320px 共 9 組實際瀏覽，無水平溢位或 pageerror；首頁四區、學生／Email 復原分流通過，未送出資料。證據 `output/uiux-production-release/`。正式帳號、麥克風、寄信、付款、管理資料操作與 iPhone Safari 仍待實測；公開／資產驗收不能替代上述驗收。

最後更新：2026-10-10

### 按鈕陰影與導覽體驗複查（2026-10-09，已部署／實機待驗）

- 接續本機視覺提交 `8515929`。使用實際導覽元件操作學生、老師與管理員入口，將「我的角色」總選單改名「我的學習」，目的地改為「我的設定」，作業／週報放在選單前面；「管理」改為「班級與學生」，手機管理區提前。導覽、次要與頭貼操作減少陰影；共用下拉項目至少 44px。沒有後端／資格／路由改動。
- 35 項既有導覽測試、局部 ESLint／五份 SCSS 編譯、調整前後各 42 組實際導覽檢查及 12 組一鍵入口通過；原 54 組代表版面與短螢幕檢查重新通過。互動預覽於 `output/student-navigation-preview/review.html`；詳情見 `docs/NAVIGATION_EXPERIENCE_REVIEW.md`。目的地採離線路徑標記，正式頁面、登入及 iPhone 待驗。手冊 v3.84 已發布。

### 全站視覺減量（2026-10-09，已部署／實機待驗）

- 基準 main `b466e6c`，分支 `codex/student-visual-calm`。盤點路由與頁面來源，調整學生首頁／設定／作業／聽力／口說／週報／複習等及公開／共用管理樣式。移除首頁三個重複入口，設定先顯示頭貼與暱稱，成長改為可展開區；減少多層框、陰影、裝飾圓圈與過大頁首，保留場景、金幣及遊戲主要操作。無後端、資料、權限與依賴變更；原工作目錄的其他草稿保持。
- 兩套既有測試共 41 項、局部 JSX ESLint、18 個 SCSS 編譯通過。九組離線元件／子元件示範 × 六種寬度，共 54 組通過；設定鍵盤展開與三組短螢幕口說捲動通過。首頁示範手機教材架提前 225px；不是正式網路速度量測。沒有本機 production build 或全套測試；正式 Cloudflare production build 已成功，正式登入、iPhone、播放／錄音與保存待驗。
- 審核細節見 `docs/STUDENT_VISUAL_COMFORT_REVIEW.md`；可切換頁面／尺寸／前後版本的本機預覽在 `output/student-visual-calm-preview/index.html`。手冊 v3.84 已發布。

- PR #506 已合併 main `1698483c0380f96d9f9a3ee310cf41cc74af3a86`；Cloudflare build `38ec8425-d79c-4da5-b3f7-f9682b30916e` 於 2026-10-09 18:57:28 台灣時間成功。正式首頁、學生首頁／設定與班級教材路由及全部 27 個 JS／CSS 均 HTTP 200，10 個新導覽／設定／樣式及原成本標記通過；manifest 與部署前不同，新主程式 `main.c33b5f9d.js`、主樣式 `main.70423234.css`。證據 `output/student-visual-calm-release/production-before.json` 與 `production-after.json`。正式登入、各目的頁資料操作及 iPhone Safari 仍待實測；HTTP／資產驗收不代表上述流程已通過。

### Cloudflare 帳務與 GitHub 費用（2026-10-09，R2 已接通／Workers 無帳務列）

- 基準 main `65c3b587`，沿用隔離副本 output/cost-scale-20261009，分支 codex/cost-billing-gaps。新增 Cloudflare 專用 Billing Read Token 的唯讀 v1 採集，保留原 Analytics Token；R2／Workers 共用同批帳戶請求，依 UTC 月份 charge periods 分項加總，固定費另計，顯示實際資料期間與帳戶範圍。每日資料不是即時最終帳單；空資料、錯帳戶、重複／跨月費用及不完整資料不冒充零元。
- 使用者已手動保存 `COST_CLOUDFLARE_BILLING_READ_TOKEN`，僅核對 Secret 名稱。GitHub 四項 Secret 及固定月費0已透過使用者設定與管理員頁面保存；17:53:51 台灣時間指定 Repository API 本月淨費用0、source=billing、無錯誤，GitHub Free／Copilot Free 帳務頁核對。此前14項服務有6項帳務、8項缺口；Cloudflare 接通結果待驗。
- 21項相關 Node 採集／人數／失敗保留快照測試、6項卡片測試、卡片 ESLint 及 diff check 通過；涵蓋舊權杖相容、帳期、分項、共享請求、折抵、空資料、403、錯帳戶與分頁。正式既有 collector 與本批基準來源一致。無 migration、付款或權限流程改動。回復只需 revert 此批來源與重新部署 cost-alert-manager，保留既有快照／確認紀錄。手冊 v3.83 同步；兩批發布檢查與下列正式驗收完成。
- PR #503 合併 main `1a65ec7f`；cost-alert-manager v35 ACTIVE，六檔來源一致，OPTIONS200／未登入401。18:12:44 台灣時間正式採集：R2 source=billing、US$0、固定費0、incomplete=false、無錯誤；實際費用期間10/1 08:00至10/8 08:00，帳戶儲存0.609400333 GB-month、Class A 1／Class B196。Workers 回傳 billing_usage_empty，仍為缺口。正式管理員頁已顯示7項帳務、7項缺口；R2 人工帳期快照與API的UTC月份不同，不能直接比較數值。
- 正式驗收發現 Workers 無帳務列會阻止原 analytics 更新：PR #504 合併 main `81f761da`，僅補成本採集失敗路徑，仍更新新請求／操作量，保留前次帳務金額、計費用量與帳務成功時間；缺口持續顯示。21項相關後端測試再次通過；cost-alert-manager v36 ACTIVE、六檔與 main 一致、OPTIONS200／未登入401。18:17:52台灣時間實測，Worker請求26550→26557，錯誤仍為 billing_usage_empty；R2 US$0與帳務正常保留，bucket HeadBucket128→130。
- PR #503 的唯一 Cloudflare build `56e3dec5-5f9c-479e-82ed-2cac9ed733e8` 18:15:20成功；修復 PR #504 build `fead2caf-810e-4cd8-96db-58277f717c38` 18:20:26成功。正式首頁、成本路由、main JS均200且新缺口提示標記存在（output/cloudflare-billing-http.json）；正式管理員頁確認7項帳務、R2資料範圍及0.6094GB-month、Workers明確無帳務列提示，R2人工核對紀錄已補上帳期差異。iPhone Safari 未另驗；本批沒有版面改造。
- 原9項缺口已補 GitHub／R2，尚有 Workers、Resend、Supabase、Stripe、Netlify、網域、其他7項。18:15 OpenAI另遇provider_http_429，保留09:15UTC的成功金額並依15分鐘失敗重試間隔處理，所以頁面當時顯示8項需核對。未強制重試或把限流改成零元。網域註冊商／續約金額、其他網站付費項目已詢問使用者，待回覆；LINE与其餘帳務不可宣稱完成。純發布紀錄不再觸發前端建置。

### 成本帳務與估算總覽（2026-10-09，已部署／正式管理員驗收通過）

- 基準main `5131e7ac`，既有獨立副本output/cost-scale-20261009，分支codex/cost-overview-clarity；未改主工作目錄草稿。管理員成本頁新增14項並列目前費用／月底預估／資料範圍與更新時間，四格區分人工確認免費、已取得帳務部分合計、目前學生規模預估、資料缺口。固定費為0不再冒充完整帳單0，折抵保留；已花費只加reported_cost_usd，原後端提醒金額、五分鐘排程及確認流程維持。
- 人工核對紀錄採既有前端估算相同的UID／月份localStorage範圍，註明來源、帳期、適用日期與核對時間；最多七天有效，免費條件仍須固定費0且沒有正數帳務。免費紀錄不消除帳務缺口，未新增DB／Function／Secret／權限變更。PROJECT_LOGIC與手冊v3.82同步；可revert此批前端回復，移除本地ae-cost-review-v1紀錄不影響帳單或通知。
- 4套23項局部測試通過（首輪一項舊文案斷言更新後補驗）；JSX／helper ESLint通過。真實元件與SCSS在1440／412／320px的收合與展開均14列完整、無水平溢位、控制項至少44px、無pageerror。已檢視桌面／手機截圖並修正摘要說明對比；證據output/cost-overview-validation。正式管理員與Cloudflare build已依下列紀錄驗收；不重跑無關全套或本機production build。

- PR #500合併main `9bb6fb00a2c8a0d93512dfd3b7f5db60314681a0`，Cloudflare build `31f0fc5c-0e6d-42cf-9aa2-b9c58f78f0f5`於16:37:46台灣時間success；16:38正式首頁、成本路由、manifest、main JS／CSS均200且新標記存在。正式管理員登入看見14列、1位啟用學生、5項取得帳務US$0.0356、9項缺口及不完整預估US$0.6717。驗收發現UTC直接截日期易誤讀為帳期，改用既有台灣時間格式與「資料範圍」標籤，補1項回歸測試後6項總覽測試通過；此小修需獨立Cloudflare建置。

- 日期修正PR #501合併main `7775d410c06f92bdb1cd68a403a805c691b4cf02`；Cloudflare build `77f43697-5bd9-4f38-98f7-b8a21157e954`於16:43:45台灣時間success。16:45首頁／成本路由／manifest／新main JS與CSS均200，正式管理員再登入核對10/1台灣午夜顯示正確。共24項相關測試；首批與補修各一次production build，未重複本機build。
- 正式管理員完成四筆本地核對保存及重新整理持續存在：Supabase／Resend／Workers為3項免費方案，R2按量方案保留使用量與帳期快照、不標永久免費；仍9項帳務缺口、14項預估不完整，未覆蓋完整帳單。正式1280px無溢位、14列完整、估算區展開收合及提醒金額US$0.0356維持；412／320px依隔離真實元件驗收，iPhone Safari實機未驗。證據output/cost-overview-validation/production.json及D:/CodexData/home/visualizations/2026/10/07/01a116e6-f60f-7523-9b8d-df80c4aa830f/cost-overview-live-20261009.png；四筆紀錄只在此管理員內建瀏覽器，跨裝置不會同步。Email／LINE送達與確認的完整實測不屬本批，不以畫面代替。純文件結案不觸發第三次應用建置。

### 學生成長與冒險遊戲圖示（2026-10-09，已部署／實機待驗）

- 基準 main `5131e7ac`，分支 `codex/student-game-icons`。依使用者要求，新增共用 AEPointCoin 向量金幣、星盾等級徽章與 Arcade 搖桿；金幣用於頂部與點數詳情，搖桿用於電腦及手機／平板冒險入口。範圍僅兩個現有元件、新裝飾元件、局部 SCSS 與文件，沒有新套件、後端／資料／權限改動。手冊 v3.81 同步。
- Low Risk：僅 JSX 裝飾與 SCSS。局部 ESLint、diff check、真實元件隔離預覽 12 種寬度、詳情／Escape／背景鎖定、大數字、缺值與短橫向均通過，無 pageerror；file 預覽尺寸切換、詳情與頭貼通過。375px 保留金幣及徽章，359px 以下保留數字而省略頂部裝飾，詳情仍顯示金幣。不執行 npm test 或本機 production build，發布由 Cloudflare main 唯一建置。正式登入與 iPhone Safari 實機待驗；可 revert 本批前端回復，沒有資料回復需求。
- PR #498 合併 main `dfe8b11409fcf8fcffa36186ff77c6bbacffc7a1`，Cloudflare production build `a85ed6a9-d319-4539-bfda-cca8c16bfee1` 於 2026-10-09 16:23:01 台灣時間 success，Worker version `6bf2bbf3-c4b4-496b-b6f4-72d66b5e6d08`。16:24:36 正式首頁、學生首頁／設定、manifest 及全部 27 個 JS／CSS HTTP 200，金幣、星盾與搖桿的 6 個精確 SVG／樣式標記通過，Logo 與核准原檔相符。證據 output/student-game-icons-release/production-http.json；可操作預覽及實際元件圖示對照位於 output/student-game-icons-preview。手冊 v3.81 已部署；正式學生登入與 iPhone Safari 仍待實機驗收。純文件發布紀錄不觸發第二次前端建置。

### 學生成長資訊列與詳情視覺優化（2026-10-09，已部署／實機待驗）

- 使用者要求改善頂部成長列與點開詳情的設計。基準main `d4fc9623`，分支`codex/student-growth-header-polish`，沿用目前工作目錄。範圍僅StudentGrowthHeader／SCSS、StudentNavbar傳入原有頭貼及兩套局部測試與文件。頂部統一淡灰藍圓角、細分隔、小字級；成長詳情使用本人原有頭貼／等級／本級進度，點數詳情用淡黃餘額、兌換說明與主按鈕；手機底部面板、電腦／平板置中卡片，右上44px關閉按鈕。
- 原summary快取、發獎更新、生日日期核對、missing／error／retry、UID隔離、pointsAccess與路由操作維持；未改後端、資料或權限。大數字仍頂部簡寫、詳情完整，四位數加入千分位。手冊v3.80同步。可revert本批前端回復，不影響學習／點數資料。
- 兩套39項相關測試與JSX ESLint通過；真實元件12種寬度、詳情／側欄、Escape／背景鎖定、大數字及568×320橫向通過，無pageerror。首次截圖發現詳情關閉按鈕未靠右與示範頭貼缺WebP縮圖；已修正關閉按鈕樣式及補齊隔離素材，12種寬度與成長／點數截圖補驗通過，頭貼載入、詳情44px關閉按鈕靠右與畫面範圍核對通過。正式登入／iPhone Safari實機待驗；本機不跑無關全套或production build，發布由Cloudflare main唯一建置。
- PR #496合併main `a7712d92cbb9ba51bbd33b59fa91ae33a9bcd63b`；唯一Cloudflare production build `ea1fe23d-4e19-47f5-97c9-f621b96e0ba3`於2026-10-09 16:02:23台灣時間success，Worker version `3e1b1d48-0e1b-4782-babb-ebe9abdaa3f2`。16:02:47正式首頁、學生首頁／設定、manifest及全部27個JS／CSS HTTP200，五個新詳情樣式與兩個文案標記存在，Logo校驗仍與核准原檔一致。證據output/student-growth-polish-release/production-http.json。獨立file預覽頭貼因根路徑限制改為嵌入既有示範縮圖後可開啟、手機尺寸切換及詳情／頭貼核對通過；只調整忽略的預覽，不改正式頭貼邏輯。可操作預覽output/student-growth-polish-preview/index.html。手冊v3.80已部署；正式學生登入、iPhone Safari、安全區及實際學習／兌換仍待實機驗收。純文件紀錄不重複建置。

### 學生頂部成長資訊列發布（2026-10-09，已部署／實機待驗）

- 使用者核准修訂預覽並要求正式發布。基準main `204c0353`，既有規劃分支轉為`codex/student-growth-header`，未新增worktree。範圍為MainNavbar／StudentNavbar、新StudentGrowthHeader／SCSS與局部測試；學生使用彩色AE、14～15px數字、綠色XP、淡黃點數、單列頂部。1279px以下延伸既有緊湊導覽與播放器避讓，保留通知與選單；固定shell預留safe area及邊線高度。
- 直接沿用原summary快取／UID與權限scope、獎勵更新事件，缺值不冒充0／Lv.1；錯誤保留成功資料並可重試。詳情提供完整XP／點數，原兌換資格才有商城入口；日期過期／失敗不延用生日倍率。沒有migration、Function、權限、獎勵計算或正式學生資料變更。手冊v3.79與PROJECT_LOGIC同步；回復可revert前端批次，不影響既有點數／XP。
- 4套49項Header／MainNavbar／共用query／獎勵失效更新測試通過，相關JSX ESLint、SCSS編譯及diff check通過。真實StudentNavbar／GrowthHeader與隔離示範資料在320～1600px共12種寬度無水平溢位、單列固定頂部、內容偏移正確、彩色AE載入、4px XP條、至少44px主要點按區；大數字／缺值、詳情與側欄Escape／背景鎖定通過、無pageerror，四張電腦／平板／手機截圖已檢視。Header實際含邊線69px（1600px為75px）；播放器位置示意與底部導航不重疊，未播放音檔。證據output/student-growth-live-preview。正式學生登入、iPhone Safari／safe area實機仍待驗。前端build由合併後唯一Cloudflare production執行，不重複本機production build或全套測試；原React Router future／act提示非測試失敗。
- PR #494合併main `104d58b97ca6015bd054033fd6ea1e91f991ab01`。唯一Cloudflare production build `2081f469-ef6d-46c5-aa44-d7ba65927176`於2026-10-09 15:27:24台灣時間success，Worker version `6d264aa3-2526-4c51-abb8-a97f6c71c8d9`；15:28:44正式首頁、/student/dashboard、/student/settings、manifest及全部27個JS／CSS HTTP200，七個Header／詳情／文案／Logo標記存在，正式ae-icon.jpeg SHA256與核准原檔相同。證據output/student-growth-header-release/production-http.json。初次驗收腳本新增路由後manifest索引未同步，修正腳本後正常；建置尚未完成時舊資產不含Header，建置完成後重新驗收全部通過。沒有因此修改應用或重複build；純文件發布紀錄不觸發第二次Cloudflare build。正式學生登入、iPhone Safari／safe area、真實音檔與兌換操作仍未驗收，HTTP／隔離元件不代替這些實測。

### 學生頂部等級與點數（2026-10-09，設計提案歷程；已核准，發布結果見上節）

- 基準 main `204c0353`；規劃分支 `codex/student-growth-header-plan`。依使用者修訂並確認彩色AE `public/ae-icon.jpeg`，品牌只留小圖示；電腦、手機和平板的Lv、XP條／升級距離、AE Points及有效生日月倍率全部同列放入最頂端Header。緊湊模式暫定1279px上限（現況1100px），待確認；底部學習導覽保留。
- 只新增設計文件 `docs/STUDENT_GROWTH_HEADER_PLAN.md` 與獨立示意 `output/student-growth-header/index.html`，未修改src、後端、會員或網站。四張1440／1024／768／412圖已查看；11種320～1440寬度無頁面水平溢位，固定頂部、同列Header、彩色AE原圖載入、至少44px主要點按區、詳情／Escape／捲動鎖定／尺寸切換與無pageerror通過。示範資料不代表正式帳號；正式網站、錄音／播放器／Sidebar整合、兌換更新、大數字、iPhone Safari及safe area待實作與驗收。規劃不涉及應用執行，未跑無關全套測試或build，未部署。手機示意Header68px，相較上一版雙列省約53px；尚未改網站。下一步是確認修訂版位方向。
- 配色修訂：核對公開首頁、管理員後台、學生導覽／首頁及既有成長卡後，Header採白／淺灰藍與深藍文字，XP沿用`#247a56`綠色，點數沿用`#fff6d7`淡黃底／細邊線；保留彩色AE小圖，移除原提案的大面積深藍成長底框。數字縮至14～15px、XP條4px；新版11種寬度、詳情互動及四張截圖核對通過。僅更新預覽與規劃，未更動網站；未跑不相關的應用測試或build。

### 目前人數逐項月費估算（2026-10-09，已部署／登入實機待驗）

- 基準 main `f6ec8716`，分支 `codex/cost-current-student-scale`，独立副本 `output/cost-scale-20261009`；主工作目錄草稿保留。管理員成本 API 新增啟用學生精確 HEAD count；新增逐項固定／共用費、人均用量費與 USD／TWD 合計，可按當前人數自動更新。預估與實際帳務／五分鐘提醒分開，不改資料表、RLS、Secret 或收件流程。
- A–Z 預算情境與網站共用生成外推明示假設；未知服務保留缺口，可逐項補入預算，僅存此管理員／瀏覽器／月份。固定費與完整總額不重複計算，停用服務不入總計；查詢歷史月仍以當前人數。PROJECT_LOGIC 與手冊 v3.77 同步。57 項局部 React／人數／供應商／隔離 PostgreSQL 回歸通過，ESLint、後端語法與 diff check 通過；真實元件／SCSS 1440、412、320px 無水平溢位，14 項完整顯示、輸入高度至少 44px。正式 SQL 唯讀核對啟用學生為 1 人。不新增 migration；前端 production build 由 Cloudflare 執行，未重跑無關全套。正式登入／iPhone Safari 尚未驗收。PR #490 合併 main `8fe36747184826222b5a4a93fb3d0c70bbb1fff9`；cost-alert-manager v27 ACTIVE、六檔來源校驗與 main 一致，OPTIONS 200、未登入 dashboard 401。唯一 Cloudflare production build `80815baf-71c1-4c1e-b387-f6868940ba89` 於 2026-10-09 11:27:32 台灣時間 success，首頁／/admin/api-usage／main JS／CSS HTTP 200，正式資產含估算區、保存設定與樣式標記。證據 `output/scale-validation/`；HTTP 不代替正式管理員登入與 iPhone 操作。純狀態文件不觸發第二次 build；可 revert 本批前後端，不影響已發生費用或通知紀錄。

### 管理員更正生日（2026-10-09，已部署／實機待驗）

- 基準 main `5a5c5c80`；分支 `codex/admin-birthday-correction`，沿用既有 worktree。新增會員後台學生列「更正生日」與最近20筆紀錄；管理員填理由並核對前後日期，遇409需重讀。學生、老師拒絕，首次設定仍可用，更正不重發年度生日禮。
- 新 additive migration `20261009050131_admin_birth_date_correction.sql`：RLS稽核表、服務角色專用原子更正RPC、現行生日不可改觸發器的單次交易／相符紀錄例外。後端以Firebase查出的角色與ID操作，不信任body admin_id；日期／理由驗證、原生日防覆寫、錯誤不假裝保存。
- 隔離 PostgreSQL 10項（含真實生日禮／共用XP）、真實會員 handler 的Firebase／DB替身8項、前端3套20項通過，合計38項。SQL fixture清空學生造成FK連帶清掉活動設定、既有received狀態判斷及鍵盤邊界起點已修正，只重驗失敗案例，沒有因此放寬應用規則。三個應用檔ESLint、會員Function語法、SCSS與diff check通過；未跑無關全套。
- 真實JSX／SCSS搭配隔離示範資料完成1440px／412px預覽，無水平溢位、背景鎖定、44px儲存按鈕、前後日期保存與新增紀錄、無pageerror；證據output/admin-birth-date-preview。這不是完整網站、Firebase正式登入、正式DOB寫入、跨連線併發或iPhone Safari驗收。
- Production build、SEO與Cloudflare資產準備成功。建置前檢查修改範圍，此批為個資／權限核心流程，執行一次build；通過後沒有相關應用修改，不重跑。Sass import／Node deprecation與原Router future警告非編譯錯誤。
- 相關檔案：AccountManagement、AdminBirthDateDialog、ManagementDashboard.scss、membershipService、membership-manager、新migration及三層測試。未修改會員生日或獎勵資料、未更改測試帳號生日；已部署，實機待驗。發布／回復清單：`docs/ADMIN_BIRTH_DATE_RELEASE.md`。使用者已明確同意本批正式操作。
- PR #492 合併 main `f3ebbd12299a50986a28581d8b5c7ad5535ae6b2`。使用 apply_migration 套用一份已測試 SQL，再以完整 statements 相符條件登記原審核版本 `20261009050131`；未重跑其他 migration。membership-manager v63 ACTIVE，三個來源檔與 main 完全一致，維持既有 Firebase／verify_jwt=false。正式 RLS、anon/authenticated 無 DML／RPC、service_role 僅 SELECT/INSERT、兩個索引、invoker RPC、原 immutable trigger 啟用與無效管理員拒絕均核對通過，稽核紀錄為零。OPTIONS 200、未登入與偽造 Token 的生日 action 401。
- Cloudflare唯一production build `adfb0ed3-687b-4906-9f73-a4441537b226` 正式新資產已發布，GitHub completion 回報待確認；2026-10-09 14:06:54 台灣時間，公開首頁、/admin/accounts 與全部27個JS/CSS均HTTP200，七個生日更正 API／中文文案／樣式標記存在。中文採編譯 Unicode 跳脫格式，驗收腳本改以原文或精確跳脫文字判讀後通過。正式帳號更正、跨連線併發、完整Navbar/Sidebar與iPhone尚未驗收；未更改測試帳號。瀏覽器控制兩次連線失敗，改用GitHub提供的Cloudflare check與公開HTTP／資產驗收。非個資證據：`output/admin-birth-date-release/`。

### 生日月 XP ×2 與可調整生日禮（2026-10-09，已部署／實機待驗）

- 基準 main `d471e86a`；功能分支 `codex/birthday-month-rewards`，使用目前既有 worktree，沒有另建 worktree。新增四份 additive migration、gamification 生日摘要／管理員設定 action、獎品管理設定卡與學生首頁提示，預設生日禮 100 AE Points，管理員可調整 0～10,000 點；沿用有效在校生點數資格，每人每年一次，已領金額不補發或追回，生日鎖定／原有效學習、升等與領獎次數維持。
- 隔離 PostgreSQL 生日／共用 XP／舊聽力／遊戲／口說 22 項通過，真實 V2／V3 聽力 session、十次自主熟練及作業 4 項通過；真實 handler 加 Firebase／DB 替身 6 項通過；前端設定、提示、首頁及服務 36 項通過，合計 68 項。替身錯誤與重送 Session 測試預期已修正，沒有因此放寬應用規則。相關 ESLint、Function 語法與 diff check 通過。未跑無關全套測試。
- Production build 在同一工作區實際 D 路徑成功（C junction 曾被工具錯誤解析為 C:/D:/，無程式原因）；SEO 與 Cloudflare 資產準備成功。後續僅補 input border-box，最終 SCSS 已由 Sass 編譯與瀏覽器驗證，不重跑無關 JS 測試或重複完整 build；正式 Cloudflare 仍須對最終 commit 完整建置。
- 新元件用真實 JSX／SCSS 與隔離示範替身完成 1440px／412px headless 驗收、100→150 點儲存、44px 操作及無水平溢位／無 pageerror；截圖及紀錄位於忽略的 `output/birthday-preview/`。這不是完整網站、真實帳號、Firebase、麥克風或 iPhone Safari 驗收。Browser 受控連線不可用，改用獨立暫存 headless profile，未讀取使用者瀏覽器 session。
- 初次一次準備多支核心 SQL 被自動審核拒絕；已依理由拆成生日禮、共用 XP 及分項相容修正，每一項先隔離驗證再整合，後續本機操作均通過審核，沒有正式資料異動。
- 使用者已明確同意本批正式操作。PR #488 已合併 main `d37c85cb20f441c7ab67adc1c0a4d5782d8eff40`；六支正式原函式與已測試來源一致，生日 immutable trigger 保留。四份 migration 以單一交易套用並登記原版本，設定 enabled=true／100點／version=1；新表 RLS、瀏覽器無權限及 RPC 僅 service_role 通過。首次防覆寫檢查參數格式錯誤使交易回滾，修正檢查後成功，未部分套用或修改學生生日／回填獎勵。
- gamification v36 ACTIVE，兩個遠端來源檔與 main 一致，維持既有 Firebase 驗證／verify_jwt=false；OPTIONS 200、未登入與偽造管理員請求 401。唯一 Cloudflare production build `67bf7cdd-f43f-4456-b412-e62a94f53157` 於 2026-10-09 07:52:58 台灣時間 success；07:54:33 首頁、/admin/rewards、/student/dashboard 與全部27個 JS／CSS HTTP 200，七個生日文案／API／樣式標記存在。證據 `output/birthday-release/`；HTTP 不代替正式登入、真實發獎、跨連線併發或裝置操作。手冊 v3.76 與發布／回復清單同步更新，下一步是正式測試帳號及 iPhone Safari 驗收；純 Markdown 紀錄不觸發第二次前端 build。

### 六項流程優化目標（2026-10-08）

- 使用者要求設定目標並開始製作；依序處理，每階段驗證、checkpoint、更新文件及發布後再開始下一階段，原主目錄草稿保留。
- 1 首頁接續上次教材與音檔：已部署／實機待驗，PR #476。
- 2 老師複製作業與保留未發布草稿：已部署／實機待驗，PR #478。
- 3 我的設定資訊分組及收合：已部署／實機待驗，PR #480。
- 4 班級教材管理入口及目前教材呈現簡化：已部署／實機待驗，PR #482；保留後端版本／權限及二次確認。
- 5 收起學生口說選單未開放的教練入口：已部署／實機待驗，PR #484；保留服務與工作人員入口。
- 6 一般口說「完成並評分」及回聽選項：已部署／實機待驗，PR #486；保留額度／防重送／錯誤恢復，隔離驗證及本批正式發布同意已完成。
- 六項開發與分階段發布已完成；正式資產／路由核對通過。真實學生／老師／管理員、桌面／412px／iPhone 操作與教學素材尚待驗收，不能以 HTTP 核對宣稱這些實測完成。下一步優先依手冊逐項驗收，若發現主要流程問題先製作最小修正。

### 第六階段：一般口說完成並評分（2026-10-08，已部署／實機待驗）

- 基準 main 7fb83bf，分支 codex/speaking-finish-assess，復用既有乾淨副本；原主目錄草稿保留。一般錄音主要完成操作接續原送評，另保留先停止回聽及結果回聽。純回聽／A–Z 自動元件、服務、評分參數、12／25 秒與後端額度／獎勵不變；新增同步停止／送評鎖與回合切換取消，涉及錄音及評分核心事件，採較高驗證與正式操作閘門，已取得本批明確發布同意。
- 五套隔離 Jest 測試先 86 項通過；差異檢查補齊回饋音效初始化錯誤鎖解除、舊錄音延遲片段隔離後，最終錄音元件 39 項通過；加其餘四套 49 項與學習步驟提示 6 項，合計 94 個案例通過。驗證 MediaRecorder 延遲事件／最後片段、轉檔先後、快速連按、同 WAV 回聽及原回合參數、辨識快取／手動重試、額度阻擋、空音檔、停止／錄音器異常、換題／回合／帳號／純回聽／離開、最新停用原因與保存忙碌；未變動的四套不重跑。兩個應用 ESLint、SCSS 與 diff check 通過；因新增延遲片段隔離邏輯，重新執行最終 Production build、SEO 頁面及 Cloudflare 資產準備全部成功，無相關程式變動後不再重跑。
- 測試環境使用錄音／辨識／評分服務替身，沒有正式錄音上傳、評分扣額或學生資料寫入。瀏覽器既有保存權限限制未繞過，真實帳號、桌面／412px／iPhone 麥克風、結果保存與獎勵仍待驗收；回復為 revert 此前端批次，無 DB／Function／Secret 變更。手冊 v3.75 同步；發布與驗收清單見 docs/SPEAKING_FINISH_ASSESS_RELEASE.md。

- 15:57:45 台灣時間本機編譯資產 247.4fab0ef3.chunk.js／247.c9139daf.chunk.css 核對主要操作、先回聽、結果回聽與鍵盤焦點標記通過；證據 output/speaking-finish-assess-local-build.json。此為本機資產，沒有宣稱正式部署或真實錄音驗收。
- 核心 checkpoint 9182762／審核 head a713ab7；使用者 2026-10-08 回覆「同意」後，PR #486 轉為 ready 並合併 main 8c871b3cb1695b78bf5acf0b36bce35352d8f04f。唯一 Cloudflare production build 01877515-e23f-4e4e-9ffb-b7391c5a7453 於 16:54:39 台灣時間 success；16:55:25 正式 967.7d7bf681.chunk.js／967.084d0818.chunk.css、manifest 與 /student/speaking-challenges HTTP 200，五個操作／回聽／焦點標記全部存在。證據 output/speaking-finish-assess-production.json；HTTP 不代替真實錄音、評分、保存或裝置驗收。純 Markdown 發布紀錄不觸發第二次前端 build。
- 前五階段 PR #476／478／480／482／484 已重新核對 MERGED，現行 main 仍有首頁續學、作業草稿／複製、三組設定、班級概覽及簡化口說選單；第六項亦已發布。保留各階段實機待驗與素材未完成狀態。

### 第五階段：學生口說選單簡化（2026-10-08，已部署／實機待驗）

- 基準 main 66e5812，分支 codex/student-speaking-menu-cleanup，復用既有乾淨副本，主目錄草稿保留。只移除 StudentNavbar 共用口說選單的未開放教練卡片及無用圖示匯入；口說大挑戰、無權限提示、老師／管理員入口、服務與歷史資料維持。沒有路由／身分／entitlement／錄音評分／資料庫變更，低風險可回復前端導覽；同步產品規則及手冊 v3.74。
- Navbar 31 個相關案例驗證通過：學生桌面／手機移除教練、有效大挑戰、無權限及到期提示、教職員兩套選單及原導覽功能。首次 30／31 通過，新增管理員測試誤以為頁名不是「示範」，依現行 isTeacher（包含 admin）修正測試名稱後兩個教職員案例通過，應用程式沒有因此改動；已通過的其餘案例不重跑。StudentNavbar ESLint 與 diff check 通過；既有 Router future／非 act 警告無關本批。低風險不跑無關全套或本機完整 build，唯一正式 build 交由 Cloudflare。既有瀏覽器保存權限限制未繞過，真實登入、桌面／412px／iPhone 待驗，既有 safe area／選單關閉及背景鎖定樣式維持。

- PR #484／main fe148450；Cloudflare build 9d87b297-b8a2-4b43-8224-f23357e8a7ae 於 15:34:27 台灣時間 success。15:34:45 正式 main.383edd4b.js 與 /student/dashboard HTTP 200；核對全部 16 個 JS 資產，兩個舊教練卡片標記均不存在，大挑戰權限提示、教職員示範與共用選單等四個標記保留。證據 output/student-speaking-menu-production.json；HTTP 不替代真實登入或手機操作。下一階段為一般口說「完成並評分」及回聽選項；純 Markdown 發布紀錄不觸發第二次前端 build。

### 第四階段：班級教材管理概覽（2026-10-08，已部署／實機待驗）

- 基準 main 0675276，分支 codex/class-materials-overview，復用既有乾淨副本。頁名統一為班級教材設定，管理員／老師導覽分別進既有 admin／teacher 路由；新增授權班級概覽，區分目前生效教材與最近設定版本。currentClassMaterialSetting 的顯示判斷／UTC 日期參數與現行 commerce-manager 相同，不改既有服務的日期規則或 entitlement；類別與版本編輯流程保留。
- 切班不再重發 staff_bootstrap，清除前一班預覽；忙碌期間禁止切班。載入、失敗／重試與未設定有不同顯示。原預覽、二次確認、當日版本限制、修正併發欄位、歷史教材、作業快照、老師唯讀與授權班級範圍不變。只改前端，無 migration／Function／Secret／正式資料寫入；手冊 v3.73 同批更新。
- 三套定向測試 37 項通過（管理頁 8、顯示 helper 3、Navbar 26），涵蓋生效／停用／未来／結束／跨班、名稱來源、切班不讀 API 及清預覽、唯讀、取消確認、失敗恢復、兩套角色選單；三個應用檔 ESLint、SCSS 編譯與 diff check 通過。存在既有 Router future／非 act 警告，無測試失敗。前端中風險不跑無關全套／重複本機 build，唯一正式 build 交由 Cloudflare。概覽 4／2／1 欄與最少 44px 操作、safe area 保留；真實管理員／老師、桌面／412px／iPhone、版本寫入仍待驗，既有瀏覽器保存權限限制未繞過。回復可 revert 前端，無資料回復需求。

- PR #482／main 4e0ec48a；Cloudflare build 75a1a177-4af8-4a11-ab1d-a2d127b2e345 於 15:23:30 台灣時間 success。15:23:59 正式 main.1a53547f.js、main.f15bbddd.css、/admin/class-materials 與 /teacher/class-materials HTTP 200，七個概覽／名稱／重試／樣式標記全部存在；證據 output/class-materials-overview-production.json。没有真實教材版本寫入，HTTP 不替代登入、班級權限及手機操作；下一階段為收起學生尚未開放口說教練入口。純 Markdown 發布紀錄不觸發第二次前端 build。

### 第三階段：設定頁資訊分組及收合（2026-10-08，已部署／實機待驗）

- 基準 main ce941e4，分支 codex/settings-sections，復用既有乾淨副本。頭貼／暱稱、成長摘要與學習捷徑維持可見，三個原生收合區塊依用途整理教材方案、個人資料及通知家長；內容保留掛載，避免收合丟失输入或展開重新查詢。只有局部 JSX／SCSS、原生 details 小元件及相關測試，無服務、權限、後端、資料庫或新個資保存變更。
- StudentSettings 20 項定向測試通過，包含收合／展開、未送出家長 Email 保留及 API 呼叫數不增加，也涵蓋既有頭貼確認、暱稱冷卻、生日鎖定、家長驗證、推播及快取恢復。兩個應用檔 ESLint、SCSS 編譯與 diff check 驗證；低風險不跑全套或本機完整 build，唯一正式編譯交由 Cloudflare。現行 600px／單欄規則、44px 以上操作與 safe area 保留；瀏覽器既有權限限制未繞過，桌面／412px／iPhone 及真實帳號仍待實機驗收。手冊 v3.72 同批更新；回復可 revert 本批前端，無資料回復需求。
- PR #480／main 6cce1d3c；Cloudflare build 7bdc3430-5782-4c7b-9c22-e0bacac7eaec 於 14:58:25 台灣時間 success。14:59:50 正式 main.5c8e4a95.js、main.1e70cc2a.css、/student/settings HTTP 200，六個分組／樣式／焦點標記全部存在；證據 output/settings-sections-production.json。沒有真實設定寫入，HTTP 不替代登入或手機／鍵盤操作；下一階段是班級教材管理入口及目前教材呈現。純 Markdown 紀錄不觸發第二次前端 build。

### 第二階段：老師複製作業與保留草稿（2026-10-08，已部署／實機待驗）

- 基準 main 8889721d，分支 codex/teacher-assignment-drafts，復用 output/student-settings-cache-20261008。新增本機草稿、複製音檔與逐項 V2 編輯；日期重設今天、原作業／學習紀錄不變。新 read-only copy_template 沿用已部署作業作者／班級過濾，不修改發布、權限、DB／migration 或 Secret；現行 Function v50 與 main 入口一致，共用 effective-access 只差一個無執行影響的 string 型別註記。
- 前端五個相關套件共 28 項通過（首次新套件漏 import jest-dom，補齊後 6 項通過，原四套 22 項無需重跑）；新後端 helper／真實 handler 的隔離 Firebase／資料庫替身 5 項通過，驗證老師作者／班級隔離、撤銷班級、學生偽裝 admin、無效 Token、管理員及完整設定白名單。既有 academy-assignment-v2 合約 12／13 通過；第 8 項對未改動 pronunciation-coach 的舊字串斷言已失效，現行授權搬到共用 helper，與本批無關，沒有為通過而改動口說權限。
- 新 helper TypeScript、兩個 Edge 檔語法、四個應用 ESLint、SCSS 編譯及 diff check 驗證；採既有非破壞性 Function 持續發布授權，正式 build 交由唯一 Cloudflare 建置，不跑無關全套／重複完整 build。瀏覽器既有保存權限阻擋未繞過，真實老師登入、412px／iPhone、發布與通知仍待實機驗收；沒有正式學生資料寫入。手冊 v3.71 同批更新。回復可 revert 本批前端並重部署前版 Function，無資料庫回復需求。
- PR #478／main 6851853e；assignment-manager v51 於 14:41:33 台灣時間 ACTIVE，四個遠端檔案與 main 一致、verify_jwt 沿用 false／Function 內 Firebase 驗證，未登入 teacher_assignments HTTP 401。Cloudflare build fc812b48-fd60-4711-b49c-bc4dfc0b1e03 於 14:43:42 success；14:44:57 正式 main.ce5b786b.js、822.c453cdab.chunk.js、兩個 SPA 路由 HTTP 200，五個草稿／複製標記全部存在；證據 output/teacher-assignment-drafts-production.json。首次 Python 預設識別 HTTP 403，沿用既有 AlanEnglish-release-verification 識別核對成功，沒有登入或繞過瀏覽器權限。下一階段為我的設定資訊分組及收合；本次純 Markdown 發布紀錄不觸發第二次前端 build。

### 第一階段：首頁接續上次教材音檔（2026-10-08，已部署／實機待驗）

- 基準 main b6aa20f0，分支 codex/student-learning-resume，復用 output/student-settings-cache-20261008 乾淨副本。只增加從教材清單人工播放的導航書籤、首頁續學入口及授權教材內定位，不修改 record-play、播放器覆蓋率／秒數恢復、Firebase 身分、權限或後端。
- studentLearningResume／useStudentLearningResume 管理 30 天／8 份 UID／班級會員上下文書籤，白名單只保留教材、音檔、頁碼與時間；現有登出清快取同步清除。首頁保留作業優先、本班目前教材判斷、完整書架。音檔缺少時提示與清單保留，作業／口說範圍優先，不自動播放。
- 六套定向測試 62 項、六檔應用 ESLint 通過；涵蓋收藏位置、白名單、帳號及權限上下文隔離、登出清除、儲存失敗、過期／損毀、作業優先、授權書架、延遲定位、失效音檔、老師不寫入及原人工互動重置。存在既有 Router future／非 act 警告，無測試失敗。正式 build 交由 Cloudflare，無關全套與本機完整 build 不重跑；真實登入、桌面／412px／iPhone 待驗，先前保存權限限制未繞過。回復可 revert 此前端批次，無資料庫回復需求。
- PR #476／main 13fce3ad；Cloudflare build 18f539d8-9d7f-45f2-8766-1cda698a5a1a 於 14:11:01 台灣時間 success。14:12 正式 main.62972961.js、首頁／帶 resume 教材 SPA 路由 HTTP 200，六個續學／定位／失效提示標記全部存在；證據 output/student-learning-resume-production.json。前次核對仍是舊資產且 build in_progress，成功後再次核對通過，不判成發布失敗。HTTP 不替代登入或裝置操作；回復可 revert PR #476。下一階段是老師複製作業及保留未發布草稿；純文件紀錄不觸發第二次前端 build。

### 學生首頁班級教材入口簡化（2026-10-08，已部署／實機待驗）

- 使用者確認主任務卡已清楚顯示目前教材，要求移除重複 learning-home__books learning-home__class-books 區塊。基準 main 004a2136，分支 codex/simplify-class-materials-home；復用既有乾淨發布副本，原工作目錄草稿保留。
- 移除獨立班級教材清單及專用間距，保留主任務卡優先本班教材／作業、共用快取及完整書架；原班級載入／未設定／失敗／不可開啟提示收進主卡，「更新進度」重試，沒有教材時導向 #learning-books。同步產品規則與手冊 v3.69。只改首頁前端，無後端／資料／權限變更。
- 首頁定向 17 項測試、元件 ESLint 與 diff check 通過，涵蓋主卡正確選書、移除重複區塊、作業優先、鎖定／停用／未設定、失敗恢復、刷新快取及帳號隔離。正式編譯交由 Cloudflare，不跑無關全套或本機完整 build。真實登入、桌面／412px／iPhone 仍待驗，先前瀏覽器保存權限限制未繞過。回復可 revert PR #474。
- PR #474／main b626cc1e；Cloudflare build 0e471a2a-443b-49e3-b8f6-c91bdf0b5552 於 13:03:54 台灣時間 success。13:04 正式 main.3959ff69.js／main.dbc71735.css 與 /student/dashboard HTTP 200，六個主卡／快取／恢復標記存在，四個獨立班級區塊標記及專用 CSS 已移除；證據 output/simplify-class-home-production.json。第一次核對仍提供舊資產且 build in_progress，待 success 後重新核對通過。HTTP 不替代登入與裝置操作；下一步刷新首頁確認主卡教材入口及下方書架。純文件紀錄不觸發第二次前端建置。

### 學生首頁目前班級教材（2026-10-08，已部署／實機待驗）

- 使用者確認要首頁直接顯示目前班級教材；基準 main b7f43a8c，分支 codex/class-materials-home，復用 output/student-settings-cache-20261008 乾淨副本，保留原目錄草稿。來源核對既有 commerce-manager currentClassSetting／student_profile，沿用管理員「班級教材設定」，無正式資料修改或後端變更。
- PR #472／main 49714ff5；Cloudflare build 2e630c82-e893-4058-84a0-7a8d165c48ae 於 12:33:10 台灣時間 success。12:33 正式 main.afe4e971.js／main.06d8eaff.css 與三個 SPA 路由 HTTP 200；v2 商務快取、目前班級區塊、班級教材標題／重試／可用提示六個程式標記及 SCSS selector 均存在。證據 output/class-home-production-verification.json。沒有真實帳號或班級資料寫入；HTTP 不替代登入／手機實測。下一步由管理員在既有班級教材設定核對各班清單，再比對不同班學生首頁及更新進度／刷新。純文件發布紀錄不觸發第二次前端建置。
- 首頁新增目前班級所有教材，catalog 確認可用才顯示開啟連結，無作業時優先本班可用教材；原書架保留。抽出 studentCommerceDisplay 與設定頁共用 v2 快取，保留目前班級／教材識別及顯示欄位，家長聯絡／付款識別不持久化；無班級、未設定、載入、暫時失敗及拒絕分別處理。
- 6 套 56 項相關 React／helper／cache 測試通過；首輪 55 項全數 PASS，補上班級查詢等待狀態後僅重跑首頁 16 項，其他已通過套件未重跑。涵蓋班級與歷史分開、多本／鎖定／停用、非英文班、作業優先、換班延遲回應、刷新及同步更新；四檔 ESLint、git diff --check 通過。沿用原書架手機一欄與 44px 互動樣式，新增 SCSS 僅間距；真實登入、412px／桌面及 iPhone 待驗，先前 Browser Use 權限限制未繞過。中風險前端批次，Cloudflare 唯一 production build 已成功，不跑無關全套；無 migration／RLS／Secret／Function 部署。回復可 revert PR #472。

### 口說地圖起點路牌（2026-10-08，已部署／實機待驗）

- 使用者要求改善起點旗子；基準 main 34c4e6f9，分支 codex/speaking-start-marker，沿用 output/speaking-70-release-status 乾淨副本。共用 SegmentedSpeakingMap 將細長小旗改成短木樁、木框深藍箭頭面板與「起點」文字，六冊同步套用；SVG 裝飾沒有點擊功能，沿用既有定位及關卡互動。
- 本批為局部 SVG 外觀修改；採元件 lint、diff 與素材合成／座標檢查，不重跑全套測試或本機 production build，正式 build 交由 Cloudflare。原目錄未提交修改保留。瀏覽器保存權限核對先前受阻，真實登入及 iPhone 仍待驗。
- 既有元件斷言隨 class 名稱更新，單一元件檔 13 tests 通過；ESLint 與 diff check 通過。實際 React SVG 已編譯及轉圖目視確認（output/map-start-marker-preview.png）；六冊起點皆在畫布範圍，412px 比例約 58.5px 寬，與第一關圓牌保持間距。合成圖不等同實機截圖；SVG 渲染器僅字型快取目錄警告，仍成功輸出文字與圖像。
- PR #470／main 47d22849；Cloudflare build 570c5024-370b-42a9-aef5-bb2a3b1d23d3 於 12:14:06 台灣時間 success。12:14 正式首頁、main.911673f4.js 與口說 967.c0e82c0c.chunk.js HTTP 200，新 speaking-map-start-sign 與木框形狀存在，舊 speaking-map-start-flag 已移除。證據 output/map-start-marker-production.json；下一步重新整理地圖，iPhone／真實登入畫面待實機驗收。回復可 revert PR #470，無資料回復需求；純 Markdown 發布紀錄不觸發第二次前端建置。

### 六冊口說道路接縫修補（2026-10-08，已部署／實機待驗）

- 基準 main df03c1ad，分支 codex/speaking-road-seams；沿用乾淨副本 output/speaking-70-release-status，保留原目錄未提交草稿。原十二張完整地圖保留，新增十二張局部 WebP 修補圖（合計 2,014,678 bytes），每冊只需自己的兩張，重複接縫復用網址與快取；附近才掛載圖片、失敗保留重試。
- 道路與兩側場景的折角／重影／矩形痕跡經 imagegen 局部修補；500×世界高度比例、80 單位圓牌維持，接縫附近中心線與安全範圍依修補結果校準。沒有後端、資料庫、題庫、登入、學習進度或獎勵修改。
- 三個 targeted suites／38 tests、六檔 ESLint 與 diff check 通過；十二種接法合成前後對照及完整寬景已檢查。實際 JSX／SCSS 隔離頁成功編譯並可由本機 HTTP 讀取；Browser Use 因 saved browser permissions could not be verified 阻擋，未使用其他瀏覽器或間接方法繞過。桌面／412px 按現行比例检查，正式登入及 iPhone 待驗。採 Cloudflare 唯一 production build，不重複本機完整 build 或全套測試。
- 對照、提示詞與 raw PNG 位於 output/map-seam-repair-20261008；正式可引用素材已保存到 src/components/assets/speaking-map。發布紀錄、範圍與回復方式見 docs/SPEAKING_MAP_JOIN_REPAIR.md。
- PR #467／main cc139f90；Cloudflare build 38c9cc33-4a80-4fcc-a09e-e51da330006e 於 11:40:51 台灣時間 success。11:43 正式 main.64743a7d.js、口說 967.a1570ea0.chunk.js、967.99efc240.chunk.css 全部 HTTP 200，包含新接縫 renderer／樣式；十二張 WebP 全部 200、SHA-256 與發布副本一致。chunk 編號由 719 改為 967，以正式 manifest 重新定位，沒有誤判為部署失敗。證據 output/map-seam-repair-20261008/production-verification.json；沒有登入或正式資料寫入，桌面／412px 實際瀏覽器、捲動及 iPhone 仍待實機驗收。下一步重新整理後檢查六冊道路轉接處；純文件發布紀錄不觸發第二次前端建置。

### 我的設定與頭貼快取補齊（2026-10-08，已部署／實機待驗）

- 使用者驗收前批切頁改善後回報我的設定及頭貼仍重讀；基準 main 90fec304，分支 codex/student-settings-cache，以 output/student-settings-cache-20261008 乾淨 clone 實作，保留原目錄所有未提交修改，未新增 worktree。
- PR #466／main 4f10b54c；Cloudflare build 36cecd38-8c64-48f1-841e-79dc43306049 於 11:28:45 台灣時間 success。11:29 正式 main.25b59fe5.js HTTP 200，設定兩個快取 key、thumbs-v1 與更新失敗訊息皆存在；25 張正式 WebP 全部 200、回應雜湊與本機一致，Cache-Control public／max-age=31536000／immutable 生效。證據 output/production-verification.json；初次 HEAD 缺 Content-Length，改以 GET 雜湊核對，並非資產遺失。沒有真實帳號寫入；桌面／412px／iPhone 待實機驗收。下一步重新整理取得新版，對照設定→首頁→設定、刷新、更換頭貼後再切頁。文件發布狀態另以純 Markdown 分支記錄，不觸發第二次前端建置。
- 設定頁接上 summary／settings:commerce／settings:nickname 顯示快取與背景更新；商務快照限制畫面欄位、家長 Email 不持久化；失敗保留已讀資料、拒絕清除、編輯暱稱不被背景更新覆蓋。頭貼來源相同復用本機像素、下載合併及登出延遲隔離；首頁讀本人快取。25 張 256px WebP 共 318,104 bytes（原圖 11,356,776 bytes），選單按需掛載與 lazy loading，版本化 HTTP 快取；原圖／後端保存／Firebase／權限不變。
- 縮圖已逐檔解碼與拼圖目視核對；最終九個既有測試檔共 78 項通過（設定、首頁、Navbar、Auth、圖片元件、兩個 avatar helpers 與共用 query），五個應用檔案 ESLint、git diff --check 通過。測試命令另誤列不存在的 StudentNavbar.test.jsx，因此整體 exit 1；九套实际測試皆 PASS，無重跑已通過套件。瀏覽器先前保存權限核對限制未繞過，桌面／412px／iPhone 與真實帳號待驗；前端中風險只跑相關測試、lint、diff，正式編譯交由 Cloudflare，無 migration／Function／Secret 修改。回復可 revert 本批前端 PR，原始圖片保留。

### 學生切頁與刷新快取（2026-10-08，已部署／實機待驗）

- 基準 main 8ce801c3，分支 codex/student-page-cache；使用既有乾淨副本 output/speaking-70-release-status，保留原工作目錄未提交草稿，不新增 worktree。這批只改前端顯示資料與失效通知，無 migration、Function、Secret 或權限規則調整。
- 新增 studentPageCache／useStudentPageQuery；首頁、MainNavbar、Playlist、StudentAssignments、TextbookSpeakingChallenge 目錄、WeeklyReport 使用共用快取與 LocalStorage 快照。首頁各區獨立呈現、刷新不先清空已有內容；登出／換帳號清理、延遲回應隔離、成功提交／聆聽／口說失效、錯誤保留／拒絕清除已接上。更新手冊 v3.65，題目工作階段與私有播放網址仍即時取得。
- 最終 128 項相關 React／cache／提交失效測試通過；十二個應用檔案 ESLint 無 errors／warnings，git diff --check 通過。使用實際首頁／Navbar／作業／聽力／週報 JSX 與 SCSS 的隔離替身頁面已成功編譯（output/student-cache-preview）；Browser Use 因無法核對保存的瀏覽器權限而阻擋 localhost，未繞過。桌面／412px 實際畫面、真實帳號與 iPhone 音檔／錄音仍待驗。採 Cloudflare 唯一 production build，不重複本機完整 build 或全套測試。
- PR #464 合併 main df03c1ad；Cloudflare build 4ec25d6e-7a37-4d33-9631-54fa2cfb6e47 於 10:59:22 台灣時間 success。11:00 正式資產 main.3aae4660.js、719.ccde41d5、433.d058165f、673.cace9077 均 HTTP 200，確認新快取前綴與首頁／聽力／作業／口說目錄／週報更新訊息；六個 SPA 路由與 manifest 回應 200，manifest 所列 JS 全部 200，Unicode 解碼後七個預期標記皆存在。證據 output/student-cache-preview/production-verification.json。沒有正式資料寫入或登入驗收；實際切頁速度、412px／iPhone 仍待帳號與裝置驗收。下一步先重新整理網站取得新版，首輪讀取後比較切頁／刷新與進度更新。回復可 revert PR #464，無資料格式／後端回復需求。

### 70 分挑戰正式發布接續（2026-10-08，已部署／實機待驗）

- PR #453 合併 main 64010c67；使用者已同意原批次。migration 20261007155958 已套用，新完成表 RLS／前端無權限與三個 service-only RPC 已核對；現有資料、舊獎勵保留。
- Cloudflare GitHub check a2779530-1f41-4b44-aaf8-5146a990efaa 長時間 in_progress，使用者提供 00:09:20.528 Build completed 日誌。正式 main.3796792e.js／719.144f57bf.chunk.js HTTP 200，Unicode 解碼後確認自由練習、70 分、再次挑戰、練習完成與舊回聽文案移除；check 未終態不能用來否定已發布資產，main hash 因環境不同也不能直接判定版本。
- 曾因未解碼資產而誤判前端未發布，暫時回復兩支口說 Function；自動核准要求補充具體部署授權後，使用者再次明確同意。已由最新 main 副本重新部署 pronunciation-coach／speaking-challenge，相關檔案與測試通過的 64010c67 diff 為空；CLI 成功、兩支 ACTIVE，正式未登入請求均 401。前端、後端及既有 migration 已配套。
- 此次不重跑 migration、不變更 Firebase／Secret／既有 verify_jwt=false 配置；Function 內部仍驗證 Firebase Token。沿用原批次已通過的 React、後端、隔離 SQL、lint、TypeScript 與 production build；本次僅補部署與文件，未重跑付費送評或建立學生紀錄。真實 Azure 錄音、登入保存、跨裝置、桌面／412px／iPhone 待驗。下方原草稿段落為實作與隔離驗證歷史，部署狀態以本段為準。

### 70 分挑戰規則與 Azure 拼字（2026-10-07，隔離驗證完成／尚未部署）

- 基準 main 1982d0af；分支 codex/speaking-challenge-70-review。移除一般題顯示結果後 4 秒保存前等待；只有挑戰可算正式通關、發首次獎勵與解鎖，練習可評分但隔離正式進度。一般門檻改為 70，題意／字母順序與提示規則仍驗證。A–Z 與拼字使用 Azure，拼字顯示實際發音分數；句子本機辨識，不再受每日已通關阻擋或 Azure 輪次限制。
- 新增 migration 20261007155958_speaking_challenge_only_reassessment.sql：server-only 回合完成紀錄、70 分完成 RPC、A–Z 原子 writer wrapper、拼字月額度／費用 wrapper，以及在增量 migration 更新日輪次 reservation。未執行正式 migration；未部署兩個 Function 或 Cloudflare。舊紀錄及獎勵保留、不回填；地圖改讀挑戰進度，舊簡單模式解鎖可能暫時鎖回，須補挑戰前關。
- 驗證：40 項後端判分／Azure helper／真實 handler VM／流程／權限測試、8 項新 PostgreSQL transition／ACL 測試、15 項既有 A–Z SQL（含新增新 migration 與真實 claim／reward／monthly budget 整合）通過；既有月額度 11 項在首批通過。錄音元件 17、一般頁 52、foundation 25、完成動畫 8、服務 4 項 React 通過；AlphabetAutomaticRecorder 與地圖摘要回歸亦通過。main 原本一項音訊測試因未等背景準備完成就點擊而失敗，新增 await enabled 後通過，未改示範音訊邏輯。十檔 ESLint、shared TypeScript 0 diagnostics、production build、diff check 通過；未執行無關全套測試。
- 用量政策唯讀核對：正式個人月 7200 秒、全站 360000 秒，未更改。Azure 使用合成回應／WAV 測試，沒有付費真實兒童聲音驗證；不能宣稱 0 分問題已在實機解除。實際 JSX／SCSS 入口靜態預覽在 output/speaking-70-entry-preview.html；桌面／412px／iPhone 真實瀏覽器、登入保存、跨裝置及新正式版本仍待驗。
- PROJECT_LOGIC／手冊 v3.64 草稿已同步。正式發布與回復細節見 docs/SPEAKING_CHALLENGE_70_RELEASE.md；依 AGENTS 第 13／14／16 節，正式 migration 與進度／獎勵變更待本批明確同意。新服務仍有 Azure 付費額度；只移除句子本機題的完成後回聽限制。

### 全站背景準備語音辨識（2026-10-07，已部署／實機待驗）

- 使用者明確要求開啟網頁即背景載入；分支 feature/speaking-background-warmup，基準 main 84fa2926。App 掛載非阻塞 warmup，在 idle 或 1.5 秒後自動準備，全站租約保留引擎；prepare 共用同一 Promise 與進度，防止背景／口說頁雙啟動。口說頁自動接續準備，失敗才顯示重新準備，換題與換頁共用引擎；麥克風、送評、額度與後端維持原操作。
- App、SpeakingRecognizerWarmup、localSpeakingRecognizer、SpeakingPronunciationRecorder 及相關測試修改；產品規則、手冊 v3.63 同步。最終 27 項相關 React／Worker 測試、七檔 ESLint 及 diff check 通過，涵蓋同時準備、保留租約、清理、失敗重試及不自動開麥克風。只改前端行為，採 Cloudflare production build，不重跑全套或本機 build。
- PR #451／main ead8704a 已合併；Cloudflare build f837c7d5-03f1-416a-9f23-48af295a2e88 於 21:42:22 台灣時間 success。正式首頁／口說路由、main.81113048.js、719.e51860df.chunk.js 與 worker.mjs 均 HTTP 200；主程式含 idle warmup／共用準備，口說 chunk 含自動準備提示及失敗重試，舊首次下載必按提示已移除，分數仍保留。HTTP 資產不代替登入／手機實際準備驗收，既有 Browser Use 權限檢查限制未繞過。回復可 revert PR #451，無 Function／migration 變更。
- 首次下載／reload 載入记憶體仍會等待，網頁開著期間保持模型記憶體是使用者要求的取捨。首次真實模型下載、iPhone 記憶體與登入錄音仍待實機驗收；沒有實機證據不宣稱準備零等待。

### 括號替代答案完整度修正（2026-10-07，已部署／實機朗讀待驗）

- 分支 fix/speaking-parenthetical-alternatives，基準 main 063b2da6。重現 P.11 完整肯定回答被計為 14/18＝78 分；將句尾括號 Yes／No 改為前一回覆的替代選項，保留共同句子，各自比對完整度及既有答案規則。一般句、文字／圖片問答與填空各自測試；其他括號不猜成答案。只改新送評，不回填、改題庫或資料表。
- 修改 speaking-completeness.ts、speaking-completeness.test.mjs、speaking-local-handler.test.mjs、PROJECT_LOGIC.md 與使用手冊 v3.62。使用者已同意正式部署，並補充兩種回答都唸也不扣分；肯定、否定、兩種都唸（兩個順序）完整回答均測得 100 分。32 項本機評分／真實 handler 隔離替身／流程與權限測試、shared TypeScript 0 diagnostics、Edge helper 語法及 diff check 通過；handler 忽略前端分數並保存後端重算值。只唸選項／無關回答仍拒絕。既有兒童辨識容錯規則未修改。
- 舊 test-speaking-foundation-answer.mjs 在 main 也使用已淘汰 reserveChallengeSession 原始碼正則，測試在該契約斷言失敗；本批未改那份舊測試或 pronunciation-coach handler。未跑全套或前端 build：無前端程式變更；相關後端隔離測試及型別／語法驗證如上。
- 本批已取得正式部署同意，PR #449 合併 main b87e16ba；從此 main 部署 pronunciation-coach v35 ACTIVE，保留 Firebase 自訂驗證，未登入送評 401，正式首頁／口說路由 HTTP 200。Cloudflare build dfdeb5ad-2ab6-4785-818c-4dc36d032deb 在 20:01:37 台灣時間 success。沒有 migration、题庫修改或歷史回填；回復可重部署 main 063b2da6 的既有 Function。官方 get_edge_function 讀取原始碼工具回 UNAVAILABLE，未宣稱已遠端重跑評分；登入真實錄音／iPhone 仍待驗，隔離 handler 測試與部署狀態是目前證據。

### 一般口說分數回饋（2026-10-07，已部署／登入畫面待驗）

- 分支 fix/speaking-score-only，從最新 main 建立；移除一般口說／拼讀回饋的辨識全文、逐字色塊、文字建議與最多三字練習區，保留朗讀完整度分數、結果狀態及重試／示範操作。不修改後端判分、通關、額度或 A–Z。
- 相關檔案：SpeakingPronunciationRecorder.jsx／test.jsx、PROJECT_LOGIC.md、網站使用手冊 v3.61。16 項元件測試、兩檔 ESLint、diff check 通過，涵蓋分數、移除逐字資訊、重試、錄音回聽、技術失敗與辨識不確定提示；不確定仍顯示「不算你答錯」必要說明。局部呈現修改不重跑完整測試與本機 build。
- PR #447／main 4b7c26f0 已合併，Cloudflare build 1e42d274-d8a1-4717-af8b-5b676a96c4f6 於 17:52:19 台灣時間 success。正式首頁、口說路由、main.5ac80b45.js／113.2bcc889d.chunk.js HTTP 200；口說 chunk 保留分數與不確定提示，沒有辨識全文 UI、逐字結果或三字練習標題。Browser Use 因 saved permissions 無法驗證拒絕正式網址，未繞過；桌面／412px／iPhone 登入畫面仍待補，HTTP 資產檢查不代替 UI 驗收。回復可 revert 本次前端 PR，不需資料庫或 Function 變更。

### Cloudflare 成本用量接通（2026-10-08，已部署）

- Cloudflare 正式 Account ID 與唯讀 `Account Analytics` Token 已接入 Supabase Secret；沒有讀取、輸出或提交 Token 值。Workers 與 R2 改為獨立查詢，R2 只保留現行權限可取得的指定 bucket 操作量，不要求 R2 物件讀取權限。儲存 GB-month 及完整 Cloudflare 帳單仍由管理員依帳單填寫本月總額，成本頁與手冊已標明資料邊界。
- PR #454～#461 已依序修正 R2 時間篩選、加入安全錯誤分類、拆分 Workers／R2 與 R2 資料集查詢，最後以 PR #461／main `1b9c4310` 發布最小唯讀方案；`cost-alert-manager` 已從該 main 重新部署。針對採集器 14 項測試、shared TypeScript 語法及 `git diff --check` 通過；既有全套 edge syntax 曾在無關的 speaking lock 舊斷言失敗，本批未修改該流程。
- 2026-10-08 00:43 台灣時間正式同步成功：Workers 20,769 次請求；R2 `ListObjects` 1、`GetObject` 108、`HeadBucket` 84，兩筆 snapshot 的 `error_code` 均為 null。供應商用量有延遲，數字不是即時最終帳單；Cloudflare production 前端 build 與登入後成本頁顯示仍屬不同驗證邊界。

### 成本正式發布及寄信欄位修復（2026-10-07）

- 使用者已同意本批正式部署。PR #440 合併 main `321a5feb`；Cloudflare build `b69aa42d-d41b-479e-b0bb-8cb7219e75d0`／check `112664462725` 在 14:34:53 台灣時間 success，對應此 main。成本路由與 main.ac2fca7f.js HTTP 200；HTTP 資產核對不等於登入後操作驗收。
- 兩個 additive migrations 已成功套用，歷史校正為原版本 `20261007024653`／`20261007041718`；五張表 RLS 啟用、anon／authenticated 無 SELECT，六個 RPC 只有 service_role 可執行。成本獨立 cron `*/5 * * * *` active，原家長每小時排程維持；cost-alert-manager v1 ACTIVE。六個未登入 action 皆 401，CORS OPTIONS 200。
- 14:35 首次背景採集成功記錄缺口：OpenAI／Azure／Google／Cloudflare／GitHub 缺帳務設定，Stripe test_mode_only，Resend Usage API 回 401。其後寄信設定 SELECT 誤用 reply_to_email（實際 reply_to），run_due 回 500；本批立即修復欄位及 PostgreSQL fixture，增加實際 Reply-To 投遞內容斷言。41 項後端／SQL／採集器與 shared TS 0 diagnostics 再次通過。PR #444 已合併 main b6924ae2，cost-alert-manager v2 已重新部署；14:40 正式 cron succeeded，實際 Edge HTTP 200／success=true／sent=0／failed=0，已排除原 500。尚無收件人，因此這不是實際投遞證據。Cloudflare 修復版 build 791e7f7d-a1b5-4a55-ba0b-eb80f30533f6／check 112666852584 在 14:42:55 台灣時間 success，精確對應 b6924ae2；正式 service_role 成本聚合及既有 sender 欄位讀取驗證通過。
- 尚無收件管理員，須本人進成本頁按「使用我的 Email 接收提醒」；未啟用通知，實際收信／下一五分鐘重送／確認停止尚未驗證。所有供應商帳單尚未自動接通；不宣稱完整即時監測。瀏覽器工具初始化缺少 runtime 路徑，桌面／412px／iPhone 未驗收，未繞過。原主目錄草稿保留。

### A–Z 原地重開麥克風（2026-10-07，已部署／實機待驗收）

- 分支 codex/alphabet-reopen-microphone，基準 origin/main b678b89e；發布前已合併最新 main 321a5feb，兩份文件衝突保留雙方內容，應用程式無衝突。使用者要求切到背景後留在原回合按鈕開啟；修改 AlphabetAutomaticRecorder 與測試、PROJECT_LOGIC／手冊 v3.60。背景釋放 stream／AudioContext，停止半段錄音不送評；回來顯示「麥克風已暫停」與重開按鈕，不再錯顯已開啟。重新取得麥克風保留原題／round／session，防連點；已開始送評不取消原回覆、不自動重送。過期／真正離開頁面／reload 不承諾復原。
- 45 項相關 React 測試通過，涵蓋背景→可見→重開、保留 round／session、半段丟棄、已送評晚到回覆只處理一次、拒絕權限後原地重試及晚到 permission stream 立即停止；兩檔 ESLint／diff check 通過。實際 JSX／SCSS 合成預覽於 320／412／1440px 六狀態無溢出，重開按鈕至少 44px，412px 截圖已目視確認，預覽不啟動麥克風或付費 API。不改後端／SQL／每日額度，本機不重跑 full suite／production build，交 Cloudflare main 建置。iPhone Safari／正式登入實機仍待驗收，回復可 revert 前端，無資料回復需求。
- PR #443 合併 main `2f8d9b490d45fa1fa05dae4be34c9c222104669d`；Cloudflare build `43f278f4-f645-4401-9ec9-35f8bb596e7c`／check `112665753266` 在 2026-10-07 14:39:12 台灣時間 completed／success，精確對應 main。正式首頁與字母 chunk `/static/js/113.da0b00aa.chunk.js` 都 200，確認重開按鈕、暫停提示、保留本輪說明已發布，舊強制退出文案已移除；當時 main asset 為 main.0ac212cc.js。HTTP 資產核對不是登入後錄音操作；Browser Use 既有權限限制未繞過，實機待補。手冊 v3.60 同步已部署；純文件發布紀錄不重跑應用驗證／建置。發布後同步 main b6924ae2 的無關成本 hotfix，沒有改本批字母程式。

### 全服務成本統整開發驗證紀錄（2026-10-07，正式發布狀態見上節）

- 延續 output/cost-alerts-20261007／feature/cost-alert-email-ack，已同步 main b678b89e；原主目錄草稿保留。成本頁納入 14 類服務，新增 OpenAI／Azure／Google 帳務、Cloudflare analytics、Resend quota、Stripe fee、GitHub repo usage 採集器；Supabase DB 大小、固定費用與完整總額設定一併集中。新增三張 service-only／RLS 表及三個 RPC；連同 Email 共五張表／六個 RPC及獨立五分鐘排程。
- 總成本／門檻／Email 共用完整月 SQL；沿用 Azure alphabet basic 每小時 1 美元的保守估算，含預留與失敗，本機朗讀不計入。同服務帳單取代估算、不重複相加月費，保留 credits、費用歷史及失敗前成功快照。各來源有延遲；未取得完整金額清楚標示缺口。
- 最終 41 項後端／PostgreSQL／採集器＋17 項 React（共 58）通過；7 檔 ESLint、shared TypeScript 0 diagnostics、Edge 語法、diff check 與 production build main.53a7b691.js 通過；已準備 Cloudflare assets。真實帳務權限、export、Email 投遞、正式 cron 與桌面／412px／iPhone 尚未驗收，未繞過瀏覽器權限拒絕。
- 本機 checkpoint f216cedd；已推送並建立 Draft PR #440（https://github.com/hi4u44r306/AlanEnglish/pull/440），尚未合併／套用正式 migration／更改 Secret／發布。使用者已於 2026-10-07 明確同意本批直接正式部署及驗收；正在發布。接通來源、間隔、剩餘缺口與回復詳見 docs/COST_ALERT_RELEASE.md；手冊 v3.59 草稿。

### 成本 Email 初版隔離驗證紀錄（2026-10-07，已由上節統整版取代；尚未部署）

- 獨立副本 `output/cost-alerts-20261007`；分支 `feature/cost-alert-email-ack`，基準最新已取得 main `dc866e7a`。原主目錄的其他草稿、分支及未提交修改保留。新增 Email 收件設定、成本提醒區及「我已經看到」按鈕、Firebase 管理員驗證的 `cost-alert-manager`、三個 service-only RPC、兩張 RLS 表及獨立每 5 分鐘 cron；不變更既有每小時家長排程／學生／教材／付款／學習紀錄。
- 觸發使用成本頁的既有已追蹤估算與月預算警戒線（含等於）；未登入／關閉網站仍由後端提醒，只查看／登入不會確認。收件管理員按鈕成功確認即停止整個月份通知，當月費用再增加或達 100% 也不重新通知；新月達線再提醒，舊月未確認仍保留。採既有 Resend Email，LINE 未接入；初次需本人按「使用我的 Email 接收提醒」。
- 18/18 隔離 PostgreSQL／後端／寄信替身整合測試、10/10 受影響 React 測試、5 檔 ESLint、shared TypeScript 0 diagnostics、三檔 Edge 語法及 diff check 通過。最終 production build `main.096572ec.js` 成功；只在補上遲到刷新防護及收斂同月停止規則後重驗相關測試／build，未跑無關全套測試、未改套件／lockfile。
- 實際 migration 已在 PGlite 隔離 PostgreSQL 執行，確認精確門檻、四類來源估算、台北月界線、原子防重送、確認持久化／越權／達 100% 仍停止、跨月、RLS／RPC 撤權、背景寄送／失敗重試與確認後停止；cron 註冊及 Email provider 使用替身，不能視為正式排程與實際收件證據。
- 隔離實際元件預覽 `http://127.0.0.1:3018` 已編譯，API 全部使用固定假資料；Browser Use 無法驗證 saved permissions，拒絕 localhost 存取，未繞過。桌面／412px／iPhone 實際版面及真實 Email 投遞未驗，A-15／A-16 截圖與影片待製作。
- 尚未 Push／PR／合併／套用正式 SQL／部署 Function／發布前端／啟用私人收件人。下一步依 AGENTS.md 第 13–14 節取得本批正式 migration 與排程授權，再按 `docs/COST_ALERT_RELEASE.md` 執行。回復先停用新 cron（必要時成本提醒專用停止開關），保留 additive 表／確認紀錄；不影響既有家長通知。手冊 v3.54 本機草稿同步。
- 相關檔案：`ApiUsageAdmin.jsx`／測試／SCSS、`CostAlertPanel.jsx`／測試、`costAlertService.js`、`_shared/cost-alert-handler.ts`／`cost-alert-email.ts`、`cost-alert-manager/index.ts`、`supabase/config.toml`、`20261007024653_cost_alert_acknowledgement.sql`、`scripts/cost-alerts-sql.test.mjs`、`package.json`、產品邏輯／狀態／手冊及發布說明。

### A–Z 加速換題與手動重唸（2026-10-07，已部署／實機待驗收）

- 基準 origin/main 38cf94c2，分支 codex/alphabet-fast-retry。使用者核准縮短結果等待並要求孩子可按鈕重唸；修改 AlphabetAutomaticRecorder／WorkbookOneFoundationChallenge 與兩支針對性測試、PROJECT_LOGIC／手冊 v3.58。答對約 1 秒換題；可重試答錯不另等待，保留叉號並暂停錄音，按「再唸一次」才恢復同題收音。等待 15 秒加提示，不自動重送 Azure。技術失敗仍沿用錄音回聽／手動重試。
- 不改後端、SQL、整輪失敗或每日額度；回應遺失自動進度恢復需後端配合，未納入本批。40 項相關 React 測試、四檔 ESLint／diff check 通過；實際 JSX／SCSS 合成狀態預覽於 320／412／1440px 檢查五種狀態，無橫向溢出、訊息欄至少 150px、重唸按鈕至少 44px，412px 截圖已目視確認。測試證明等待重唸不新錄音／送評、按下才恢復同題及麥克風只取得一次；預覽不啟動麥克風／付費 API，非正式學生驗收。本機不重跑 full suite／production build，交 Cloudflare 唯一正式建置。回復可 revert 本批前端，無資料回復需求。
- PR #441 合併 main `48add591dacd488d65a7c61befc73b7033f2e5af`；Cloudflare build `13375649-5768-4e86-a27d-9b01abfc845b`／check `112658347333` 在 2026-10-07 14:13:32 台灣時間 completed／success，精確對應 main。正式首頁／main.c40db422.js／字母 chunk 113.e71ca74d.chunk.js 均 200，字母 chunk 確認新重唸屬性、按鈕提示、慢速提示及 900ms 回饋已發布。HTTP 資產核對非登入後操作；Browser Use 既有權限驗證限制未繞過，正式學生、iPhone Safari 錄音及弱網實機仍待驗收。手冊 v3.58 已同步部署狀態；純文件發布紀錄不重跑應用驗證／build。

字母勾叉回饋與手機卡片排版（2026-10-07，已正式部署／實機待驗收）：使用者要求 A–Z 不顯示分數，只顯示通過或重唸。AlphabetAutomaticRecorder 改以後端 answer_match 顯示綠色打勾「通過！」／紅色打叉「再唸一次」，不按分數猜通關，保留 4 秒回饋與原有提交、錯題／換題／每日字母額度流程。TextbookSpeakingChallenge.scss 固定圖示第一欄、說明第二欄、倒數及頁腳位置，移除引擎／分數段落造成的 grid 窄欄與卡片過高；採 border-box 並縮短判別提示。不修改後端、Azure、SQL、資料儲存或一般題分數。14 項 recorder 測試、focused ESLint／局部 webpack 編譯通過；實際 JSX／SCSS 的合成初始狀態預覽於 320／412／1440px 驗證判別中、通過、重唸與錄音，無横向溢出、文字欄至少 150px、卡片小於 230px，412px 截圖已目視確認。預覽不啟動實際麥克風或付費 API，非正式登入後／iPhone 實機驗收。production build 由 Cloudflare 執行，本機不重跑全套或完整 build。 PR #438 已合併 main `4044747313601ccf4a87be2a8a18b68a853221c6`；Cloudflare 唯一 production build `b0199871-22bc-456c-b865-852aa22abf3d`／check `112635480474` 於 2026-10-07 12:45:11 台灣時間 completed／success，精確對應 main。正式 Browser Use 權限檢查仍受限制，未繞過；登入後全關卡／iPhone 實機尚未驗收，請重新整理確認。手冊 v3.57 同步正式狀態，純文件紀錄不重跑應用測試或觸發第二次前端 build。回復可 revert 此批前端 merge，無 SQL／資料回復需求。

口說列表載入錯誤修復（2026-10-07，已正式部署／登入後驗收待補）：正式日誌出現 PGRST201；新增每日題目完成表被 PostgREST 視為關卡／題目的第二條 many-to-many 關聯，導致原未指定 FK 的查詢歧義。limit=0 的正式 API 結構測試重現 300／PGRST201；指定 speaking_questions_question_set_id_fkey 後進入正常權限檢查 401／42501，未讀學生資料或放寬權限。修改 speaking-challenge（2 處）、speaking-content-manager（16 處）、weekly-report（1 處）、pronunciation-coach（1 處）、speaking-tts-manager（1 處）使用原有 FK；不改 SQL、通關限制或資料。實際 catalog handler 的學生／管理員回歸測試與費用权限、週報與評分 handler 測試共 12 項通過，五支 TS syntax check 通過。題庫契約 38 項中 34 項通過，4 項仍檢查舊評分／完成 RPC，與 hotfix 前基準結果相同（output/relation-baseline.log），非本批引入。正反向 limit=0 API 均確認原歧義重現及指定 FK 後正常進入權限檢查。後端查詢修改不需重跑 React build；PR #436 已合併 main `838a97bdf0d82c71ed58c71e2345e22f7fc25bf6`；Functions 已更新為 speaking-challenge v51、pronunciation-coach v32、speaking-content-manager v67、speaking-tts-manager v39、weekly-report v25，全部 ACTIVE／verify_jwt=false，原有 Firebase 驗證保留。五支未登入實際 POST 都是 401，21 個實際 SELECT 的正式 API limit=0 均不再出現 PGRST201，而正確進入 401／42501 權限檢查；未讀學生資料或產生付費請求。Cloudflare build `f58511d1-4e59-4109-8674-c02fdfc37117`／check `112631708685` 在 2026-10-07 12:30:02 台灣時間 success，精確對應上述 main。正式 Browser Use 權限檢查限制仍在，登入後及 iPhone 實機待驗收；不能把未登入保護測試當作整個學生流程通過。前版本入口原始碼保存於忽略目錄 output/relation-hotfix-rollback；恢復前版本會再出現已知歧義，應保留此修復或配套回復原混合方案資料庫，不能只回復其中一支服務。

### 口說混合評分與每日換關正式發布（2026-10-07，已部署／實機驗收待補）

- 使用者明確同意本批正式資料庫與核心通關流程發布。PR #434 已合併 main `9fab824db672a8aeadd9f1bc0fbaca041da95cba`；本機副本 `output/speaking-local-completeness-20261006`，原主工作目錄無關草稿與成本 Email 功能未納入。
- 四筆 additive migration 已逐筆成功執行：`20261006150733`、`20261006154419`、`20261006155728`、`20261007025513`；MCP 產生的暫時版本已在成功執行後透過 CLI repair 對齊已提交版本並去除重複 history，沒有重跑 SQL、刪除學習資料或大量 db push。三張新增表確認 RLS 開啟、anon／authenticated 無讀取權；六支新增／更新 RPC 皆 invoker、僅 service_role 可執行。
- 從已合併 main 部署 `pronunciation-coach v31` 與 `speaking-challenge v50`，ACTIVE、verify_jwt=false，服務內維持 Firebase 驗證；遠端入口原始碼與 main 相符，實際未登入 POST 均 401。既有 Secret 名稱已確認存在，沒有新增或變更 Azure／Firebase／R2 設定，未讀取金鑰值。
- Cloudflare 唯一一次 production build `8c683943-f908-467b-aeda-6d7641cf307e` completed／success；check `112627901454` 精確對應上述 main，2026-10-07 12:14:48 台灣時間完成。正式前端只由 main 發布，Netlify 歷史檢查不作正式發布依據。
- 已發布：一般／拼讀本機朗讀完整度 100 分制、模型瀏覽器快取；A–Z Azure S0 基本評分關閉 prosody；每日共用 10 輪、同關每日一次、每字母每日 3 次預約，跨大小寫／裝置／版本共用；達限後純錄音回聽，不送評、不寫通關／獎勵；管理員 NT$1,000／1,500 月費估算提醒。A–Z 仍可能計費，不是全站完全免費。
- 驗證沿用本批 165 個相關測試、隔離 PGlite、production build、focused ESLint／320／412／1440px 元件預覽；發布前 diff check、require-pushed preflight 通過，兩支 TS syntax check 通過。純文件更新不重跑應用測試或 build，不應觸發另一個 Cloudflare build。
- 正式網址 Browser Use 被 saved browser permissions 無法驗證所阻擋；未繞過控制。登入後全遊戲畫面、真實學生紀錄／獎勵、iPhone Safari／Android 錄音與 Azure 真實帳單尚未驗收，不能宣稱線上完整驗收通過。先請家長重新整理並測試，這些限制不以本機替身測試代替。
- 回復：已保存發布前兩支 Function 來源於忽略目錄 `output/speaking-release-rollback`。若核心流程異常，保留新增表與所有歷史資料，配套恢復前後端及受影響預約／完成函式；不能只回復前端。恢復舊版會重新使用全部 Azure 付費，需明確決定恢復付費或暫停入口。下方尚未部署段落為發布前歷史紀錄，本節為目前狀態。

### 每日一次通關／A–Z 三次字母評分／純回聽（2026-10-07，尚未部署）

- 使用者核准：A–Z 保留 Azure 基本評分，每位學生每個字母每天最多 3 次；同一關每天最多正式完成一次，簡單與挑戰共用，仍保留全站共用的每人每日 10 輪。大小寫、重開、跨關卡／版本與裝置不能重置字母計數。預約後的技術失敗仍占字母次數；沒有恢復個人月秒數額度。
- 同一隔離副本 `output/speaking-local-completeness-20261006`／`codex/speaking-local-completeness`，承接 `ec90ee7b`。新增 additive migration `20261007025513_speaking_daily_level_and_alphabet_limits.sql`：每日關卡／題目完成表（RLS、FK 索引、service-only），預約時在 Azure 呼叫前檢查上限，完成與預約共用每日 lock；A–Z 使用 v3 完成交易，保存成功每日通關且保留 claim 冪等／既有一次獎勵。一般今日進度只採成功的每日 completion 操作，不把歷史或只有評分、沒有完成的紀錄算成今日通關。
- 新增 `SpeakingReviewPractice.jsx`／SCSS：今日完成或字母次數耗盡轉為純錄音回聽，可切題、聽已核准示範、返回地圖換關；不載入 ASR、不呼叫 Azure、不寫成績／完成／獎勵。學生不能透過回聽跳題通關。入口與家長規則同步更新；修正 foundation／picture 完成提交使用其自身錄音 session，避免與外層 session 不一致。手冊 v3.56、PROJECT_LOGIC 同批更新。
- 驗證：後端 25 項（SQL 14、pronunciation handler 7、Azure helper 3、費用角色 handler 1）及受影響 React 9 套 140 項皆通過；首次舊文字／回呼參數斷言 4 項已按新規則更新並補上入口／回聽保護檢查。focused ESLint、diff check、production build 成功（daily-build.log）；最後純 UI 提示／返回圖示／局部 SCSS 調整以 focused webpack 預覽重編譯驗證，不重跑完整 build。沒有安裝 Deno，因此未宣稱完成 Deno check；TS handler 實際轉譯並執行測試。
- 隔離瀏覽器 320／412／1440px 規則與回聽頁沒有橫向溢出、可切換題目，無模型啟動或送評按鈕；截圖 `output/local-reading-validation/daily-review-412.png` 與報告 daily-review-validation.json、rules-validation.json。屬獨立元件預覽，不代表正式整個遊戲版型或 iPhone Safari 實機驗收。PGlite 為合成資料，Azure 回應替身，未送付費請求。
- 待完成：最新遠端 main 同步／整合 diff、正式 SQL 明確授權、migration → 兩支 Function → main／Cloudflare 發布與真實學生、iPhone／Android、Azure 帳單驗收。原主工作目錄無關草稿未納入。回復策略：保留 additive 表及歷史資料，恢復本批前混合方案程式與預約函式（會移除每日一次／三次限制）；不能只回復前端而保留不相容後端。未執行正式 migration、外部設定或 Push／PR／合併。

### 本機完整度／A–Z Azure 基本評分與費用提醒（2026-10-07，尚未部署）

- 使用者已核准混合方案：一般／拼讀使用本機完整度 100 分制，只有 A–Z 使用現有 Azure S0 基本評分，關閉 prosody；每天共用 10 輪，同輪重試不重扣，取消學生月送評額度。未採 F0／S0 雙資源方案，未更改 Azure 設定或金鑰。
- 同一隔離副本 `output/speaking-local-completeness-20261006`，分支 `codex/speaking-local-completeness`，承接 `f1cac5a9`。後端依已發布題型限制付費音訊僅 A–Z，核對實際 PCM WAV／時長／聲音與既有 round claim，基本評分的未測韻律保存為 null，失敗不寫通關／釋放 claim；其餘文字由正式答案重算。新增 additive migration `20261006155728_speaking_alphabet_basic_cost_tracking.sql`，保留舊資料與身分架構。
- 模型 Cache API 保存必要檔案，申請 best-effort persistent storage，載入後顯示快取是否存在；不是保證任何手機永不重新下載。管理員題庫頁新增手動更新的全站 A–Z 月費估算，NT$1,000／1,500 提醒不阻擋送評；API 重新驗證 admin，學生／老師及偽造前端角色不能讀總額。估算包含新路由失敗／不確定預約，未含切換前／其他 Azure 請求、稅與匯差，以帳單為準。
- 成本情境：40 人、30 天、一般每題 8 秒、A–Z 每天一輪 26 個字母且每字母 3 秒，US$1／小時基本評分與原 US$0.3／小時韻律，假設 NT$32／USD。一般每天 5／10／20 題，全部 Azure + prosody 的同量服務費約 NT$1,636／2,191／3,300；新方案各約 NT$832，省 NT$804／1,359／2,468（49%／62%／75%）。比較相同練習量，未假設舊月額度先阻擋使用；舊每人 3,600 秒月額度下，10／20 題情境原先可能無法全數送評，因此不可當作歷史已付金額或實際已省金額。只比較語音 API，不含 ChatGPT、域名、人力。新方案此情境每人 NT$20.8，但 A–Z 重試／更多輪會增加費用，10 輪上限不保證每人每月低於 NT$50。
- 驗證：SQL 11 項、實際 pronunciation handler 6 項、Azure helper 3 項、費用角色 handler 1 項及 React 38 項，共 59 項通過；focused ESLint、Worker syntax、diff check、production build 成功（output/local-reading-validation/output-hybrid-build.log）。PGlite 使用隔離合成資料，供應商回應為替身；未呼叫付費 Azure。320／412／1440px 費用提醒無溢出，報告 cost-visual-validation.json；每日十輪規則沿用前批同寬度驗證。最後補上提醒按鈕最小 44px 為 UI-only，局部預覽重新編譯與檢查通過，不重跑昂貴 build／全套測試。
- 模型快取實測通過：乾淨桌面瀏覽器首次有 7 個模型資源請求；重新開頁並阻擋模型主機後，模型請求 0，仍成功準備。報告 cache-validation.json；瀏覽器引擎／WASM 資源及網站網路需求不等於模型下載。初次沙盒禁止 CDN 網路，經隔離公開模型下載驗證後完成，未傳錄音。
- 尚未完成：實機 Safari／Android、兒童 A–Z 真實 Azure 品質、正式登入後記錄／獎勵／Azure 帳單。GitHub fetch 在目前執行環境受連線及安全目錄限制，尚未核對最新遠端 main；發布前仍須同步並檢查差異。
- 正式 migration、兩支 Function、Push／PR／合併及 Cloudflare 發布均未執行。依 AGENTS §13–14，待本批正式 SQL／核心學習流程發布明確授權；發布依序 migration → pronunciation-coach／speaking-challenge → main 前端 → 正式驗收。回復可以保留 additive 表／歷史資料並恢復上一份程式，但舊版會恢復全部 Azure 付費，須明確選擇恢復付費或暫停入口。原主工作目錄無關草稿未納入。

### 每日十輪與 A–Z 成本評估（2026-10-06，尚未部署）

- 承接 `17b3e04a`，同分支／副本；使用者改為保留每天 10 輪、移除學生每月送評額度。新增 additive migration `20261006154419_speaking_ten_daily_rounds.sql`，保留鎖定、題目歸屬與同輪去重，只把每日值 5 改為 10。catalog 不再查舊付費月額度，規則卡只顯示輪數並保留單段 12／25 秒與安全限流。
- 使用者詢問 A–Z 免費用完接付費可行性與費用；僅此題型考慮 Azure，其他題維持本機。Azure 設定與路由未改，正式 SQL／Function／前端未部署。原模型快取已啟用；跨重新開頁快取驗收及提示改善仍待處理。
- 官方 Retail Prices API 於本批核對 southeastasia：Azure Speech S1 Speech To Text 每音訊小時 US$1（資源定價層仍稱 S0），enhanced feature US$0.3／小時。原 Azure 程式開啟 Prosody 加購，A–Z 建議關閉。以匯率 NT$32／USD 作預算假設，40 人、30 天、26 字母／輪、每字母 3 秒、每日一輪，全部付費 NT$832／月；兩輪 NT$1,664；十輪 NT$8,320。兩資源先 F0 五小時再 S0 可最多少 NT$160；並行限制與重試會影響實際用量，S0 不應直接扣五小時。
- 本批驗證結果見下方補充；未重跑無關全套測試，原 production build 證據沿用，本批局部 UI 編譯與 SQL 隔離執行另外驗證。A–Z 付費整合、跨頁模型快取、正式學生／手機驗收仍未完成。
- 驗證補充：PGlite SQL 10 項與真實 handler 隔離 4 項、規則卡 React 4 項，共 18 項通過；focused ESLint、SCSS／webpack 預覽編譯、diff check 通過。規則卡 Chrome 引擎 320／412／1440px 無橫向溢出，10 個輪數標記且沒有月額度顯示，報告 output/local-reading-validation/rules-validation.json。

### 口說本機朗讀完整度（2026-10-06，整合草稿／尚未部署）

- 使用者回報獨立測試版成功，要求整合口說大挑戰，最後選擇 100 分制。分支 `codex/speaking-local-completeness`，基準 main `dc866e7a`，獨立副本 `output/speaking-local-completeness-20261006`；原工作目錄未提交修改保留。
- 一般與 A–Z 錄音接入本機相容 SIMD／scalar Worker；只送辨識文字與題目／回合資料，後端按正式答案計算完整度，舊 multipart 請求拒絕並要求更新，不再呼叫 Azure。結果用「朗讀完整度 N 分」，顯示 4 秒後交回通關流程。一般題保留既有手動送評；本批不改全部題型的導航操作。
- 新增 migration `20261006150733_speaking_local_completeness.sql`：發音維度可為 null，新增來源欄位、獨立本機請求表及限流 RPC；保留舊資料、每日五輪及 A–Z／獎勵交易。一般題完成也須同回合有效後端紀錄。手機文字不具真人朗讀證明，已明記風險。
- 隔離驗證：完整度／既有授權與流程 17 項、實際 Edge handler（替身資料庫／禁止供應商網路）4 項、PGlite SQL 10 項通過。React 元件／服務及瀏覽器結果記於同副本 output/local-reading-validation；production build 已成功，無套件或 lockfile 更動。非全套測試，聚焦錄音、評分與儲存。
- 正式 migration、兩支 Edge Function、Git 合併與 Cloudflare 發布均未執行。依 AGENTS §13–14，待本批正式資料變更明確同意後才執行。發布顺序：migration → pronunciation-coach／speaking-challenge → main 前端 → 正式驗收；舊頁需重整。可保留新增表／舊紀錄回復程式，但會恢復原 Azure 路徑，必須由擁有者選擇恢復付費或暫停入口，不能偷偷使用付費備援。
- 尚未驗證：新整合版的實機 iPhone／Android、兒童聲音／單字母辨識品質、正式登入後紀錄與獎勵。先前手機獨立測試成功不等於本批正式整合已驗收。
- 驗收補充：React 元件／服務共 52 項通過（含分數先顯示 4 秒、相容退回、離頁取消、無聲防護）；實際 MediaRecorder → 真正本機 Whisper → 100 分 UI 通過，伺服器評分使用替身，真正 handler 由上列隔離測試驗證。320／412／1440px 無橫向溢出，無 pageerror／錄音 POST。截圖及報告在 output/local-reading-validation，完整 build 成功後另以 targeted tests／preview 編譯驗證結果出現後停止等待提示的小調整。

### 口說關卡頂部精簡（2026-10-06，已正式部署／實際畫面待驗收）

- `codex/speaking-session-compact-top` 從最新 main `a624df35` 開始，沿用既有工作樹。依使用者截圖移除教材名稱／口說練習標題／泛用說明的大型區塊，保留下方關卡返回、標題、題數及進度。
- SpeakingLessonPreparation 僅在既有明確來源與教材權限確認有對應音檔時，呈現精簡「先聽本關教材」入口；無可用對應音檔時不渲染空白區塊。錄音／準備／評分忙碌狀態仍不允許跳去聽力，模式與指定音檔回程不變。
- 範圍：SpeakingLessonPreparation.jsx／既有測試、SpeakingAdventureSession.scss、優化文件／手冊／本狀態文件。錄音、AI評分、提示計入、題目內容、獎勵、權限與後端未改。關卡工具列、步驟提示與重複說明的後續精簡僅列為建議，尚未實作。
- SpeakingLessonPreparation局部測試4項、focused ESLint、SCSS／3015開發編譯、diff check與require-pushed preflight通過；只驗證受影響的既有聽力準備契約，不跑無關全套或重複production build。瀏覽器saved permissions再次拒絕正式網址存取，未繞過限制；實際桌面／412px／iPhone與真實錄音驗收待補。回復可revert本批前端修正，無資料變更。
- PR #431 已合併 main `a039a35233381ea7cdf0d6ed1a8275b6dee5f953`；Cloudflare production build `0033f38f-3ffa-44b9-84eb-cced6b605684` completed／success（2026-10-06 09:51:57 UTC），check `112210500821`，Worker version `84530e25-a1f0-4f27-aae1-bdfa27d1b523`。純Markdown補發布紀錄不再觸發前端建置。下一步重整口說關卡確認大型標題區已移除，後續優先縮小三步驟提示、補模式標記與處理長關卡名稱，未開始其他功能。

### iPhone 底部導覽安全留白修正（2026-10-06，已正式部署／實機待驗收）

- 分支 `codex/iphone-bottom-navigation-clearance` 從最新 main `5a30ffda` 開始，沿用學生介面工作樹，原主目錄修改保留。
- 使用者提供 iPhone 截圖：底部導覽貼近下緣。確認 StudentAdventureNavigation.scss 較晚載入的 `padding: 5px` 覆蓋 standalone 安全留白；於同檔最後恢復 `24px + env(safe-area-inset-bottom)` 底部留白與橫向間距，白色背景延伸至系統手勢區，四個按鈕上移。
- 一般手機／平板瀏覽模式底部距離由12px增加到20px，仍加 safe area；standalone 播放器同步使用76px加導覽位移，留出間隔。頁面、播放器及作業浮動入口沿用共用位移，桌面不變。
- 範圍僅 StudentNavbar.scss、StudentAdventureNavigation.scss 與手冊／狀態文件；不修改 viewport、導覽行為、帳號權限或學習寫入。兩份SCSS編譯、3015開發編譯、diff check與require-pushed preflight通過；CSS低風險修正不跑全套測試或重複本機 production build，正式 build 交由 Cloudflare。瀏覽器 saved permissions 限制再次拒絕正式網址存取，未繞過限制；iPhone Safari／加入主畫面實機及播放器重疊驗收待補。回復可 revert 本批前端修正，無資料變更。
- PR #429 已合併 main `5e52f262d1e32cd60ece350c2820b3eebd956d05`；Cloudflare production build `0dcf99b5-50e8-4f94-b9bc-ee7d1780b9a2` completed／success（2026-10-06 09:38:47 UTC），最新 check `112205588651`，Worker version `f1fed6d0-d07b-4e44-8c60-0f941fdece5c`。純文件發布紀錄不另觸發前端建置。下一步使用iPhone重整正式站，加入主畫面版本關閉後重開，補按鈕與滑動橫條距離、播放器及頁尾實際驗收。

### 累積學生介面正式發布（2026-10-06，已正式部署／畫面待驗收）

- 使用者明確要求將本對話目前全部累積修改推送正式站。沿用 PR #425，將角色成長／獎品目標及圖片界線、第一至三批操作入口、家長週報摘要、學生冒險導覽、教材與聽力互動介面合併至 main `0f08dbd2d9df6fa86b25da6d1ede1ff5944c5095`（2026-10-06 08:52:03 UTC）。整合前 main `99d3c540`，功能 checkpoint `2c9775cf`；共35個檔案。
- 發布整合驗證：最新品牌 main 上的 Navbar、Rewards、StudentSettings、WeeklyReport、StudentLearningHome 5 suites／57 tests 通過；沿用已通過的聽力與播放器5份測試33項。各批 focused ESLint、SCSS、開發編譯、diff check 及 require-pushed preflight 通過，合併前功能工作樹乾淨。沒有新增 migration／Function／Secret／權限／付款／核心學習寫入，正式 production build 由 Cloudflare 執行，未重跑無關全套或重複本機 build。
- Cloudflare production build `a7c78547-67ed-462d-a90e-59c46308b633` 已成功，最新 GitHub check run `112189116226` 為 completed／success、head_sha 精確對應 `0f08dbd2`，完成時間2026-10-06 08:55:35 UTC；Worker version `20dc13c7-6f95-44b4-84ae-81a68df5adbe`。平台另新增完成檢查，同 build 的舊 check `112187810646` 仍停在 in_progress；以 commit 最新 check-runs 判定，沒有重複觸發正式建置。只從 main 發布；Netlify 歷史結果不作正式依據。
- 正式網址瀏覽器驗收再次被 saved browser permissions 限制拒絕，未繞過限制。實際登入後桌面／412px／平板、iPhone Safari、播放器／字幕／有效計入、角色儲存／真實兌換、週報分享／列印及背景鎖定尚未驗證，不能回報線上完整驗收通過。可回復方式為 revert PR #425 的前端 merge，無資料遷移。
- 下方各批「本機／尚未部署」為合併前歷史紀錄；本次正式發布狀態以本節為準。手冊v3.51與發布文件由純Markdown PR #428同步，不觸發另一個正式前端建置。原主工作目錄無關草稿及其他既有 PR 未納入，不開始下一個功能，先補這批線上畫面驗收。

### 教材與聽力互動介面（2026-10-06，本機／尚未部署）

- 分支 `codex/listening-learning-ui` 承接學生導覽 checkpoint `e95e2653`；已 fetch 並合併最新 main `99d3c540` 為基準 `14ec6f7e`。保留正式品牌更新與所有先前本機批次，原主工作目錄草稿未動。
- 聽力列表改成緊湊任務卡，完整音檔名稱／頁碼／教材、黃色播放／暫停文字按鈕、既有熟練進度及已暫停／正在聆聽狀態。音檔缺網址停用播放；不截斷題目／曲名，不更改教材順序或指定音檔 queue。
- 桌面左清單右目前學習區，800px 以下單欄；手機說明預設收合。播放器主操作至少44px、播放鍵48px，操作名稱改中文；沿用固定位置、導覽／safe area 與頁底預留，不新增播放器。
- 紀錄讀取失敗明示未知與重新讀取，不填零進度；既有 progress event 只增加 presentation metadata `listen_counted`，須 recordTrackPlay 明確 `counted === true` 才顯示本次有效聆聽成功。提示保留當次確認次數，可收起；下一步只定位清單或返回原作業／口說模式，不自動播放、寄送或產生獎勵。
- 相關檔案：Playlist.jsx／test、MusicCard.jsx／test、ListeningLearningPanel.jsx、ListeningLearning.scss、MusicPlayer.jsx／visibility.test、PROJECT_LOGIC.md、網站使用手冊、網站優化.md與本文件。無 migration、API、權限、聆聽提交／計算、反掛機、字幕資格或正式設定變更。
- 驗證：5份局部測試共33項通過（首輪32項；提示快照／老師預覽追補後只重跑Playlist的11項），focused ESLint、SCSS、3015開發編譯與diff檢查通過。不跑無關全套或 production build：本批只影響前端呈現、只讀重試與完成提示事件，核心寫入契約維持，已跑原覆蓋率／可見性／口說播放器防護測試。
- Chrome 本機 saved permissions 仍無法驗證；未繞過限制。實際登入學生／老師畫面、412px／768px／桌面、真實播放／上下首／有效計入／字幕、R2 Range、鍵盤焦點、重疊與 iPhone Safari 尚待驗收，保持本機預覽、尚未發布。下一步於3015從「教材」選一冊查看，補畫面驗收後再安排發布。

### 學生冒險導覽一致性（2026-10-06，本機／尚未部署）

- 分支 `codex/student-adventure-navigation`，沿用工作樹並承接第四批 A checkpoint `c3dc3103`；已 fetch 確認包含最新 main。原主工作目錄草稿保留。
- 桌面四入口統一為今日學習、我的教材、口說冒險與我的角色，手機／平板維持今日、教材、冒險、我的。以原圖示系統製作有色圖示底座，主要選中狀態採黃色底＋深藍標記；不新增圖片素材。
- 角色下拉與側邊選單整理為角色與獎勵、學習紀錄、帳號與幫助。新桌面角色下拉在路由切換後關閉；教材與冒險仍用原選擇器，原快速登出、通知、教學、客服與權限條件保留。開啟選擇器只加藍框，不改目前頁面的黃色位置標記。
- 樣式維持原 1100px 斷點、底部寬度、播放器／浮動按鈕位移與 safe area；底部按鈕仍至少 54px，關閉選單控制44px。加強鍵盤焦點、長文字換行，桌面角色選單可垂直捲動。
- 修改檔案：StudentNavbar.jsx、StudentAdventureNavigation.scss、MainNavbar.test.jsx、PROJECT_LOGIC.md、本狀態文件、網站使用手冊與網站優化.md。
- 驗證：MainNavbar 局部測試 24 項通過，focused ESLint、樣式編譯、3015 開發編譯與 diff check 通過；未跑全套測試或 production build。本機 3015 預覽沿用；Chrome 再次無法驗證 localhost saved permissions，412px／平板／桌面實際外觀、真實選單鎖捲動／鍵盤焦點、播放器重疊與 iPhone Safari safe area 尚未驗證。未修改權限、API、學習寫入或正式站設定，尚未發布。

### 第四批 A：家長週報摘要與 RWD（2026-10-06，本機／尚未部署）

- 分支 `codex/parent-weekly-summary`，沿用原工作樹，承接第三批與按鈕追補 checkpoint `59415061`；已 fetch 確認包含最新 main。保留原主工作目錄草稿。
- 以本週摘要取代四張獨立數字卡，先呈現有效聆聽、口說新完成、當週／累計通關與既有 next_focus 練習方向。明示練習紀錄不等同成績；零次與缺資料分開，缺少口說欄位不再填成零題。
- 頁首縮小高度；週次切換至少 44px，新增跳到每日圖表與文字摘要的按鈕。完整 family_message 與分享按鈕移出收合區；其他鼓勵／建議保留展開閱讀。手機摘要改為單欄，長文字自然換行；列印隱藏頁內導覽。
- 原週次、學生篩選、圖表／日期、複製、列印、家長 Email 準備與標記流程沿用，不新增生成報告、寄信、學習或獎勵寫入。公開首頁／首次開通與客服狀態屬第四批後續子階段。
- 修改檔案：WeeklyReport.jsx／test、WeeklyReportOverview.jsx、WeeklyReportOverview.scss、PROJECT_LOGIC.md、本狀態文件、網站使用手冊與網站優化.md。
- 驗證：週報 7 項與圖表資料 3 項局部測試通過，focused ESLint、SCSS 編譯、3015 開發編譯與 diff check 通過。補強摘要位置、分享可見、零與缺資料、舊報告、老師學生切換及信箱缺漏；中風險前端呈現／錨點導航，不跑全套測試或 production build。Chrome 仍無法驗證 localhost saved permissions；實際學生／管理員畫面、412px、iPhone Safari、列印 PDF 與真實寄信未驗證，尚未發布。

### 第一至三批操作入口辨識度追補（2026-10-06，本機／尚未部署）

- 分支 `codex/student-growth-rewards`，沿用第三批工作樹。檢查第一批今日學習、導覽、作業、首次設定、週報與會員口說入口；第二批口說總覽、地圖、題目說明、示範／提示、錄音回聽、送評／重試、題目切換；第三批角色設定、成長捷徑與獎品操作。
- 將首頁角色／排行榜／全部作業／無教材權限入口、共用成長卡捷徑、頭像與口說練習說明展開入口、首次設定登出及導覽入口補上底色與外框；保留原有連結與原生 details 語意。補充 hover、按下與鍵盤焦點，手機成長卡捷徑單欄排列。
- 週報工具列／口說入口、會員口說捷徑與角色確認視窗關閉鍵補足至少 44px 高度。作業開始、口說地圖／大關卡、錄音／送評與獎品兌換已有按鈕或卡片造型，維持原操作層級。不改路由、錄音、權限、資料寫入或獎勵。
- 驗證：9 份受影響 SCSS 編譯、StudentLearningHome.jsx focused ESLint 與 diff check 通過。本批為樣式及 JSX class 調整，不重跑既有功能測試、全套測試或 production build。Chrome 再次無法驗證 localhost saved permissions，實際桌面／412px 與 iPhone Safari 未驗證；仍供本機審閱，尚未發布。
- 本機預覽：3000 已有其他伺服器占用，保留其程序；以本工作樹執行 `npm start` 於 `http://localhost:3015/student/dashboard`，development webpack 編譯成功並保持運行。此為完整程式預覽，仍未驗證登入後渲染與真實資料流程。
- 修改檔案：StudentLearningHome.jsx；StudentLearningHome.scss、StudentSettings.scss、SpeakingLearningJourney.scss、TextbookSpeakingChallenge.scss、WeeklyReport.scss、Platform.scss、StudentOnboarding.scss；StudentGrowthCard.scss、StudentNavbar.scss；本狀態文件、網站使用手冊與網站優化.md。

### 第三批角色成長與獎品目標（2026-10-06，本機完成／待視覺驗收）

- 沿用既有隔離工作樹，分支 `codex/student-growth-rewards`，基準最新 main `af0fe0d7`。本批集中「看見進步與近期目標」；原主工作目錄草稿保留。
- StudentGrowthCard 在設定與商城共用等級、累積 XP、後端等級進度、距離下一級及可用／保留 AE Points。讀取中與讀取失敗各自顯示，失敗可重試，缺資料不顯示虛假零點數；不改獎勵計算或寫入。
- 我的設定先呈現成長與學習角色，25 款預設頭像按需展開；保留裁切／最終確認、公開暱稱、生日、家長驗證與推播原流程。商城可切換本次獎品目標，依實際點數／價格顯示差額及進度；目標只存在本次頁面，重新開啟時選庫存中最低點數獎品。
- 兌換繼續走既有確認與後端檢查，更新資料失敗時不能用舊資料申請；成功後重讀後端餘額及兌換紀錄。未修改正式獎品、權限、錄音回饋、API／Function 或資料表。本階段的好友／通知頁精修仍待後續安排。
- 驗證：2 份局部測試共 20 項通過（商城 6、設定 14），focused ESLint、實際 JSX／SCSS 隔離編譯及 diff check 通過。以 mock 驗證目標切換不兌換、讀取失敗／重試、兌換後 XP 保留及角色確認；不重跑無關全套或 production build。
- ignored `output/growth-qa` 提供 `http://localhost:3014/student/settings`／`/student/rewards` 合成資料預覽，所有遠端讀寫被 mock 取代；不是正式資料或完整網站導航驗收。Chrome 工具目前無法確認 localhost 的 saved permissions，已請使用者恢復存取；412／768／1440px 視覺、iPhone Safari、真實兌換未驗證。待視覺驗收後發布，尚未合併／部署。
- 相關檔案：StudentGrowthCard.jsx／scss、StudentSettings.jsx／scss／test、Rewards.jsx／test、StudentRewards.scss、網站使用手冊與網站優化.md。
- 本機視覺追補：使用者回報獎品圖片疑似遮住描述。StudentRewards.scss 將卡片／目標圖固定在各自圖片容器內，使用 contain 完整縮放及 overflow 裁切，排除 Grid 的圖片固有尺寸撐開百分比高度。SCSS 編譯與 diff check 通過；Chrome 本機存取仍受阻，實際桌面／手機重疊需使用者本機確認。此追補尚未部署。

### 彩色圓潤字標 01（2026-10-06，已正式部署）

- 從 main `af0fe0d` 建立 `codex/rounded-rainbow-wordmark`，依使用者核准的 01 範本描繪透明 SVG；共用 Brand 與登入頁桌面／手機統一字形及配色，手機側選單保留既有 AE 縮寫。僅調整字標，頁面配置、登入與導覽行為不變；原工作目錄其他草稿未納入。
- 相關檔案：Brand.jsx、Brand.css、Login.jsx、Login.scss、兩份 alan-english-rounded SVG 與手冊 v3.47。JSX ESLint、SCSS／開發編譯、diff 檢查通過；本機及正式首頁、登入與教材連結頁於 1440／412／320px 各九組畫面無水平溢出、字標載入正常且無 pageerror。手機 Navbar 保持單列、高 66px；正式選單開關及背景捲動鎖定／解除通過，AE 素材另以實際 CSS 隔離確認 44px。截圖與幾何結果存於原工作目錄 output/brand-assets/local-*、production-*。
- PR #426 合併 main `5614eed7`，Cloudflare production build `d3ffc7cc-bd01-4254-92f7-da69bf567f0c` success；正式字標檔名 `alan-english-rounded.ac2421ac33c4a14a14e1e09871b8626e.svg`。本機原 checkout 已同步這六份程式／素材，其他草稿保留。後續僅補充 Markdown 驗收紀錄，不觸發第二次前端建置。
- 局部視覺修改不跑 npm test、全套測試或本機 production build；由 Cloudflare main 自動建置驗證正式產物。iPhone Safari 實機及登入後真實帳號頁尚未驗證。

### 第二批口說學習循環與地圖風格大關卡列表（2026-10-06，已正式部署）

- PR #423 於 2026-10-06 合併至 main，merge commit `349688aa37474e85fe0d14eb7b70bffe7aabb551`；Cloudflare Workers Build check run `112128225782` 成功。包含口說學習循環與此緊湊列表更新。
- SpeakingBookCard 使用各冊地圖 A 段原素材作為 64–80px 小縮圖，六冊配色沿用 getSpeakingBookTheme；木框編號、暖色資訊區與黃色冒險按鈕呼應地圖關卡。桌面／平板雙欄、手機單欄，基本高度 124–128px；399px 以下入口移至資訊下方，長文字自然增高。後四張場景延遲載入。
- 新增最後載入且僅作用於教材總覽的 SpeakingBookCard.scss；關卡數、完成進度、再次／繼續／開始入口、角色與權限維持原契約。不新增圖片、後端或學習資料寫入。
- 正式學生頁已登入驗收：桌面呈現緊湊雙欄，412px 手機單欄、768px 平板雙欄，均無水平溢出；六冊名稱、實際進度與開始／繼續入口正常。未啟動錄音或送評；iPhone Safari、Azure 真實評分與獎勵入帳未驗證。
- 口說學習循環相關 5 份測試 92 項通過，補強 recorder assertions 後同套件 14 項通過；focused ESLint、樣式編譯與 diff 檢查通過。文件後續更新 PR 僅變更 Markdown，不觸發 Workers build。
- 相關檔案：SpeakingBookCard.jsx、SpeakingBookCard.scss、口說練習元件、TextbookSpeakingChallenge.jsx／test、網站使用手冊與網站優化.md。下一步依網站優化計畫進行第三批優先介面改善。

### 第二批口說學習循環（2026-10-06，本機完成／待視覺驗收）

- 沿用第一批工作樹（目前實際路徑 `D:\CodexData\home\worktrees\student-learning-rwd\AlanEnglish`），分支 `codex/speaking-learning-loop`，基準最新 main／`35fe55e1`；原主工作目錄的未提交草稿保留。
- 新增 SpeakingLearningJourney 三步引導；SpeakingPracticeSteps 將操作說明收合、錄音中暫停提示／示範、回饋與重新練習同步步驟。SpeakingPronunciationRecorder 整理最多三個練習字詞、加入可用的結果示範入口及文字狀態，停止按鈕正名為完成錄音。
- TextbookSpeakingChallenge 與 SpeakingAdventureSession 樣式採桌面雙欄／手機單欄一般題目工作區，圖片放大、線索完整換行；SpeakingLessonPreparation 提供模式說明。沒有變更錄音編碼／時間、提交／評分／獎勵／提示契約、後端或正式資料。
- 驗證：5 份相關測試 92 項通過；補強真實 recorder 階段／回聽／重試 assertions 後同套件 14 項再通過。focused ESLint、diff check 及 isolated webpack／SCSS 預覽編譯通過；未跑無關全套或重複 production build。
- 隔離合成資料預覽 `http://localhost:3013/`，可切換簡單／挑戰／朗讀與完整回答／不符／不確定／服務失敗，不呼叫真實麥克風、評分或學習寫入。一次性預覽在 ignored output/speaking-loop-qa，不提交。
- Chrome 工具對正式站及 localhost 均無法確認 saved browser permissions，重試仍失敗；尚未取得手機／桌面截圖或正式站驗收。因此只建立 checkpoint 與草稿 PR，不合併／部署。已請使用者重新啟用 Chrome 網站存取；恢復後驗證 412／768／1440px 與實際題目，完成發布。本機錄音測試為 mock，真實 Azure 評分／iPhone Safari 尚未驗證。

### 第一批兒童學習首頁與 RWD（2026-10-06，已正式發布驗收）

- PR #421 已合併為 `b60bcf01`；Cloudflare production build `dfc872b2-549d-45a0-9d6d-9d13932d8bce` 於 03:36:18 UTC 成功。合併前已整合最新 main `6d94474f`，保留 PR #419 地圖／字母修正；共用口說頁再驗 51 項測試通過。
- 正式學生首頁 1440／412px 驗收通過：真實授權教材、XP、作業狀態可讀；無橫向溢出／破圖。教材搜尋可縮小至指定冊並進入原 Playlist；逾期篩選及指定作業定位成功，手機任務完整位於固定導覽上方。側欄背景鎖定／關閉還原、口說規則收合與展開、週報／會員口說入口均正常，驗收分頁無 console error。
- 正式畫面證據 `learning-home-production-desktop.jpg`、`learning-home-production-mobile.jpg` 已存本對話附件目錄；使用提供的測試帳號，未啟動播放／錄音／送評。此批已完成前端發布，iPhone Safari 實機及學習寫入端到端仍未驗證。

- 分支 `codex/student-learning-rwd`，獨立工作樹 `C:\Users\user\.codex\worktrees\student-learning-rwd\AlanEnglish`，基準 `origin/main`／`37d08e8f`。保留原工作目錄未提交變更及最新六冊口說地圖。
- 完成今日學習首頁、真實 XP 成長卡、可搜尋／分類教材書架、V1／V2 任務狀態與指定任務定位；調整桌面與手機導覽、作業頁資訊密度、口說用量說明收合、週報與會員口說入口一致性。
- 相關檔案：StudentLearningHome、studentLearning、StudentNavbar、StudentAssignments、RoleHomeRedirect、StudentOnboarding、TextbookSpeakingChallenge、WeeklyReport、MembershipCenter 及相應測試／樣式；完整方向見根目錄 `網站優化.md`。本批無 migration、Edge Function、Secret、權限契約或學習寫入變更。
- 驗證：8 份相關測試共 97 項已通過（修正預期後針對失敗套件重測）；focused ESLint、開發編譯、diff 檢查通過。隔離預覽使用實際元件與合成資料，412／768／1440px 無橫向溢出；搜尋、分類、任務定位、手機選單捲動鎖定、無作業權限與資料失敗狀態已驗證。
- 本機 localhost:3011 Firebase 登入遭 referrer 限制，因此上述視覺證據不是正式登入端到端驗證；未更改 Firebase 設定。iPhone Safari、真實錄音／有效播放／獎勵寫入未驗證。未跑無關全套與本機 production build，正式建置交由 Cloudflare。
- 下一步：以既有口說結果深化「聽示範、練習、具體回饋、再試一次」循環；iPhone Safari 由實機補驗。新增資料／評分／獎勵改動應另立階段，本批沒有未部署應用程式差異。
地圖分布／接縫與 A–Z 字型修正（2026-10-06，已正式發布）：

- PR #419合併main為328bb804；Cloudflare build bcb03833-4620-4dbf-86c4-8e2c6e9b8bb9於03:09:54 UTC成功。
- 正式學生六冊412／1440px共12組：25／35／36／30／35／33關，無破圖與橫向溢出；關卡中心與SVG描線最大偏差0.013世界單位，最長／最短相鄰路程比1.025～1.075。已確認新版接縫遮罩及五張v2圖片載入。證據output/segmented-map/production-fix-report.json、production-fix-book{1..6}-{412,1440}.png。
- 正式A–Z準備頁320／375／412／768／1440px全26組無字卡或頁面溢出，Arial字型及手機四欄生效；摘要開啟及進入準備頁成功。截圖production-fix-alphabet-412.png、報告production-alphabet-fix-report.json。未啟動錄音、送評或修改通關紀錄；實體iPhone Safari仍需使用者檢視。

- 基準 main 37d08e8f，分支 codex/map-spacing-alphabet-fix；只改前端地圖與字母樣式，不變更評分、額度、權限或學習紀錄。
- 捨棄每張四個固定錨點的跳位方式；改沿全道路弧長分配，利用路面周界淨空避開急彎，整體最佳化相鄰間距。保留木框直徑80／道路120及起終點留白。六冊25／30／33／35／36／50／101關納入間距回歸。
- 場景改用沿低細節造景的 SVG alpha 接縫與路面漸變，減少整條橫向淡化的樹木重影。內建 imagegen 修正雪地B道路端點，以及天空／魔法A、B上方的天空斷層；五張v2 WebP維持1536×1024、未升頻。提示詞與來源見UNIFIED-SEAMS-V2.md；原始v1保留。
- A–Z 表與作答字母使用Arial／Helvetica標準印刷字型；手機四欄及依容器縮放，320／375／412／768／1440px全26組沒有文字溢出。
- 前端相關103項先前批次通過；最後素材／接縫更新後重驗路線與元件28項通過。ESLint、SCSS預覽編譯與diff檢查通過；不跑無關全套測試，正式production build已由Cloudflare完成。實體iPhone Safari／錄音評分本批未驗。

六冊整幅寬景正式發布完成（2026-10-06）：

- 最終正式應用版本 a8f531ac（PR #417），Cloudflare build 931de7c3-aa4e-447e-902b-c2ce6bebf188 於01:48:13 UTC成功。PR #416主發布與#417驗收hotfix均已合併main；只有兩次有程式修改的production build。
- 登入學生正式站六冊在412px／1440px驗證：實際關卡數25／35／36／30／35／33，近視野素材皆1536×1024且無破圖、橫向溢出；手機實際內容404px、整圖1212px，比例精確1:3；第一關底部約735px、固定目標卡頂部747px，不再重疊。桌面中央500px、整圖1500px。
- 學生目前目標可開啟正式關卡摘要並關閉；未啟動錄音／送評／通關，未修改學習資料。證據output/segmented-map/production-mobile-final.json、production-desktop-final.json及production-book6-412.png。本批78項整合／元件／路線測試與hotfix 15項路線測試、focused lint、diff檢查完成；未跑無關全套，正式build由Cloudflare完成。
- 正式網址 https://alanenglish.com.tw/student/speaking-challenges 。使用者下一步在iPhone Safari實機檢視畫質；圖片仍非原生4K。下方「待部署」為此前發布準備過程，本批目前無未部署應用程式變更。

- PR #416 已合併為 0b7dbfff；Cloudflare build d22084ee-1449-480b-ac39-56786b400af7 於01:36 UTC成功。學生正式目錄六冊可讀，Workbook 1已載入新版1536×1024素材及25個真實關卡，目標摘要可開啟。
- 正式412px頁面存在8px捲軸，容器404px但背景以300vw計算為1236px，產生小幅定位偏差；本機fixture未出現此捲軸。hotfix改為依父容器300%計算；起點沿原路移到y680的安全位置，留下320世界單位底部空間，避免固定目標卡遮住第一關。正式問題優先修正，尚待第二次部署驗收。
- 補驗：12個起點圓周128點全通過、15項路線測試通過；另外加入375／412／1440px六冊具8px捲軸的版面驗證。本批只改CSS尺寸與起點定位，未變更素材／資料契約。

- 分支 codex/segmented-speaking-map，基準main 9777d155已fetch核對，無落後。使用者核准森林整幅图並要求其餘五冊套用、推送部署，先在手機看現有畫質；原生4K不再是本批發布前置條件。
- 新增其他五冊A/B共10張WebP、全冊trace與asset registry；預設路由全面啟用同幅寬圖。手機裁切中央、桌面展開左右，無獨立側景層。保留木框／純色按鈕、由下往上、實際題庫及既有模式流程；雪地無企鵝。
- 素材1536×1024，未升頻。新增10張共2,587,032 bytes，加森林合計3,191,704 bytes；只載目前冊別兩個URL並逐段掛載。完整提示詞／來源UNIFIED-BOOKS-V1.md。新40個錨點周界128點取樣通過，最小相鄰距離194.06單位，關卡半徑40。
- 本機Edge Chromium六冊412／1440px，加森林768／1920px共14組：無破圖、溢出或pageerror；中央／整圖比例1:3、木框直徑65.9／80／102.4px、摘要點擊與Escape正常。截圖output/segmented-map/unified-{book}-{width}.png、接縫圖及all-wide-browser-report.json。
- 相關元件／路線／正式目錄整合78項測試通過；第一次指令多列不存在的SpeakingBookCard.test.jsx造成命令失敗，移除錯誤路徑後重新執行。focused ESLint、preview SCSS/bundle及diff check通過。Cloudflare負責唯一正式production build，本機不重跑全套／完整build。
- 待完成Push／PR／合併／Cloudflare production及正式站驗收。內建瀏覽器已由使用者重新登入，接著驗證真實關卡畫面。iPhone Safari實機畫質交由使用者確認，未操作錄音、評分或學習資料。

森林整幅寬圖樣板（2026-10-06，本機待審）：

- 基準 `6511c376`，同一分支。使用者認為左右漸層側景仍不自然，要求地圖道路保持中央、電腦展現寬景、手機裁切兩側。本批先完成森林A/B兩張完整寬圖，左右不再疊加／淡化獨立素材；上下仍沿用100單位重疊與逐段載入，50關13段。
- `SegmentedSpeakingMap.jsx`／SCSS 新增整幅圖層；`speakingCartoonMap.js`加入預設關閉的unifiedForest選項及新描線JSON。只有本機preview的Workbook 1啟用，其他五冊及正式入口保留原配置。木框圓牌沿新路面安全位置分布，半徑41周界每點128取樣通過，避開窄彎；8個錨點，A/B最小間距207.5／199.1單位。
- 新WebP原生1536×1024，共604,672 bytes，未升頻、仍非原生4K。內建imagegen來源與完整提示詞存 `src/components/assets/speaking-map/UNIFIED-FOREST-V1.md`。手機同圖裁切；1920px桌面中央640px、按鈕約102px，412px中央412px、按鈕約66px。
- 22項相關元件／路線測試通過；SCSS與preview bundle、focused lint、diff check驗證。Edge Chromium 412／768／1440／1920px無破圖／溢出／pageerror，整幅層寬正好為中央3倍、無獨立側景層；摘要點擊與Escape通過。截圖 `output/segmented-map/unified-*.png`、報告 `unified-browser-report.json`。本機server已恢復3003。
- 本機審核 `http://127.0.0.1:3003/?book=1&levels=50`，不寫學習資料，未推送／部署。純本機視覺樣板不跑全套或production build；iPhone Safari實機／真實題庫流程未驗。下一步為使用者審核寬圖與手機裁切，再處理其他主題；原生4K發布条件仍未達成。

六冊大螢幕側景精簡（2026-10-05，本機完成，未部署）：

- 基準 `428bec61`，分支 `codex/segmented-speaking-map`。六冊側景改為大片地面加少量樹木、花草，移除池塘／建築等重複焦點；只降低側景飽和度與對比並擴大外緣漸層，中央素材／SVG／關卡座標未改。registry、SCSS、六張V2 WebP及來源提示詞 `SIDE-SCENERY-V2.md`；V1保留可回復。
- 原生1536×1024，不升頻；六張共343,626 bytes，比V1減少68.9%。700px以下仍不掛載／下載側景，寬螢幕只載目前冊別一張並重用。中央500px、圓牌80px；412px手機圓牌約65.9px。
- SCSS／實際元件preview bundle、diff check通過。Edge Chromium 412／768／1024／1440／1920px共10組檢查通過，1440包含六冊；無溢出／破圖／pageerror，手機0側景請求、寬螢幕1個，平板旋轉正常。已目視六冊桌面、平板、超寬及森林接縫；截圖 `output/segmented-map/calm-*.png`、報告 `calm-browser-report.json`。
- 純素材與CSS修改，不跑全套測試或production build。審核入口 `http://127.0.0.1:3003/?book=1&levels=50`；僅本機示範資料，未推送／部署，iPhone Safari實機未驗。下一步為使用者視覺審核；原生4K正式發布條件仍未達成。

取消可變彎道樣板，恢復核准卡通地圖（2026-10-05，本機）：

- 使用者認為可變彎道樣板太普通，要求換回原本版本。本批撤回 `ba13f553` 的獨立樣板元件、路線計算與兩張素材，回到 `b96cbddd` 的地圖呈現；保留六冊卡通地圖、左右延伸造景、木質關卡及Workbook 4北極狐修正。樣板仍可由Git歷史恢復。
- 本機preview移除responsive分流；舊 `layout=responsive` 網址重新整理也會顯示原版。審核入口 `http://127.0.0.1:3003/?book=1&levels=50`。僅本機回復，未推送／部署。
- 驗證：src與 `b96cbddd` 無差異；preview bundle與diff check通過，412／1440px舊網址確認原版50關、無樣板元件／橫向溢出／pageerror。截圖 `restored-412.png`／`restored-1440.png`。純回復已驗證版本，不重跑全套／production build；未驗iPhone Safari實機。

Workbook 4 動物修正（2026-10-05，本機完成，未部署）：

- 基準 `fdc02ed6`；將 snow A 的企鵝替換為北極狐，snow B 北極熊保留。新 `cartoon-snow-a-v2.webp` 原生887×1774、154,112 bytes；registry 改用新版，來源與完整提示詞記錄於 `ARCTIC-ANIMALS-V2.md`。
- 既有SVG／四個錨點座標不變；圓牌外圈含1單位留白512點、中心線201點的路面色取樣全數通過。412／1440px本機實際畫面已載入新版，無溢出／破圖／pageerror；截圖 `arctic-v2-*.png`。SCSS／preview bundle與diff check通過，純素材修改不跑全套或production build；iPhone Safari實機未驗。
- 使用者詢問道路隨螢幕寬改變；已提出插畫／SVG／關卡共同等比例縮放、加上螢幕高度與3～5關視野限制的方向，本批尚未更改中央寬度，未推送／部署。

中央闖關與左右延伸造景（2026-10-05，本機完成，未部署）：

- 基準 `277cff65`，同一 `codex/segmented-speaking-map` clone；修改 `SegmentedSpeakingMap.jsx`／SCSS、素材 registry 與元件測試，新增六冊側景 WebP 與來源提示詞 `SIDE-SCENERY-V1.md`。中央道路／SVG／關卡座標完全沿用，桌面中央500px、圓牌80px；700px以上加入1500px寬側景，較窄平板裁切兩侧、超寬螢幕外側淡入主題底色。
- 側景原生1536×1024、每冊額外145,552～230,632 bytes（約142～225KiB），不升頻且非原生4K。共1,104,610 bytes；只載目前冊別一張並重用、近視野分段掛載。手機不掛載側景img；縮放跨斷點會卸載／恢復側景。
- 20項元件／路線 targeted tests、相關ESLint、SCSS與實際元件preview bundle、git diff check通過；不跑全套或production build，因本批為本機限定視覺與響應載入調整。
- Edge Chromium本機412／768／1024／1440／1920px通過：中央尺寸／按鈕尺寸不變、無橫向溢出／破圖／pageerror。1440六冊各驗一次；手機側景請求0，寬螢幕各冊1，平板轉窄再轉橫向正常。摘要開關沿用既有流程並驗證。截圖與報告 `output/segmented-map/scenery-*.png`、`scenery-browser-report.json`；側景以邊緣漸層銜接，屬本機視覺待審版本。
- 本機審核 `http://127.0.0.1:3003/?book=1&levels=50`，返回可選六冊。未推送／部署；未驗iPhone Safari實機、正式登入／錄音／獎勵，未改後端。下一步為使用者審核左右延伸畫面；原生4K發布條件仍未達成。

原生4K發布條件核對（2026-10-05，尚未達成）：

- 使用者已核准六冊畫風，授權「提升為原生4K以上後正式發布」。目前核准版本為 `0e02e0f6`；未以放大圖片冒充原生4K，未推送／部署。
- 內建 imagegen 以森林A為參考，明確要求4096×8192原生重繪；實際PNG metadata仍為887×1774。試驗檔 `exec-4f22d808-3704-4038-b328-9d230bb71a80.png` 不替換已核准素材。證據與提示詞存於 `output/segmented-map/native4k-probe.json`。
- 目前工具無可指定解析度的參數，這次輸出未達條件。已請使用者選擇先確認其他原生4K工具及費用，或提供高解析素材；切換額外API遵守 imagegen 技能明確授權要求。程式與既有素材保持核准版本。

六冊兒童卡通完整地圖（2026-10-05，本機完成，未部署）：

- 基準 `660a58a2`，分支 `codex/segmented-speaking-map`；沿用既有 `output/alphabet-recording-fix-20261003` clone，主工作區保持原狀。使用者核准可愛卡通方向後，將完整各冊地圖改為森林／海島／糖果／雪地／天空／魔法火山六主題；列表卡片同步主題名稱與配色。
- 新 `speakingCartoonMap.js`、`speakingCartoonTraces.json`、`speakingCartoonAssets.js`、`SpeakingBookCard.jsx` 與12張 WebP；共享 `SegmentedSpeakingMap` 延用木框、灰／黃／亮綠純色內層與 lazy loading；`TextbookSpeakingChallenge` 接到真實 catalog 的前端配置，沒有新增遠端關卡。來源／提示詞見 `src/components/assets/speaking-map/CARTOON-THEMES-V1.md`。
- 每冊兩張造景交替重用，依題庫數延長，50 關13段；原生887×1774、各冊兩圖約252～365KB，總1,916,536 bytes，非4K。逐圖描實際路面，48個候選位置以半徑41世界單位、每圈128點檢查留白，再沿路分配直徑80的圓牌；SVG不疊加可見道路。魔法A的水平草地邊界已另修圖。
- 70項 targeted tests（各冊0～101關邊界／沿路排序與間距、載入／重試、51項既有口說整合）通過；相關ESLint、SCSS與實際元件preview bundle通過。修正終點旗位置後另做端點視覺檢查；不重跑無關全套／production build。
- Edge Chromium headless 412×915／1440×915六冊50關各驗一次：進場完整可見3～4關、按鈕約65.9／80px、無橫向溢出／pageerror／破圖，初始只載附近3個img實例。摘要點擊／Escape已驗，起點旗與第一關、頂部旗與工具列無遮擋。截圖及報告：`output/segmented-map/cartoon-*.png`、`cartoon-browser-report.json`、`cartoon-endpoints.json`。
- 審核入口 `http://127.0.0.1:3003/` 可選六冊；`?book=1&levels=50&tools=1` 可調數量，為示範進度，不寫入資料。iPhone Safari實機、登入後真實catalog／錄音／獎勵尚未驗；本批只做前端本機審核，未Push／部署。下一步為使用者檢視六冊畫風與路線。

8 關兒童卡通地圖 v6（2026-10-05，本機審核，未部署）：

- 基準 `684b4aef`，沿用同一分支；以 v5 實際無 UI 道路畫面為幾何參考，內建 image_gen 重繪圓潤樹木、大頭兔子／松鼠、簡化花朵與營地。路面、自然土邊及橋樑合併於插畫；`paintedRoad` 僅保留隱形 SVG 中心線，移除樣板第二層可見 SVG 道路與橋面。正式 v3 配置未變。
- 新 `pilot-*-v6.webp` 各 887×1774、合計 372,416 bytes，無升頻、非原生 4K。兩段交界過渡縮至40單位，降低樹木雙影；第4關沿同一中心線退後12單位，8顆圓牌外圈各64點共512點的沙路像素取樣全數符合，另已目視檢查。這不等於生成插畫與 SVG 像素完全相同；細節見 `PILOT-V6.md` 的素材／提示詞／限制。
- 共9項路線／元件測試通過，含隱形定位且沒有第二層可見道路；ESLint、preview bundle、diff check 及 412×915／1440×915 實際畫面檢查通過。進場完整顯示5／4關，沒有橫向溢出或 pageerror。僅本機示範，不測錄音／真實獎勵；iPhone Safari 實機未驗，未跑全套／正式 build。
- 審核 `http://127.0.0.1:3003/?levels=8&v=6`。主工作區保持原狀；未 Push／部署，未延伸到50關。下一步為使用者審核畫風與道路融合。

8 關自然彎道與溪橋 v5（2026-10-05，本機審核，未部署）：

- 基準 `7a984ce1`，沿用 `codex/segmented-speaking-map`；僅修改 opt-in 樣板的路線、兩張插畫與共享元件的條件式木橋。取消每排兩關的規則，使用不對稱曲線繞池塘、穿樹林，弧長目標避開急彎與橋頭；木橋取代跨溪土路，沿同一中心線連接兩岸。
- 新 `pilot-meadow-v5.webp`／`pilot-forest-v5.webp` 原生各 887×1774，共 849,792 bytes；保留 v4 素材以供回復，沒有放大或宣稱原生 4K。提示詞與素材來源見 `src/components/assets/speaking-map/PILOT-V5.md`。SVG、關卡、木橋清晰度不受背景點陣尺寸限制。
- 412×915／1440×915 實際元件預覽進場完整顯示 5／4 關，圓牌直徑約 65.91／80px；起點已避開底部目標卡，無橫向溢出與 pageerror。橋樑、池塘、場景過渡已目視檢查；截圖更新於 `output/segmented-map/pilot-start-*`、`pilot-forest-*`。
- 路線／橋面排除及既有 lazy loading 測試、ESLint、preview bundle、diff check 驗證；不跑全套或 production build，因為本批是 opt-in 本機視覺樣板。真實帳號 catalog、iPhone Safari、錄音／獎勵未驗且未修改；未套用全冊、未 Push／部署。下一步為使用者審核同一 `http://127.0.0.1:3003/?levels=8`。

起點至第 8 關視覺精修（2026-10-05，本機樣板，未套用 50 關／未部署）：

- 基準 `b696c768`，同一 `codex/segmented-speaking-map` 分支，主工作區修改保留。本批新 `speakingMapPilot.js`／test；共享 `SegmentedSpeakingMap.jsx`／SCSS 增加 opt-in 樣板素材與材質，原 v3 的 full-book allocator 不修改。
- 樣板共 8 關、4 條横路，每條 2 關，U 型彎道留空；關卡在横路內等距，刻意不宣稱全程弧長等距。兩張獨立地標為蘋果樹池塘／兔子與松樹營地，縮小樹冠範圍以避開路面；地面留白、砂石路面、輕陰影、木紋外框與純色中心。起點旗移到道路左上側避開底部卡片。
- 兩圖各 941×1672，WebP 共 353,844 bytes，未升頻、非原生 4K。素材與生成／編輯提示詞見 `src/components/assets/speaking-map/PILOT-V4.md`。8 關數字、題數及進度均為 fixture，沒有新增正式題庫。
- 7 項 targeted tests（樣板幾何、兩段邊界、原地圖 lazy loading／重試）通過，相關 ESLint、SCSS／preview bundle 編譯、diff check 通過。實際元件 Edge Chromium headless 412×915／1440×915 進場均完整顯示 4 關，圓牌約 65.91／80px，無橫向溢出或 pageerror，摘要點擊與 Escape 關閉已驗收。未跑 full suite／production build，因 opt-in 視覺樣板不發布。
- 審核 `http://127.0.0.1:3003/?levels=8`，`&tools=1` 顯示樣板工具；原 50 關可用 `?levels=50` 比較。`output/segmented-map/pilot-start-412.png`、`pilot-forest-412.png`／1440、`pilot-dialog-412.png` 與 `pilot-report.json` 為實際本機畫面。iPhone Safari、真實帳號 catalog 與錄音未驗；待使用者核准視覺後再延伸其餘關卡，未 Push／部署。

50 關蛇形地圖與自動分布（2026-10-05，本機審核，尚未部署）：

- 延用 `codex/segmented-speaking-map`／`140854bd` 的既有本機 clone，主工作區未提交修改保持原狀。四張新的無道路草地／森林／雪地／火山 WebP 共 1,248,192 bytes、各 887×1774；50 關共 13 個場景實例，素材重用，不是 13 張不同插畫，也不是原生 4K。
- 改為左右往返 U 型連續道路，弧長平均配置，固定 110 路寬／73⅓ 圓牌、上下留白。25／36／50 關依序 7／9／13 段，0／1／2／3／4／5 及 15–101 關邊界有測試。場景低細節交界重疊 170 單位，移除舊疊加河流／桥；同一 SVG 為唯一道路。
- 相關檔案：`SegmentedSpeakingMap.jsx`、對應 SCSS、`segmentedSpeakingMap.js`／test、四張 `serpentine-*-v3.webp`、素材提示詞 `SERPENTINE-V3.md`。68 項 targeted tests（17 路線／載入、51 既有口說整合）及四檔 ESLint 通過；SCSS／元件 preview bundle 編譯、diff 檢查通過。局部前端不執行全套或 production build。
- Edge Chromium headless 使用真正元件與 SCSS 的本機 fixture，在 412×915 與 1440×915 測 25／36／50 關：節點數正確、無橫向溢出、無 pageerror；手機圓牌約 70.25px，桌面 85.27px。進場可見 3–4 關，13 段只載入附近 3 張 img；場景過渡與終點截圖已檢查。
- 本機審核入口 `http://127.0.0.1:3003/?levels=50`，可切換關卡數，為示範進度，不建立 50 筆正式關卡。驗收資料／截圖在 `output/segmented-map/v3-report.json`、`v3-50-412.png`、`v3-50-1440.png`、`v3-seam-412.png`、`v3-summit-412.png`。未驗真實 catalog 登入／iPhone Safari／錄音通關，本批不改後端且未 Push／部署。下一步為使用者視覺審核。

分段連續闖關地圖（2026-10-04，本機審核中，尚未部署）：

- 分支 `codex/segmented-speaking-map`，由 main `9777d155` 建立；主工作區的既有未提交修改保留。本批只修改口說 Workbook 地圖元件、SVG 路徑與關卡定位、WebP 場景及對應測試／文件，未修改口說權限、題庫、評分、額度、獎勵與資料庫。
- 地圖依關卡數延長：25／36／60／100 關採固定道路寬度與固定關卡大小，節點沿路等距；橋面取同一路徑切線，場景分段在附近才載入。起點在下、當前目標進場靠近畫面下方，頂部為工具列留空間。五張原生 1024×1536 場景轉 WebP，總大小約 879 KB，SVG 道路及文字在桌面放大可保持清晰；插畫素材不宣稱原生 4K。
- 本機預覽 `http://127.0.0.1:3003/` 為示範進度，可切換關卡數、查看橋樑及終點，未寫入學生資料。產物位於 `output/segmented-map/`，審核截圖與生成提示詞也在該目錄。目標是待使用者檢視後再決定發布，正式站仍顯示舊地圖。
- 相關檔案：`src/utils/segmentedSpeakingMap.js`、`src/components/Pages/SegmentedSpeakingMap.jsx`、`src/components/Pages/css/SegmentedSpeakingMap.scss`、`src/components/Pages/TextbookSpeakingChallenge.jsx`。目前 targeted 3 套／63 項與相關 ESLint 通過；正式 build、真實 iPhone Safari、登入後實際 catalog 資料及正式站尚未驗收。UI／局部路由捲動變更未執行全套與本機 production build。

口說規則圖解（2026-10-04，已正式部署）：

- 分支 `codex/speaking-rules-visual-guide`，基準 main `8770fa6d`。使用者反映文字難懂，改三步驟圖示、今日可用輪數格子、月剩餘時間條／估算段數；家長小提醒收合為四則說明，沒有新套件或點陣圖片。
- 修改限定 `SpeakingChallengeRules` 元件／SCSS／相關測試、邏輯與手冊 v3.28；後端、額度、權限、資料庫與地圖不改。保留主工作區未提交修改。圖表含文字／ARIA 等值、未知狀態不冒充零。
- React 5 項針對用量／未知／用完／少於 25 秒／展開操作的測試通過（50 項無關測試跳過），ESLint、SCSS 編譯與 diff 通過；實際元件 fixture 驗收 1440×900／412×915，三步驟及每日格子均完整，用量卡桌面兩欄／手機單欄，無橫向溢出。局部 UI 未跑 full suite 或本機 production build，由 Cloudflare main 建置。iPhone Safari 實機未驗收。
- PR #414 合併 main `5798b0f9a3f2a5ae83009a192674a7ca1ce5a93b`；Cloudflare production build `9824e33b-6c0d-4739-80cb-452ab78da649` success，正式 HTTP 200、資產 `main.d3337311.js`。未部署 Function 或 migration。
- 已登入學生正式列表顯示 5 個可用格子、約 285 段錄音、剩 118 分鐘 47 秒／120 分鐘；月條 ARIA 值 7,127 秒，原快照不變。正式 1440px／412×915 驗收兩欄／單欄、三步驟及格子完整、無橫向溢出；家長說明可點開、Enter 收合，Console 無 error。截圖保存於 `output/rules-qa/visual-guide-production-desktop.png` 與 `visual-guide-production-412.png`；未送評或消耗 Azure，iPhone Safari／真實錄音未重測。最後只澄清「同一輪重試不多扣」文案，受影響整合測試再次通過。

大關卡列表規則與用量（2026-10-04，已正式部署）：

- 分支 `codex/speaking-rules-and-usage`，基準 main `d333c5d6`，延用乾淨 clone 並保留主工作區未提交修改。列表常駐用途、每日剩餘輪數、月剩餘送評時間與 25 秒段數估算；展開五步驟規則與重試／提示／用量恢復說明。老師／管理員預覽不顯示配額卡。
- `speaking-challenge` catalog 只新增目前已驗證學生的月用量唯讀快照；既有權限、送評／扣秒數 RPC、獎勵與錄音時限不改，沒有 migration。新增 helper 分頁／台北月份／歷史保守估算，失敗不冒充零使用；前端重載清除旧快照。
- 使用手冊 v3.27 增加固定頁面命名表及範例，素材 S-23-A／B 待製作。React 55 項、Node 用量／權限 17 項、ESLint、Deno strict entry check、SCSS 編譯與 diff 通過。既有 `Set<unknown>` 推斷補上 `Set<number>` 型別，不改判定行為。遠端 Function v48 與 main 唯一既有差異為共享 helper 的 string 型別註記，沒有權限行為差异。
- 本機真實規則元件使用預覽 fixture 驗收 1440×900／412×915，確認兩欄／單欄用量卡、規則展開收合及無橫向溢出；照片 `output/rules-qa/mobile-412.png` 為 fixture，非正式用量。正式發布後核對實際學生月用量。改動範圍局部，未跑無關 full suite；production build 由 Cloudflare main 唯一建置執行，免重跑本機同份 build。iPhone Safari 實機與真實錄音未驗收。
- PR #412 合併 main `73e452b4`；只部署 `speaking-challenge` v49 ACTIVE，原 `verify_jwt=false`／Function 內 Firebase 身分驗證保留，沒有 migration／正式資料異動。Cloudflare production build `074caf04-5045-4f50-9d48-49dfc432e751` success，正式網址 HTTP 200、資產 `main.2dc0fa8a.js`。
- 已登入學生正式列表顯示今日剩 5 輪、月剩 118 分鐘 47 秒、25 秒估算 285 段，与後端正式 7,200 秒上限及既有 73 秒相符；月請求仍 5 筆／73 秒，未呼叫 Azure。規則展開及 Enter 收合通過，1920px 無橫向溢出、Console 無 error。正式 viewport override 未套用，不能宣稱正式 412px；412px 已在本機實際元件驗收，iPhone Safari 仍待實機。正式截图 `output/rules-qa/production-rules.png`。

送評月額度提高（2026-10-04，正式政策已啟用）：

- 分支 `codex/speaking-budget-120-minutes`，基準 main `84a6f4a6`；擁有者明確核准每人 120 分鐘／全站 100 小時。新 additive migration `20261004065744_speaking_audio_budget_120_minutes.sql` 只更新 server-only policy 一筆資料，保留既有送評秒數、回合、通關及獎勵；不改 Function、前端、Azure／Secret。
- PR #410 合併 main `5d54cb77` 後，單獨套用本批 DML，正式 readback 為 7,200／360,000 秒；若政策已被其他批次更動則整筆交易失敗。可把政策改回原上限回復，既有用量不歸零。隔離 PGlite 11 項及 diff 檢查通過，涵蓋新月邊界、已用秒數、每日回合、失敗與權限。只改設定，不改型別／Function／前端，免重跑無關 full suite、lint／本機 production build。
- CLI 正式 dry-run 發現既有遠端歷史版本未在本機目錄，不执行整批 db push 或 repair 舊歷史；本批由 main 單獨執行已驗證的新 DML，再只對齊本批 migration 版本。
- 正式交易內驗證全站／個人已滿拒絕、不新增請求、恢復新政策可預留 25 秒，全部 ROLLBACK；當月仍原 5 筆／73 秒。anon／authenticated 不能更新政策，service_role 可執行 RPC。CLI 只 repair 本批已實際執行的 `20261004065744` 為 applied，MCP 查核版本／名稱相符；舊歷史不更動。
- Cloudflare main build `bd3d70f8-644b-4372-882b-d4bcbfe20f4d` success；build 完成後正式網址 HTTP 200、JS `main.81bfc176.js`，本批未改應用程式，不需重新部署 Edge。沒有呼叫 Azure 或測試學生真實錄音，iPhone Safari 25 秒錄音／完整通關與獎勵仍沿用前批待驗狀態。
- 120 分鐘按官方 East Asia／TWD 含韻律公開費率約 NT$82.76 未稅；每人 NT$100 留緩衝，50 人用滿約 NT$4,137.90 未稅。音訊上限不涵蓋其他服務，也不是帳單金額硬上限。原主工作區未提交修改保留。

錄音時限與月音訊用量（2026-10-04，已正式部署）：

- 分支 `codex/speaking-recording-budget`，基準最新 main `acfe8e3d`；延用既有乾淨 clone，保留原主工作區未提交修改與既有 Azure 恢復驗收紀錄。
- 句子／問答放寬至 25 秒，A–Z／拼讀 12 秒；前端倒數、WAV 轉檔長度與後端題型時限同步。完整 PCM 標頭檢查拒絕偽造短資料長度／額外音訊；1 MiB 傳輸上限保留。
- 新 additive migration `20261003123607_speaking_audio_monthly_budget.sql` 增加秒數帳本、server-only 設定及 v2 atomic reservation。擁有者已同意 PR #408 本批正式 migration／Function／前端測試發布，每人每月 3,600 秒、全站每月 180,000 秒。migration 初始化已填核准上限；Azure 方案與 Secret 未變更。
- 本機隔離 PGlite 9 項通過，含個人／全站邊界、歷史未知長度、月份、失敗保留、每日回合與預留回復、服務角色及未授權拒絕。此單一記憶體資料庫不能代替正式 PostgREST／多連線並行驗收；正式月額度切換仍依重大改動閘門處理。
- React 錄音／A–Z／練習流程／WAV targeted tests 44 項、Node 題型時限／WAV／送評流程／資格測試 13 項與 PGlite 9 項均通過（共 66 項）。ESLint、Node Edge 語法、Deno strict entry／新增 helpers check、production build、diff check 通過。最新 main 原有 2 項 Deno 型別錯誤已以 string 型別註記與經分支驗證的非空斷言修復，不改權限或回合行為。未跑無關全套；無新 CSS／layout，元件測試驗證倒數與用量提示，手機 Safari 真實 25 秒錄音／正式串接尚未驗收。
- PR #408 合併 main `4f89aea6`；正式 migration `20261003123607` 已套用，MCP 自動歷史版本已在確認 SQL／RPC 實際存在後以 CLI repair 對齊儲存庫，未重複執行 SQL。正式 policy 3,600／180,000 秒及 RLS／anon、authenticated 拒絕、service_role 執行權已核對。
- `pronunciation-coach` v30 ACTIVE，Firebase 驗證保留；Cloudflare 唯一 production build `0f47c592-8149-4c62-979d-09d9de0fb393` success，正式載入 `main.81bfc176.js`。原主工作区修改未碰觸。
- 正式 SQL 在 transaction 中驗證 25 秒預留、個人／全站用量拒絕、拒絕不新增紀錄後全部 ROLLBACK；正式當月送評仍為原 5 筆、政策恢復 3,600／180,000。沒有呼叫 Azure 或改學生通關資料。安全 advisor 本表僅 INFO `rls_enabled_no_policy`，為 server-only 明確拒絕前端的預期設計。
- Chrome 已登入學生正式列表、Workbook 1 地圖／摘要／簡單模式載入流程及新版 12／25 秒規則驗證。P.11 第一題正式錄音前畫面顯示「每次最長 25 秒」，無 Console error。桌面無橫向溢出；Chrome viewport override 未套用到指定頁，未以此宣稱 412px 驗收。iPhone Safari 真實 25 秒錄音、完整通關與 XP／AE Points 尚待實機驗收；沒有代替使用者開啟麥克風。
- 擁有者在付費套用前另確認 S0 按量付費；Azure `alanenglish-speech-test` 已由 F0 切換 S0，概觀定價層顯示標準／作用中。未讀取或更換 Secret，未設定金額預算；入口頁未顯示單價，官方費率 API 429，帳單費率未確認。證據 `output/azure-s0-active-20261004.jpg`。下一步：使用者真實錄音後查核新秒數帳本與 Azure 結果，並確認帳戶費率後另設定金額預算。

A–Z 收音修正正式發布（2026-10-03，已部署；真實字母評分已驗證）：

- Azure 恢復後正式驗收（2026-10-03 20:06 台灣時間）：擁有者回報已實測；唯讀查核正式帳本於 12:06:34、12:06:41、12:06:45 UTC 的三筆 `alphabet_round` 均為 `azure / completed`，`error_code` 為空；同時間三筆正式評分結果已保存，具有效分數且 `answer_match = true`。證明本次字母送評、Azure 回傳與結果儲存恢復；尚未驗證整個 26 字母回合通關、XP／AE Points 或句子題。不改訂閱、定價層、Secret、後端或學生資料；本次僅增量記錄驗收證據，未另推送文件。
- iPhone 正式實測（2026-10-03 17:01）：使用者畫面顯示字母 M、錄音已保留、可回聽／重試／重新錄音；唯讀帳本對應 09:01:41.903 UTC 的 `alphabet_round`，09:01:42.159 UTC 結束為 `azure / provider_failed / http_401`。證明請求已進正式後端並呼叫 Azure，但 Azure 拒絕驗證，尚未取得判分或通關。沒有改付款、金鑰或學生資料；下一步核對 Azure 訂閱／Speech 資源啟用狀態及伺服器金鑰／區域對應，恢復後再實測。CUA 先前初始化失敗、沒有 Azure CLI，可查正式帳本但無法直接核對 Azure 帳戶頁面；不以錄音正常宣稱評分已修復。
- 使用者回報手機測試頁錄音正常，明確要求正式站測試本批。分支 `codex/alphabet-recording-retry`，最新 main 仍為 `e12a1b91`，沒有未整合 main 變更；僅發布既有 A–Z 錄音元件、WAV 裁切、重試樣式與相關測試／文件。不包含 ignored 手機測試頁、地圖或其他原工作區草稿。
- 本機原 48 targeted tests／build 已通過；發布前新增舊容器晚到音訊／錯誤隔離防護，受影響 recorder suite 11 tests／ESLint／diff check 通過（本批共 49 個獨立 targeted tests）。正式 production build 交 Cloudflare 執行，不重跑無關全套測試。桌面／412px 合成音與手機使用者收音回聽已完成；真實 Azure 判分／學生通關／iPhone 正式結果待驗。
- 唯讀正式評分帳本最近三天只見一筆 `provider_failed / http_401`，時間 2026-10-02 12:15:36 UTC；目前沒有恢復成功證據。未更改 Azure 訂閱／金鑰或部署後端。回復方式為 revert 本批前端 PR，資料表、題庫、原通關與獎勵契約不變。
- PR #406 合併 main `1827a6ad49eb31678ffe2a612eafd93a7df7a7b8`；Cloudflare production build `d2e12f18-87d9-4da4-bd43-73c987fffa0a` success（2026-10-03 16:51:46 台灣時間）。正式 main `main.90d67efd.js`、口說 `37.ff44d4de.chunk.js` 已確認含保留錄音／重試與前段緩衝。正式 URL HTTP 200；獨立 Edge 桌面 1440×900／412×915 未登入口說路由正確回登入、無橫向溢出／pageerror。CUA 初始化仍失敗，無法讀取原已登入瀏覽器；沒有代用帳密或學生資料，正式已登入 A–Z 画面、iPhone Safari 真實評分／通關仍交使用者驗收，不能以資產或登入頁檢查宣稱已端到端通關。原工作區與 localhost 預覽保留；證據 `output/alphabet-production-assets.json`／`alphabet-production-route-check.json`。

本機修正歷史：A–Z 收音緩衝與原地重試（2026-10-03，後續已由 PR #406 部署）：

- 乾淨副本 `output/alphabet-recording-fix-20261003`，分支 `codex/alphabet-recording-retry`，同步 main `e12a1b91`；原工作區與瀏覽器辨識測試版草稿保留。
- 相關檔案：`AlphabetAutomaticRecorder.jsx`／測試、`audioWav.js`／測試、`TextbookSpeakingChallenge.scss`。自動收音前先建立本機緩衝；轉 WAV 時裁掉等待開頭，保留約 250ms 前段與既有尾端停頓。無聲暫存八秒重建、不送 Azure；保留原逐字母玩法與 12 秒上限。
- 技術失敗原地回聽／手動重試／重新錄音；同一 WAV 不重轉，連點不併發送評；換題／暫停／背景／離開使舊操作失效，回合失效走既有復原。未新增後端、migration 或月額度，未調整句子題時限。
- 驗證完成：4 suites／48 個 targeted tests、相關 ESLint、SCSS 編譯、production build 與 diff check 通過；未跑無關全套測試。Edge 真實 MediaRecorder／Web Audio、實際元件與同一 SCSS 在 1440×900／412×915 的隔離 harness 通過：700ms 合成聲音完整保留（WAV 約 1.69／1.77 秒，含前段與尾端停頓），第一次模擬失敗不自動重送，手動重試沿用相同 WAV、只回報一次；無 Console error／橫向溢出，重試按鈕高 44px。證據 `output/alphabet-qa/retry-1440.png`／`retry-412.png`；harness 不連 Azure、不寫學習紀錄、不作發音準確度證據。真實 iPhone Safari／兒童字母錄音及 Azure 評分仍待驗證。下一步先進行實機驗收，再確認正式發布範圍；本批尚未部署。
- 手機 localhost 預覽（2026-10-03）：依使用者要求，重用既有受 Basic Auth 保護的 localhost:3001 與 `https://dev.alanenglish.com.tw/dev/speaking-browser` Tunnel，沒有變更網域、Secret 或正式服務。替換 ignored 靜態測試資產，舊頁備份於 `output/alphabet-mobile/previous-preview`。新頁使用本批實際 A–Z 元件與真實麥克風，逐字母收音後保留回聽，模擬技術失敗／手動重試；明示不判斷發音、不呼叫 Azure、不寫學習紀錄。1440／412px 合成音瀏覽器檢查回聽、重試、關閉 tracks、26 字母邊界、零外部請求／溢出／Console error 通過；本機與遠端未授權 401，原登入保護仍在。CUA 初始化失敗，未取得帶登入的遠端畫面，iPhone 真實收音仍待使用者測試。本批只更新測試頁，沒有正式部署；原工作區草稿未修改。

口說共用讀取條升級（2026-10-02，正式部署及學生入口驗收完成）：

- 基準 main `03aaa717`，乾淨發布副本分支 `codex/speaking-loading-bar-fill`。只調整 `SpeakingChallengeLoading.scss`：26px 底槽、固定左端逐步填色、等待流動條紋、reduced-motion 靜態 66% 裝飾填色；覆蓋 Workbook／簡單／挑戰／朗讀入口。沒有真實百分比或人工等待，保留原 API、返回、錯誤、權限及獎勵流程。
- SCSS 編譯、Chrome 使用同一份編譯 CSS 的桌面／412px 樣式驗收通過：填色從 88.8px 延伸至 301.8px，左端固定 4px、無 translate；手機無橫向溢出、返回 44px，減少動態效果停止兩個動畫。未跑全套／本機 build，純 SCSS 改動交由 Cloudflare production build；Safari 實機待驗。原 checkout 本機樣式同步，其他草稿保留。
- PR #403／`8eacf052` 合併 main `dd1c0f50`；Cloudflare production build `e113fc21-80bf-4be9-84c4-fd228163c2f5` success（3m 38s）。正式口說 CSS `37.6fdf6a07.chunk.css`；已登入學生桌面 Workbook 3、412×915 Workbook 1 的讀取 DOM 確認 26px、左端 4px、返回 44px、無橫向溢出，隨後成功進入地圖、返回列表，Console 無 error。測試 OS 啟用 reduced-motion，正式條為靜態，正常動態在同一編譯 CSS 的獨立樣式頁驗證；正式截圖捕捉落在讀取前一幀，不作讀取條圖片證據。樣式頁 `output/loading-progress-preview.html` 以真實元件 SSR 及同一 SCSS 呈現。教學影片／Safari 實機未驗；回復可反向套用本批單一 SCSS 差異。

Workbook 入口讀取動畫獨立發布（2026-10-02，正式部署及學生畫面驗收完成）：

- 使用者授權發布本機 `4b807eeb` 的 Workbook 讀取動畫。由最新 main `95405bad` 建立 `codex/workbook-entry-loading-release`，只移植讀取元件、冊別入口與測試；模糊背景沿用正式 WebP，不包含尚在本機審核的延長地圖、道路定位、影片引導或其他草稿。
- 各冊顯示「正在進入 Workbook X 口說大挑戰…」、木框、書本浮動與不定進度帶。catalog 對應路徑避免閃現舊清單；資料完成即進入地圖，等待中可返回，錯誤及晚到回應沿用原處理。保留最新 main 錄音／聽力／通關流程，無 migration、Function、權限或獎勵變動。
- 移植後 51 targeted tests、相關 ESLint、SCSS 編譯、diff check 與 require-pushed release preflight 通過；不重跑全套或本機 production build，正式 build 由 Cloudflare main 執行。PR #401 已合併為 `fef107c1`，Cloudflare build `4c633a9a-827d-4488-8a11-7fc61a61f7d6` 成功（17:42 台灣時間，3m 8s）；正式 JS `main.ab6a3bff.js`、口說 CSS `37.4ead7a16.chunk.css`。Chrome 正式學生桌面 Workbook 3 讀取畫面已捕捉、隨即進入 36 關地圖；412×915 手機 Workbook 1 名稱正確、木框 364×453px、返回按鈕 44px、無橫向溢出、成功進入 25 關地圖並恢復列表導覽，Console 無 error。電腦啟用 reduced-motion，確認依偏好停用動畫；一般偏好動畫規則已編譯，iPhone Safari 實機待驗。正式桌面讀取及手機地圖截圖 `output/workbook-loading-production-desktop.png`／`output/workbook-map-production-mobile.png`；正式教學影片待製作。回復方式為反向套用本批前端差異。

口說關卡連貫體驗第 2–4 項（2026-10-02，正式部署及學生畫面驗收完成）：

- 使用者同意合併關卡視覺、錄音／通關回饋及聽力串接。分支 `codex/speaking-immersive-flow` 從最新 main `1f858ae4` 開始，在既有乾淨發布副本實作，保留原 checkout 與正在審核的延長地圖。
- PR #398 已合併至 main `6742dd0f`；Cloudflare build `68a223bb-a2fc-4c98-8c13-cba7d401de42` success（2026-10-02 15:09:32 台灣時間），正式 bundle `main.e9d81c6f.js`。正式學生驗收發現舊 ImmersiveSpeaking 樣式優先序蓋住部分新外框，立即建立最小 CSS 修正 `codex/speaking-session-style-fix`；修正僅增加關卡範圍 specificity、恢復自然內容高度與手機捲動，不改題目或錄音邏輯。SCSS 編譯通過；修正發布與驗收結果如下。
- CSS 修正 PR #399 已合併至 main `a4c1e712`；Cloudflare build `6ca4e763-2d3f-4e0b-807a-b246f77f35e8` success（2026-10-02 15:18:16 台灣時間）。正式 JS `main.e9d81c6f.js`、CSS `main.d6e3cb67.css`。Chrome 正式學生在 1440×900 與 412×915 確認森林背景、淺色木框、可讀題目／錄音待命、無橫向溢出與 Console error，關卡、聽力返回主要操作均至少 44px。主題 1（題庫 3）挑戰模式只列 P35、60、70、80、90、99、100 共 7 個授權匹配音檔；未自動播放，聽力頁 reload 保留篩選，返回 `/student/speaking-challenges/3?mode=challenge` 正常。P11 未提供可靠音檔對應時不顯示入口。截圖 `speaking-session-production-desktop.jpg`、`speaking-session-production-mobile.jpg`、`speaking-listening-production-mobile.jpg` 存於本次 Codex visualizations。iPhone Safari 實機、真實錄音評分與通關／獎勵仍未驗；等待／儲存／完成、播放離頁暫停與模式保留另有 targeted tests。沒有代學生送出錄音或通關。
- 共用森林色外框、木框淺色題目卡與清楚的藍／黃／綠操作；錄音、音檔準備、評分等待與進度儲存分開呈現，完成動畫顯示既有已解鎖下一關的實際主題。沒有更動評分、錄音上限、提示、完成判定或獎勵契約。
- 聽力僅依已發布關卡的明確 source_pages、相同 book id/code 與既有授權 content-access 音檔頁碼／base_page 比對。無來源、錯冊、跨出頁碼範圍或無音檔時不顯示入口。聽力頁只列本關音檔與播放佇列，返回保留關卡／模式並暫停教材播放；作業頁優先沿用原篩選，不自動播放或寫入完成。無 migration、後端／權限修改。
- 8 suites／109 個獨立 targeted tests 已全部通過（變更後只重跑受影響 suites），相關 ESLint、SCSS 與 dev compiler 通過；新增錄音／準備／評分中的聽力入口限制，A–Z 保留原導聽。獨立 localhost:3002 沒有原埠登入 session，改由上述正式學生驗收完整畫面及聽力往返。不跑全套測試或重複本機 production build，正式 build 由 Cloudflare main 執行。iPhone Safari 實機與真實朗讀通關不以模擬測試替代。回復方式為反向套用本批前端差異。

口說地圖目標獨立發布（2026-10-02，正式部署及學生畫面驗收完成）：

- 使用者核准獨立發布本機 checkpoint `22ebd5aa`。從最新 main `a23546e6` 建立 `codex/speaking-next-goal-release`；僅移植下一個目標、主題摘要與模式進度入口，沿用正式地圖及既有路由／權限。`/links`、延長地圖素材、其他本機修改不在本批。
- 目標沿用既有教材順序與未完成／已解鎖狀態；按目標先開摘要，easy／challenge 依各自紀錄顯示開始、繼續或再練。鎖定關卡不能開始，摘要支援 Escape、焦點返回及背景捲動鎖定。沒有新增獎勵、學習紀錄、API、migration 或 Function 操作。
- 分離後口說主頁、入口元件及既有關卡流程 3 suites／67 targeted tests、四檔 ESLint、SCSS 編譯、diff 與發布前檢查通過；不跑全套測試或重複本機 Production build。PR #396 已合併，功能 main `6cb2b0a8`；Cloudflare production build `2d04f524-f7e5-4db4-8755-6b8e38428ecf` success（2026-10-02 14:26:15 台灣時間），正式 bundle `main.ee05571e.js`。
- Chrome 正式學生在 1440×900 與 412×915 確認 Workbook 1 共 25 關、唯一 A–Z 目標 0／26 題，按目標只開主題摘要；單一／雙模式、P.15 與 P.18～20 鎖定、焦點跳過 disabled、Escape 返回入口與背景捲動還原正常。沒有橫向溢出或 Console error，目標按鈕約 49px 高。正式截圖 `speaking-goal-production-desktop.jpg`、`speaking-goal-production-mobile.jpg`、`speaking-entry-production-mobile.jpg` 已保存於本次 Codex visualizations。部分進度／全部通關以 targeted tests 驗證；iPhone Safari 實機與真實錄音／獎勵未驗。本批沒有錄音或寫入學習資料，回復方式為反向套用本批前端差異。

學生口說前端入口獨立發布（2026-10-02，發布驗收中）：

- 使用者明確核准單獨發布學生路由修正，地圖留本機。從最新 main `251ddf8` 建立 `codex/student-speaking-routes-release`；僅修改 App 三條大挑戰路由與 StudentNavbar 對應入口，保留有效會員／首次登入、Firebase 及已部署後端教材／發音 entitlement，口說教練仍停用。原工作目錄地圖、素材與其他未提交修改完整保留，不進 PR。
- 分離後 ProtectedRoute／MainNavbar 2 suites、28/28 targeted tests 與四檔 ESLint 通過；涵蓋有效學生、會員到期、無發音權限、未登入及老師／管理員。diff 檢查於提交前執行；不重跑全套測試或本機 Production build，正式前端建置由 Cloudflare 的 main build 執行。回復方式為反向套用本批路由／入口差異，無資料庫或 Function 操作。
- PR／Cloudflare production／正式學生桌面與手機驗收待完成；錄音及真實通關獎勵不以入口驗收替代。

正式發布：隱藏入口與家長折線週報（2026-10-02，Cloudflare 部署及管理員週報驗收完成）：

- 獨立發布分支 codex/parent-weekly-report-release，從最新 origin/main 分離 4c8c87b8 與 cf809ac0 的前端修改；本批沒有修改口說開放、地圖、App 路由、Supabase、資料與權限；後續另批口說發布以該節紀錄為準。原 checkout 的口說草稿及未提交修改完整保留。
- 本批包含學生選單／首頁／會員捷徑、每週報告與兩張折線圖、局部測試、產品邏輯及手冊 v3.18。原有複製、列印、寄信與週次切換保留；未來日期及缺資料不冒充零。
- 分離後相關 5 suites／37 targeted tests 全部通過，ESLint 無 error（會員測試有既有 unused import warning），diff 檢查通過；PR #393 已合併，功能 main 為 f0ee9f6d；Cloudflare production build b89316fb-cc6c-4207-a8d0-e4e65d0f48f6 success（2026-10-02 13:39:57 台灣時間），正式 bundle main.0d260e23.js。局部前端不跑全套測試或重複 Production build，正式 build 由 Cloudflare 執行。Chrome 正式管理員以測試學生資料驗證週報：1440×900 與 412×915 無橫向溢出，日期點選／鍵盤、週次切換、未來留白、既有文字摘要與寄信入口正常，Console 無 error。手機日期按鈕最小約 48×72px，正式截圖存於 Codex visualizations 的 parent-weekly-production-desktop.jpg／parent-weekly-production-mobile.jpg。學生端選單／首頁／會員捷徑以分離後 targeted tests 驗證；正式瀏覽器目前為管理員，測試學生登入驗收、iPhone Safari 與實際 PDF 尚待補。回復方式為反向套用本批前端差異，無資料回填／刪除。

學生口說後端開放（2026-10-02，發布驗收中）：

- 使用者明確同意本批直接正式測試，範圍僅 speaking-challenge 與 pronunciation-coach。從最新 main 021e6f72 建立後端專用分支，移除兩個 shared 授權模組的固定學生暫停開關；保留 Firebase 身分、有效發音方案、教材 entitlement、關卡解鎖、評分限額與冪等寫入。沒有 migration、回填、Secret 或前端改動。
- 14/14 專用後端權限與題目輸出測試通過，diff 檢查通過。正式前端入口與本機地圖、週報等並行改動不在本批；本機學生路由補漏、46/46 前端測試與 Production build 已另行完成。
- 部署前正式版本 speaking-challenge v47／pronunciation-coach v28 已唯讀保存；若驗收失敗，回復原暫停授權模組。正式部署與本機已登入學生關卡進入驗收待完成；真實錄音與 XP／AE Points 入帳尚未驗證。

正式發布：口說本機審核 v3.12–v3.16 整批（2026-10-01，部署與工作人員畫面驗收完成）：

- 使用者已核准全部 Push、合併及正式部署；功能分支 `codex/speaking-road-centerline-review`，包含道路中心線／留白、模式載入、返回／完成動畫、錯題重試與提示提醒、照念單一練習、技術失敗直接重試，以及原工作目錄的路牌隱藏／排版。
- `origin/main` 與正式 `speaking-challenge` v46 已核對一致；本批沒有 migration，僅發布一支 Function 與 Cloudflare 前端。既有 Firebase 驗證、教材權限、學生暫停及真實獎勵規則維持；回復方式為上一版前端與 Function，無資料回填或刪除。
- 新增發布前驗證：地圖／主頁及完成動畫 3 suites、50／50 tests 與 ESLint 通過，舊路牌與星數文案斷言已跟隨核准畫面更新；前批 87 前端、12 後端測試及 build 結果仍有效。正式實際學生獎勵待瀏覽器驗收：目前正式登入為管理員 Victor，預覽不發獎勵；學生口說後端仍暫停，不能以管理員預覽 0 XP／0 Points 代替入帳驗證。
- PR #390 已合併，功能 `main` 為 `8a2b9872`；Cloudflare production build `94f3db26-bbab-421f-8833-bfbd4ad7d85c` success，正式 main bundle `main.ceb7bbf6.js`。`speaking-challenge` v47 ACTIVE，17 個部署檔案與 main 全部一致；未登入 POST 401，無 migration 或 Secret 變更。
- Chrome 正式站桌面及 412×915 確認 25 關地圖、P14 單一入口、P18～20 雙模式、實際請求讀取畫面、最後一題與「全部完成！」動畫；三顆星星尺寸一致，沒有橫向溢出、Console 無 error。管理員完成預覽顯示 0 XP／0 AE Points；正式完成 RPC 唯讀核對為首次整頁 30 XP、符合資格者 3 AE Points，仍不得把程式規則當成真實學生入帳驗收。下一步待測試學生登入及學生暫停限制的明確測試授權，正常錄音通關後比對餘額／帳本與重玩不重發。
- 下列 v3.12–v3.16 本機段落是發布前的歷史驗證紀錄，已由本節正式部署結果取代。手冊 v3.17 同步；iPhone Safari 實機尚待驗收。

本機審核：照念單一練習與改善第 4、5 項（尚未部署）：

- 分支 `codex/speaking-road-centerline-review`，接續 `8d83e3e2`。`alphabet_round`／`letter_spelling`／`standard_sentence` 使用單一入口，沿用 easy 通關紀錄、解鎖與獎勵；既有 challenge 成就不刪除。舊挑戰網址轉回 easy 再取得正確紀錄。混合頁只有全部題型完整且皆為照念類才合併；問答／看圖補句／中翻英與未知題型保留兩種模式，不從標題或頁碼猜測。
- 已有音檔才顯示「聽示範發音」，照念題不重複顯示參考答案／提示。Edge 共用 renderer 本機修改為對通過既有身分、教材及關卡檢查的照念題簽發 ready 私人資產；不產生新語音、沒有 migration 或正式資料操作。A–Z 原導聽流程、學生暫停及問答題音檔政策保留，Function 尚未部署。
- 網路／上傳／評分服務失敗保留錄音直接「重試評分」，不回報答錯；辨識 uncertain 不顯示紅色判分、不回報錯題或完成。正確回答的通關紀錄儲存失敗可重送同一結果；一般題、拼讀及圖片題不提前通關。試聽失敗以原關卡中性提示顯示，仍可直接錄音。
- 三顆相同尺寸星星只作慶祝裝飾，徽章改為「全部完成！」；XP／AE Points 仍顯示實際後端獎勵。
- 前端 6 suites／87 targeted tests、後端 12 契約測試、ESLint、共用 TypeScript 檢查、Edge 語法及 production build 通過；圖片題儲存回傳及混合題型補強後分別重跑 10／22 tests。未跑全專案測試，因影響集中於口說流程。正式 Function 未部署，學生真實錄音／試聽及 iPhone Safari 實機未驗證。
- Chrome 本機桌面及 412×915 管理員預覽確認 P14 僅有全寬「開始練習」、P18～20 保留兩種模式；完成動畫顯示「全部完成！」與實際預覽 0 XP／0 AE Points，三顆星星同為 53.31×64px，無橫向溢出、Console 無 error。`S-20-M`／`S-20-E` 本機審核截圖已產生，正式教材素材待部署後更新。
- 相關：口說主頁、PracticeSteps、PronunciationRecorder、Foundation／PictureChallenge、Loading／Animation、speakingPracticeMode、speaking-challenge-view、相應樣式／測試及手冊 v3.16。使用者原有路牌註解與排版修改保留。僅本機，未 Push／PR／部署。

本機審核：口說錯題重試與提示提醒（2026-10-01，尚未部署）：

- 分支 `codex/speaking-road-centerline-review`，接續 `3f00d7ba`；使用者核准改善第 2、3 項，僅本機修改，未 Push／PR／部署。
- 一般題與圖片題結束時顯示整頁「已完成 N／總題數」、「只剩 N 題，再試一次！」及「再挑戰這 N 題」。沿用既有已通過紀錄與只重試未過題的回合，不修改 A–Z 規則、評分、解鎖或獎勵。
- 挑戰提示成功開啟後立即顯示「這題先練習，稍後不用提示再試一次」與本輪不計通關說明；收起提示仍保留，重新挑戰的新回合清除。提示失敗不顯示成功提醒，舊回合的遲到提示回應不會打開新題／新回合答案。
- `SpeakingPracticeSteps`、`WorkbookOnePictureChallenge`、`SpeakingChallengeFlow` 共 36／36 targeted tests 通過；受影響 JSX ESLint、diff 檢查通過。未執行全套測試或 production build，因只修改局部前端提示／重試呈現。學生入口仍暫停，真實學生錄音重試與 iPhone Safari 尚待驗證。
- 相關檔案：`SpeakingPracticeSteps.jsx`、`TextbookSpeakingChallenge.jsx`、`WorkbookOnePictureChallenge.jsx`、`ImmersiveSpeaking.scss`、對應測試及手冊 v3.15 草稿。使用者既有路牌註解／排版維持原樣。
- Chrome 本機管理員預覽已確認提示成功開啟即顯示提醒、收起後仍保留；412×915 無橫向溢出，Console 無 error，`S-20-R` 提醒截圖已產生。學生未過題結算／重新錄音由 targeted tests 驗證，尚未做學生實機驗收。

本機審核：口說返回與通關動畫（2026-10-01，尚未部署）：

- 後續審核：通關三顆星統一為 64px、同一水平線，保留依序亮起動畫。本批只調整 SCSS，未改解鎖／獎勵規則；本機視覺與 diff 檢查，免重跑測試及 build。
- 分支 `codex/speaking-road-centerline-review`，接續 `ece8db1b`；依使用者指示只修改本機，未 Push／PR／部署。
- 新增共用 `SpeakingChallengeAnimation.jsx` 與 SCSS：返回時顯示約 650ms 木框過場並卸載題目／停止關卡音訊；回地圖後定位及聚焦剛離開的關卡。遲到的請求成功／失敗不會打斷返回。
- 一般題、圖片題、拼讀與 A–Z 完成時共用木框通關畫面，三顆星依序亮起、少量彩紙、實際 XP／AE Points 數字跳動。三顆星只是整頁通關慶祝，不新增星等評分或資料紀錄；獎勵以後端回傳為準，缺少資料／重玩／挑戰不自行補發，老師／管理員預覽均為 0。
- 通關後讀取最新關卡列表；學生僅能前往後端已解鎖的下一關，保留簡單／挑戰模式，末關則返回地圖。支援鍵盤焦點圈限、Escape、safe area 與 reduced motion。題目、評分、提示及錯題重試規則不變。
- 相關 5 組 targeted tests 合計 90 項通過；3 項既有路牌測試因保留使用者註解而略過。最後修正的流程測試 13／13 通過；受影響 JSX ESLint 與 diff 檢查通過。Chrome 桌面與 412×915 管理員預覽確認通關、下一關及返回定位；手機卡片 370×535px，無橫向溢出。未執行全套測試或 production build，因只影響局部前端狀態／動畫；學生真實獎勵寫入與 iPhone Safari 實機未驗，學生入口仍暫停。
- 同步手冊 v3.14 草稿；使用者既有路牌註解及排版修改保留且不納入本批 checkpoint。相關檔案：`TextbookSpeakingChallenge.jsx`、`WorkbookOnePictureChallenge.jsx`、`WorkbookOneFoundationChallenge.jsx`、新動畫元件／SCSS 與相關測試。

本機審核：口說關卡模式讀取畫面（2026-10-01，尚未部署）：

- 沿用本機分支 `codex/speaking-road-centerline-review`，接續地圖 checkpoint `7d29fa85`；使用者明確要求本地修改，未 Push／PR／部署。
- 新增 `SpeakingChallengeLoading.jsx` 與獨立 SCSS：木質外框、米白卡片、模糊場景背景；簡單模式黃色書本，挑戰模式藍色麥克風，顯示「正在進入 XXX 模式…」、教材／頁碼、非百分比讀取動畫及返回地圖。支援鍵盤、讀屏與 reduced motion。
- 地圖入口透過 Router state 傳遞教材標籤與原地圖路徑。讀取綁定實際 question-set 請求，不設固定等待時間；使用題庫 ID＋模式辨識已完成的請求，避免同關切換模式時露出舊內容；返回會沿用既有請求清理，忽略遲到回應。沒有修改評分、資料庫或學生進度。
- 針對載入、返回、失敗、同關模式切換、換關與地圖入口 state 的 7 個測試全部通過；受影響 3 個 JSX 檔 ESLint 無 error／warning。Chrome 本機管理員預覽實測兩種入口均先顯示讀取畫面、再進入 P.18～20 題目；桌面與 412×915 截圖已驗收，手機卡片 364×454px 無溢出、Console 無 error。未執行全套測試或 production build，因僅影響局部前端載入狀態與視覺；iPhone Safari 實機待審核。
- 使用者原有 `TextbookSpeakingChallenge.jsx` 路牌註解與排版修改保留；本批不修改其內容。

本機審核：口說地圖平滑道路中心線（2026-10-01，尚未部署）：

- 分支 `codex/speaking-road-centerline-review`，基準 `main` `784aca5b`。依使用者核准的重繪 SVG，將舊 34 點折線改為 62 個道路／木橋中心錨點所形成的平滑三次貝茲曲線，依曲線弧長平均配置關卡。
- Workbook 1 的定位沿核准預覽配置；依後續審核，第一關沿路往右前進 32 個原圖座標單位，避開旗幟，其餘 24 個定位不變。其他 Workbook 依實際題庫數沿同一路線配置。末關停在城堡前道路。原插畫與按鈕外型保留。
- 後續本機審核修正：地圖頂部預留 96px 加 safe area，固定工具列不遮住頂部火山與末關；場景容器至少填滿 100dvh，手機也啟用場景背景補足底部留白，移除原有藍色底。容器改用 `overflow: clip`，避免進入地圖時 `scrollIntoView` 捲動隱藏容器而吃掉頂部留白。
- 使用者指定先在本機審核。本批修改定位計算、地圖 SCSS、對應測試與文件；既有未提交的 `TextbookSpeakingChallenge.jsx` 路牌註解與排版修改完整保留。道路定位測試 4/4 通過；Chrome 桌面 1920px、手機 375×667 與 430×932 已確認無橫向溢出、容器內部捲動為 0。430px 畫面地圖起始 96px、工具列底部 70px，場景填滿 932px，Console 無 error。本批局部定位／視覺調整未執行全套測試或 production build；iPhone Safari 實機尚待使用者審核。未 Push、未建立 PR、未部署。

本次由下往上的插畫口說地圖（2026-10-01，已正式部署並完成工作人員預覽驗收）：

- 撤換前一版輕量 SVG 地圖，改用單張 1882×3344、約 586 KB 的高品質童話插畫 WebP；地圖由底部草原旗幟一路延伸至頂部火山城堡，森林、雪地與火山場景連續銜接，沒有拼接圖片或預畫的關卡數字。
- Workbook 的實際關卡由 HTML 疊在同一張圖上。新版依插畫道路實測 34 個中心點，按完整道路長度平均放置關卡；Workbook 1 仍只顯示 25 個已發布關卡。第一關位於最下方旗幟旁，最後一關位於頂部城堡前，並保留既有木框與平面灰／黃／亮綠狀態。
- 進入地圖時沿用既有「目前關卡捲到視窗中央」行為；尚未開始的學生會直接從最下方第一關開始，再向上闖關。地圖比例、節點座標與桌面／手機共用同一響應式座標系統。
- `speakingAdventureMap` targeted 3／3 已通過；整組元件 targeted 34／37 通過，其餘 3 項只受工作目錄既有且未提交的路牌註解修改影響，該元件檔未包含於發布。PR #388 已合併為 `main` `3e57e379`，Cloudflare production build `dcf68d9a-e1ce-4c11-a1f4-27110897c988` 成功。正式站桌面與 412×915 均載入 `storybook-adventure-map-v2`、顯示 25 個節點且無水平溢位；桌面自動捲到下方第一關，手機完整顯示地圖且第一關位於最下端，Console 無錯誤。未修改題庫、通關、解鎖、Supabase、Edge Function、權限或獎勵；iPhone 主畫面實機仍待複驗。

本次輕量童話向量口說地圖（2026-10-01，已正式部署）：

- Workbook 冒險地圖改為單張 1000×6000 viewBox 的 SVG 向量世界，使用草原、森林、雪山與火山四區、少量動物／橋梁／營地／冰洞／城堡地標及一條連續米黃色道路。SVG 約 10 KB，取代地圖頁原本 5.5 MB 的桌面 WebP 與 1.5 MB 的手機 WebP 載入；舊圖仍暫留 Repository，且關卡練習頁既有背景不在本批修改範圍。
- 道路中心線的 33 個座標同時存在 SVG 與 `speakingAdventureMap.js`；所有 Workbook 的實際關卡依完整路徑長度平均取樣，桌面與手機共用座標，因此新增關卡時不需要重新生成背景，也不會因響應式縮放離開道路。Workbook 1 仍只顯示 25 個已發布關卡。
- 關卡標記依預覽改為簡化木色雙框、平面純色內層及 Fredoka 字體；已完成亮綠、目前關卡金黃、其他關卡暖灰，保留至少 44px 觸控範圍。未修改題庫、通關、解鎖、Supabase、Edge Function、權限或獎勵。
- SVG XML 檢查與 `speakingAdventureMap` targeted 3／3 已通過；本機開發編譯成功。`TextbookSpeakingChallenge` targeted 34／37 通過，其餘 3 項只受工作目錄既有且未提交的路牌註解修改影響，該檔案未包含於發布。PR #385 合併為 `main` `88471bb7`；正式驗收發現尾端舊 V9 SCSS 規則覆蓋新視覺後，以 PR #386／`main` `85d331cc` 修正，Cloudflare production build `24f5ec21-b3f6-4ebf-861a-11fe93aaee7a` 成功。正式桌面路由確認 25 個節點、SVG 背景、1000／6000 比例、木框金黃目前關卡且 Console 無錯誤；本機 412×915 確認 44px 關卡、無水平溢位與 Console 錯誤。正式網域的 CSS chunk `986.616ea996` 與 SVG `storybook-adventure-map.3fb7519dc96aafa0f840.svg` 均已驗證；正式 iPhone 主畫面實機仍待複驗。

本次口說地圖 v9 構圖、標記與工具列修正（2026-09-30，已正式部署並完成工作人員預覽驗收）：

- 重新生成單張 793×1983 連續母圖，修正兔子與松鼠臉部，移除火山區重複城堡，只保留道路旁的小型城堡；第七排道路在最後一關後仍持續至圓角終點，不再直接接入城堡。由同一母圖輸出 3840×9602／高品質桌面 WebP 與 1586×3966 手機 WebP，沒有拼接地圖。
- 七排節點的水平安全區由 14%～86% 收至 18%～82%，第一關前與最後一關後保留可見道路；25 關仍維持 4／3／4／3／4／3／4 且平均分布。節點改用純色內層與較粗木質外框，未通關灰色、目前關卡黃色、已通關亮綠色，沒有高光、紋理或立體陰影。
- Workbook 浮動標題的書本 SVG 改為 26×26 CSS px 安全框、2px 內距與可見溢位，避免圓角描邊被裁切。`speakingAdventureMap` targeted 3／3、`git diff --check`、localhost 與正式站 412×915／1440×900 視覺檢查通過；兩種寬度皆顯示 25 個節點且正式 Console 無錯誤。PR #383 已合併至 `main` `0e183f0a`，Cloudflare build `5a441a93-8d30-47f5-94a3-5d02d820a96d` 與 deployment `fd4e7d89-4772-4552-acfd-1f4f894f6b61` 成功；正式桌面／手機分別載入 v9 4K／mobile WebP。未修改題庫、通關、解鎖、Supabase、Edge Function 或權限。

本次口說地圖高解析與跨裝置材質統一（2026-09-30，已正式部署並完成工作人員預覽驗收）：

- 舊 v7 雖輸出為 3172×7932 WebP，母圖只有 793×1983，桌面放大時細節仍偏軟。新版先依原構圖重新繪製單張連續母圖，完整保留七排直角蛇形道路、旗幟、空白木牌、動物、礦區、雪地與火山位置，再輸出 3840×9602／5.35 MB 桌面 WebP 及 1586×3966／1.71 MB 手機 WebP；沒有拼接地圖，也沒有改動關卡座標。
- 關卡木質按鈕移除以固定 px 重複的紋理，改用百分比木紋及同一組木框／灰、黃、亮綠色材質變數。桌面與手機使用完全相同的四層背景，只依道路比例縮放為 76px 與 44px，並保留 Fredoka 字型、無立體陰影及無發光效果。
- 依 UI-only 低風險規則未執行完整測試或本機 Production build；本機開發編譯、影像解碼、`git diff --check` 及 412×915／1440×900 視覺驗收通過。兩種寬度皆顯示 25 個節點且沒有水平溢位；正式 Console 無錯誤。
- PR #381 已合併至 `main` `c5b21295`，Cloudflare production build `54314edf-7e00-4413-974d-f62dd7c50731` 成功。正式桌面載入 `workbook-adventure-world-v8-ultra-4k`，手機載入 `workbook-adventure-world-v8-ultra-mobile`；未修改題庫、通關、解鎖、座標、Supabase、Edge Function 或權限。iPhone 主畫面實機的 PWA 快取更新仍需使用者在裝置上複驗。

本次口說關卡摘要與白底遊戲畫面（2026-09-30，已正式部署並完成工作人員預覽驗收）：

- 關卡按鈕點開後改為精簡木質外框摘要：只保留頁碼／主題、題數、簡單進度、挑戰進度及兩種模式入口。前端不再讀取或顯示 `available_powerups`，道具欄位與「尚未開放」文案已完整移除；既有資料庫欄位與歷史資料沒有刪除。
- 一般題與 P.11 等圖片題統一使用白色背景、單一淺藍題卡及置中的頁碼／進度列；題目圖片縮至約原畫面一半，聽整句按鈕縮小但維持至少 44px 觸控高度，錄音按鈕改為較小的平面藍黃樣式。簡單／挑戰、提示、解鎖、評分、工作人員預覽及學生重試規則維持原邏輯。
- React targeted 2 suites／43 tests 與 `git diff --check` 通過；依 UI-only 低風險規則未重複執行本機 Production build，由 Cloudflare production build 驗證正式產物。
- PR #379 已合併至 `main` `1de816d2`，Cloudflare production build `5c15e5fc-61fe-445c-9661-63042eb60eb7` 成功。正式站 412×915 已驗收摘要、P.11 圖片題及 P.46 一般題，頁面高度等於視窗高度、無水平溢位，圖片、錄音鍵與底部導覽皆完整可見；1440×900 桌面版同樣無溢位，Console 無警告或錯誤。
- 本批未修改題庫、Supabase、Edge Function、通關資料、權限或獎勵。正式學生真實錄音送評與 iPhone 主畫面實機仍沿用前批待驗收項目；工作人員預覽只驗證畫面與既有前端互動，不寫入學生進度。

本次口說地圖木質關卡標記（2026-09-30，已正式部署並完成工作人員預覽驗收）：

- 所有 Workbook 共用的地圖關卡標記改為蜂蜜棕木質外框與上色木板內層；未通關使用灰色木板、目前關卡使用黃色木板、已通關使用亮綠 `#65e752` 至 `#32bd3f` 木板。移除石材感、立體陰影與發光效果，沒有新增星星、打勾或鎖頭浮標。
- 英文、頁碼與數字改用 Fredoka 700，中文以 Noto Sans TC／系統黑體接手。單頁頁碼固定單行，避免 `P.11` 斷成兩列；跨頁關卡維持既定雙行顯示。
- 正式 412×915 驗收發現第一版可見圓牌只有約 34px，後續最小修正為 44px，使圓牌約占道路寬度三分之二且與觸控範圍一致；桌面仍依地圖容器比例放大。正式 Workbook 1 顯示 25 個節點、沒有水平溢位，Fredoka 已載入，Console 無錯誤。
- React targeted 2 suites／37 tests、本機開發編譯與 `git diff --check` 通過。PR #376 合併至 `main` `bed4d2ff`，Cloudflare production build `5a2f2f1d-0a17-4730-bf36-f91610174db7` 成功；手機尺寸修正 PR #377 合併至 `main` `96f9803d`，Cloudflare production build `b363c3d2-8860-457c-8c5d-d0f034a1fdd3` 成功。未修改地圖座標、題庫、解鎖、通關資料、Supabase、Edge Function、權限或獎勵。

本次口說冒險直角蛇形地圖（2026-09-30，已正式部署並完成工作人員預覽驗收）：

- 以單張 793×1983 原始插畫重新生成完整 7 排蛇形地圖，所有水平道路以圓角直角交替連接；草原、森林、遺跡、礦區、雪地與火山連續過渡，保留起點旗幟、空白 Workbook 路牌與終點城堡。另輸出 1586×3966 手機 WebP 與 3172×7932 高解析 WebP，未拼接多張地圖。
- Workbook 1 的 25 關固定平均配置為 4／3／4／3／4／3／4；其他冊依已發布關卡總數平均分配到最多 7 排，奇數餘額分散到不同排，不會在最後一排留下單獨節點。相鄰排反向排列，形成由左至右、再由右至左的連續闖關順序。
- 關卡座標直接使用實測道路中心高度，水平節點限制在道路安全區；按鈕與道路使用同一容器比例縮放，視覺直徑約為道路寬度三分之二，觸控範圍仍至少 44px。跨頁頁碼維持圓形並改成雙行小字；移除獨立打勾／鎖頭浮標、立體陰影與光點，只以綠／黃／藍／灰表示狀態。
- 浮動列同一行顯示返回、Workbook 名稱與完成數，木牌同步顯示目前 Workbook。桌面地圖最大寬度 900px 並以同圖柔焦延伸兩側；手機顯示完整地圖寬度，不再裁切中央視窗。
- React targeted 2 suites／37 tests 與 `git diff --check` 已通過；PR #374 已合併至 `main` `a171a991`，Cloudflare production build `cab05f63-57dd-4428-8372-19c21f46844e` 成功。正式站已載入新版 4K WebP，25 個節點依 4／3／4／3／4／3／4 落在七排道路中央，浮動列三項同列，Console 無錯誤。瀏覽器的臨時 viewport override 未生效，因此 412px 與 iPhone 主畫面實機仍待使用者複驗。學生入口仍暫停；未修改題庫、通關資料、Supabase、Edge Function、權限或獎勵。

本次口說冒險地圖道路中心線校準（2026-09-30，已正式部署並完成工作人員預覽驗收）：

- 原地圖只用 25 個手填 X 座標搭配等距 Y 座標，彎道處會切過道路，手機中央裁切又會把靠左節點強制推回畫面內。新版改以密集轉折點描出同一張完整地圖的道路中心線，並依地圖實際像素路徑長度平均配置所有關卡。
- 手機道路視窗由 380／1983 放寬為 440／1983，保留左右彎道並沿用同一組完整地圖座標；Workbook 1 的 25 個頁碼／主題節點從起點、草原、高地、雪地到火山終點都落在道路中央，沒有新增空格或改動地圖圖片。
- 修改只涉及 `speakingAdventureMap.js`、`ImmersiveSpeaking.scss` 與對應測試；未修改題庫、通關資料、Supabase、Edge Function、學生權限或獎勵。React targeted 2 suites／36 tests、發布前檢查與 `git diff --check` 通過；完整 793×1983 及手機 440×1983 幾何預覽已檢查。
- PR #372 已合併至 `main` `98147c2e`；Cloudflare production build `d9f51222-e4d2-4981-9fff-0571fdb433f5` 成功。正式站工作人員預覽已逐段檢查草原、礦區／高地、雪地與火山區，節點皆貼合道路，浮動返回鍵與完成數維持正常。學生入口仍依既定規則暫停；iPhone 主畫面實機仍待使用者複驗。

本次口說冒險地圖與雙模式（2026-09-30，已正式部署並完成工作人員預覽驗收）：

- 功能分支 `feature/speaking-levels-roadmap` 由 `main` 建立。第一階段精簡 Workbook 選書卡與頁面標題，保留各冊進度；地圖節點改按單一連續道路中心線分布，桌面與手機使用相同來源座標，已通關維持綠色並修正鎖頭圖示。
- 已確認的雙模式規則：同一頁的「簡單」與「挑戰」各自記錄通關；簡單通關解鎖下一頁，挑戰通關另記成就。兩種都能重玩，重挑戰只需補過未通過的題目；挑戰模式使用提示後，該題本次不能通過。
- 專案擁有者同意本批直接正式測試。正式 migration `20260929160325_speaking_challenge_modes` 已新增獨立成就與提示紀錄表及評分欄位，原有進度未刪除。`pronunciation-coach` v28、`speaking-challenge` v46 為 ACTIVE；後者的遠端原始碼與本機提交一致，未登入 POST 回 401。學生口說入口與伺服器禁用開關維持暫停。
- 第一階段修改範圍：`TextbookSpeakingChallenge.jsx`、`ImmersiveSpeaking.scss`、`speakingAdventureMap.js` 及對應 targeted tests、網站使用手冊。手機與桌面地圖視覺校準使用臨時預覽檔，檔案已移除。`S-19` 地圖及 `S-20` 題卡教學素材待更新。
- 第一階段 targeted React 2 suites／35 tests 與 `git diff --check` 通過。靜態地圖預覽已檢查手機道路上的 25 個節點；正式站管理員已載入 Workbook 1 的 25 個地圖節點與關卡摘要。
- 第二階段已加入 `speaking_challenge_mode_progress` 獨立成就表、`speaking_challenge_hint_reveals` 回合提示紀錄，並為評分嘗試增加模式／回合欄位；Edge Function 以 Firebase 身分與服務端資料查驗、依模式儲存通關。前端選關摘要可選模式，簡單顯示答案，挑戰按提示時先寫入紀錄，題目結束只重試未通過題。A–Z 與學生暫停開關維持原樣。第二階段 targeted React 5 suites／58 tests、後端相關 Node 23 tests、兩支 Edge Function 及共用模組語法、Production build 與 `git diff --check` 已通過；正式 migration 結構／權限已核對，學生真實寫入流程仍待驗證。
- 功能 PR #369 已合併至 `main` `ecb604ee`，首次 Cloudflare production build `2caa2688-59ec-48dc-9a0c-66e1a65ff30d` 成功。工作人員預覽修正 PR #370 已合併至 `main` `41662a9b`；正式首頁已載入與本機 Production build 相同的 `main.20238685.js`。正式站管理員預覽 Workbook 1 共有 25 個節點，摘要同時提供簡單／挑戰；簡單題卡顯示答案、挑戰題卡按提示前隱藏答案且按後可展開。412×915 手機版摘要、錄音鍵與上下題操作可見，Console 無錯誤。修正的 React 2 suites／42 tests、Edge 語法、Production build 與 `git diff --check` 通過；Cloudflare Dashboard 本次需重新登入，故以正式網域新資產載入與頁面實測確認前端已發布，未取得本次 build ID。
- 尚未驗證正式學生帳號的錄音、兩種模式實際通關寫入及 iPhone 主畫面體驗；學生入口暫停期間不會對學生開放。若驗收出錯，先回復前端與 Function，新增資料表／欄位保留以免移除已寫入資料。

本次公開首頁純介紹與試用／商城入口暫停（2026-09-29，已正式部署並完成線上驗收）：

- 公開首頁移除全部免費試用按鈕、7 天試用文案與付款 FAQ，學習流程改為教材、聆聽、答題、口說及進度紀錄介紹；保留學生登入與原有核心賣點。
- `/freetrial`、`/shop`、`/materials` 暫時導回公開首頁，並自 sitemap／公開 SEO 設定移除；登入頁不再顯示公開註冊／教材兌換碼入口，學生／老師／管理員的一般 Navbar 也不再顯示實體教材商城。
- 本批只暫停公開入口，不刪除 FreeTrial、商城元件、既有深層訂單路由、Stripe、訂單資料、教材權限或管理員商品／訂單後台。未來需要時可依 Git 紀錄恢復。
- 本機驗證：React targeted 4 suites／28 tests、SEO／商城 targeted 17 tests、公開教材入口 targeted 1 test 與 `git diff --check` 均通過；桌面與 412×915 手機首頁確認無免費試用／商城文案，手機無水平溢位，三個暫停路徑均導回首頁。依 Medium Risk 規則未執行完整 test suite 或本機 Production build。
- PR #367 已合併至 `main` `7f67ad3d`，Cloudflare production build `63a0ab7f-7dcd-4a97-b7d1-369657cdb684` 成功。正式站載入 `main.d9118b8d.js`；桌面與 412×915 手機首頁均無免費試用、購買方案或商城文案，核心賣點保留且手機無水平溢位；`/freetrial`、`/shop`、`/materials` 均導回首頁，正式網域 Console 無警告或錯誤。Netlify 舊檢查依既定規則忽略。

本次公開首頁暫停購買宣傳（2026-09-29，已正式部署並完成線上驗收）：

- 公開首頁移除 `CHOOSE YOUR PLAN`、`PLAN COMPARISON`、方案價格、AI 加購、教材商城入口及購買／離校方案相關 FAQ；頂部導覽、頁尾及自主學習卡也不再顯示購買或尚未開放付款的提示。
- 免費試用、學生登入、英文班教材聽力、AI 個人化教材、AI 口說大挑戰、班級作業、智慧複習與學習歷程等核心賣點保留。
- 本批只調整公開首頁顯示與對應測試；不修改既有會員權限、商城路由、訂單、Stripe、Firebase、Supabase、R2 或登入後管理功能。
- Showcase／ShowcaseNavbar targeted 2 suites／5 tests 與 `git diff --check` 通過；依 Low Risk 規則未執行完整 test suite 或本機 Production build。PR #364 已合併至 `main` `a847fafe`，Cloudflare production build `197dbe0c-1d2b-44a4-8828-e2181e002338` 成功。正式桌面與 412×915 手機首頁載入 `main.dc06039f.js`，無方案、價格、商城或加購 FAQ，手機無水平溢位且正式網域 Console 無警告或錯誤；已停用的 Netlify 狀態維持忽略。

本次 Cloudflare 推送與部署加速（2026-09-29，已完成並驗證）：

- Cloudflare `alanenglish` 已關閉非 production 分支自動建置；一般功能分支與 PR 不再先跑一次 Preview，程式合併至 `main` 後才執行唯一一次 production build。高風險修改仍須依 AGENTS.md 使用明確的隔離測試環境，不因本次加速而降低安全閘門。
- Build Watch Paths 維持 include `*`，新增 exclude `docs/*` 與 `*.md`；純文件提交不再觸發 Worker build。提交若同時包含 React、Worker、設定或其他非排除檔案，仍會正常建置。
- Cloudflare Build Cache 已確認原本就是啟用狀態並保持啟用；Build command 仍為 `npm run build`、Deploy command 仍為 `npx wrangler deploy`，沒有改變正式產物內容、Secret、R2 binding、網域或 production branch。
- `AGENTS.md` 新增 Cloudflare 快速發布流程，並將測試改為 Low／Medium／High Risk 分級；純 UI 與文件修改不再重複執行完整測試或 Production build，行為與高風險修改仍執行相應 targeted／完整驗證。
- 本批只改 Cloudflare CI/CD 觸發條件及開發規範，不修改網站程式、Firebase、Supabase、R2 存取或學生資料；Dashboard 已確認設定儲存。PR #362 已合併至 `main` `33e1c298`：功能分支沒有產生 Cloudflare check，合併後的純文件 main commit 也沒有觸發 production build，兩層跳過規則均實際生效。依新的 Low Risk 規則只執行 `git diff --check` 與設定畫面驗證，不執行 `npm test` 或 `npm run build`；已停用的 Netlify 舊檢查維持忽略。

本次通知設定集中與公開首頁賣點補強（2026-09-29，已正式部署並完成線上驗收）：

- 學生通知收件匣改為只顯示通知、相關頁面導引與已讀操作；移除頁內手機推播開關、測試通知及舊的登入後設定提示。首次登入的可選通知卡保留，日後裝置推播統一由「我的設定」開啟或關閉。
- 公開首頁明確列出英文班 Workbook／Basic Reading／課堂聽力、AI 個人化教材、AI 口說大挑戰、班級作業、智慧複習與每週報告；並說明有效聆聽、AI 答題、口說通關及作業完成狀態都會跟著帳號保存。首頁熟練目標同步由舊的 7 次改為目前正式規則 10 次。
- 本批只修改 React 顯示、SEO 文案、局部測試與文件；不修改 Web Push 後端、Firebase、Supabase、R2、教材權限或學習紀錄寫入邏輯。React targeted 3 suites／18 tests、SEO foundation 4/4、Production build 與 `git diff --check` 已通過；localhost 412px 與 1280px 實測無水平溢位。PR #360 已合併至 `main` `716b2e14`，Cloudflare production build `f84e7428-7cbe-4d71-9090-90d46b2f92fb` 成功；正式 412px 首頁載入 `main.d2b93e7d.js`，三項指定賣點與 10 次熟練目標均可見，頁面無水平溢位且正式站 Console 無錯誤。登入後通知頁未使用正式學生帳號改動已讀狀態，以 5 項通知頁回歸測試及正式 bundle 一致性驗證。

本次登入／首次設定精簡、管理員暱稱紀錄修復與測試帳號清理（2026-09-29，已正式部署並完成）：

- 登入頁移除手機通知選擇，登入按鈕下方四組長文字入口改收進單一「第一次使用或需要協助？」展開區；密碼欄旁仍保留 Email 帳號的「忘記密碼？」。412×915 本機視覺檢查無水平溢位，收合時單頁高度 915px，展開後四個入口皆保留 44px 觸控高度。
- 英文班學生的首次設定頁在密碼、生日及家長 Email 三個必填步驟之外新增「可選設定」通知卡。瀏覽器權限只在學生按「開啟此裝置通知」時請求；按「稍後再說」可直接完成首次流程，日後仍可由「我的設定」開啟。老師、管理員及已完成首次設定的正常登入不再經過通知問答。
- 正式 `membership-manager` v45 與 Repository 逐行比對後，確認正式版本只缺少 23 行 `nickname_history` action；資料表、RLS、前端按鈕及管理員角色檢查均仍存在。修復只需重新部署目前 Repository 的 Function，不需 migration。
- 專案擁有者明確確認永久刪除盤點出的 13 個測試學生帳號。正式 migration `20260929082327` 以帳號身分 digest、精確筆數及 `stripe_livemode=false` 守門，補正 2 筆 sandbox membership grant 的測試模式旗標，清除 1 個測試帳號的 2 筆網站存取 grant 與 4 筆教材 entitlement；2 筆 sandbox 實體教材訂單保留稽核紀錄，但已改為退款／取消並解除認領，避免日後相同 Email 誤領測試教材。
- 第一個 sandbox 訂閱帳號刪除時暴露既有 RPC 未涵蓋 `material_purchases` 與兩個口說 RESTRICT ledger 的外鍵。Firebase 已刪除但 Supabase 交易安全回滾；PR #357／migration `20260929083436` 新增 live／unknown material purchase 的 preflight 阻擋，僅允許清理明確 `stripe_livemode=false` 的購買與 entitlement link。PR #358／migration `20260929084151` 只刪除目標學生自己的 `speaking_pronunciation_requests` 與 `speaking_challenge_sessions`，RPC 仍只授權 `service_role`。
- 13 個目標帳號已透過既有管理員刪除流程逐筆完成 Firebase、Supabase 與 Stripe test-mode 清理；中途部分完成的帳號以既有 Firebase `USER_NOT_FOUND` 冪等處理重試成功。正式資料庫最終只剩 1 個 admin 與唯一 `test2`，13 個目標 ID、membership、grant、material purchase、payment transaction、發音請求及挑戰 session 殘留皆為 0；三個 migration 皆已登記，帳號管理「全部帳號狀態」顯示 2／2。
- 驗證：Login／StudentOnboarding／AccountManagement targeted 3 suites／16 tests、社交安全契約 7/7、測試帳號清理契約 9/9、`membership-manager` 語法、刪除 RPC rollback dry run、完整 `students` 外鍵稽核、Production build 與 `git diff --check` 通過；只出現既有 React Router future warning 與 Node deprecation warning。依風險分級沒有執行完整 test suite，Production build 沒有因純 migration／文件 hotfix 重複執行。
- PR #354 已合併至 `main` `4d8ebc63`，Cloudflare production build `2f953a8d-4173-45ab-95cc-a91251af708e` 成功。正式 412px 登入頁確認舊通知選擇已消失，協助區收合／展開皆無水平溢位，四個入口各 44px。正式 `membership-manager` v46 為 ACTIVE，下載後與 `main` 原始碼完全一致，未登入 `nickname_history` 請求回應 401；登入管理員實際開啟歷史視窗仍待帳號驗收。

本次公開 Basic Reading 分級頁面（2026-09-29，已正式部署並完成線上驗收）：

- `/links` 的 400／800／1200 改為與其他教材一致的帶箭頭按鈕，分別導向 `/basic-reading/400`、`/basic-reading/800`、`/basic-reading/1200`，不再於 Links 頁原地展開冊別。
- 每個分級頁頂部只顯示對應的 `Basic Reading <級數>` 與第一冊／第二冊／第三冊三個按鈕；初次進入不顯示 Track 或播放器，選擇冊別後才在下方載入該冊音檔與播放器。
- 舊 `/basic-reading?collection=br<級數>_<冊別>` 深連結維持可用；本批只改公開 React 路由與顯示流程，不修改 R2、Supabase、登入後教材、音檔權杖或學習統計。
- `Links`／`BasicReading` targeted 2 suites／4 tests、Production build 與 `git diff --check` 已通過。PR #352 已合併至 `main` `045eb032`，Cloudflare production build `f1768044-8c2f-4fd4-9668-cbaa1766eafc` 成功。正式站以 412×915 驗收確認 `/links` 三個程度都有箭頭且無擠壓；`/basic-reading/400` 初次進入只顯示三冊，選第一冊後才顯示 51 個 Track 與播放器，Console 無警告或錯誤。未啟動播放，沒有改動正式聆聽次數或獎勵。

本次公開 `/links` Basic Reading 兩層選單（2026-09-29，已正式部署並完成線上驗收）：

- `/links` 的 Basic Reading 區塊改為先顯示 400／800／1200 三個程度按鈕；選擇程度後才顯示第一冊／第二冊／第三冊，避免九冊入口同時擠在手機畫面。使用者已移除的搜尋欄與額外說明文字維持移除。
- 冊別連結會帶入指定 collection，例如 400 第一冊前往 `/basic-reading?collection=br400_1`；公開播放頁會直接選中對應冊別，不必再從九冊中重新尋找。公開頁仍不登入、不寫入學生播放次數或獎勵。
- 修改範圍只包含公開 Links 導覽、公開 Basic Reading collection 定位、元件測試與文件；不改動登入後教材、私人 R2、Supabase、MusicPlayer 或聆聽獎勵規則。
- `Links`／`BasicReading` targeted 2 suites／4 tests、Production build、`git diff --check` 與 412×915 Chrome 驗收均通過；手機版無水平溢位，程度與冊別按鈕皆至少 44px 高。PR #349 已合併至 `main` `3218f8fb`，Cloudflare production build `52c37642-0635-43a0-aa1f-9e0455390071` 成功。正式站確認初始只顯示三個程度，點 1200 後才出現三冊；第一冊會前往 `/basic-reading?collection=br1200_1` 並正確選中 33 軌的 Basic Reading 1200 第 1 冊。

本次共用教材導覽、10 次通過與主畫面播放器貼齊（2026-09-29，已正式部署並完成線上驗收）：

- 學生「我的教材」內的習作本改用與 Basic Reading 相同的大卡片入口；第一層選分類、第二層選冊別。老師與管理員桌面 Navbar／手機選單也改用相同的「我的教材」分層導覽，並一致排除舊聽力本與非 Basic Reading 課本入口。
- 一般教材音檔的「通過」改為 10 次伺服器驗證的有效聆聽；第 9 次仍顯示 9/10，第 10 次才顯示通過並依既有熟練規則發放 10 XP／1 AE Point。新增 10/10 熟練獎勵小視窗；既有 80% 不重複覆蓋、私人 R2、Range Request、學生角色限制、作業優先與每日 3 檔自主獎勵上限不變。
- additive migration `20260929160000_require_ten_listens_for_track_completion.sql` 已在正式 Supabase 執行並登記；既有 `play_count < 10` 的 3 筆錯誤完成旗標已改回未通過，14／14 個學生角色帳號均啟用 V3 十次熟練規則，新生 trigger 已建立。private schema 保留 3 筆完成狀態與 1 筆舊 rollout 精確快照供回復；沒有回填舊熟練獎勵，也沒有刪除播放次數、熟練資料或獎勵 ledger。正式驗證確認低於 10 次卻完成為 0、學生缺漏 rollout 為 0，RPC 強制 `greatest(p_required_plays, 10)`，且 public／anon／authenticated 無執行權、service role 可執行。
- 加入主畫面的 standalone 模式會依底部導覽實際高度定位 MusicPlayer，使播放器下緣直接貼齊導覽上緣；一般 Safari／Chrome 頁籤仍保留原本浮動間距與 safe area。
- React targeted 3 suites／30 tests、獎勵契約 15/15、全部 Edge Function 語法、Production build、`git diff --check` 與隔離 PGlite 11/11 已通過。PR #346 已合併至 `main` `ef483a14`；正式 `record-play` v36、`get-playback-progress` v24 均為 ACTIVE，Cloudflare production build `775e4c86-1426-400a-8005-a792667de942` 成功。登入學生正式站已確認手機全螢幕抽屜、兩種教材同款入口、Basic Reading 400 → 第 1～3 冊、習作本 6 冊、無聽力本，以及 `/student/books/BasicReading_400_1` 的 51 軌均顯示 0/10；未啟動播放，因此沒有改動正式次數或獎勵。老師／管理員真實登入與安裝到 iPhone／Android 主畫面的實機間距仍待另行驗收，對應 React 測試與 standalone CSS 規則已通過。
- 正式前端發布與驗收只以 Cloudflare Workers／Pages 為準；Netlify 已停用，不再檢查或等待 Netlify deploy preview，也不把其 GitHub 狀態列入發布判定。

本次登入後 Basic Reading 分層教材與正式播放器接軌（2026-09-29，已正式部署並完成線上驗收）：

- 學生「我的教材」第一層直接顯示 Basic Reading；點入後以向左切換的三層流程依序選 400／800／1200、再選第 1～3 冊，最後進入 `/student/books/BasicReading_<level>_<book>` 的登入後 Playlist。手機教材抽屜改為全螢幕並保留 iPhone safe area，桌面使用較大的下拉面板；返回操作支援反向切換與 reduced-motion。
- 學生端完全移除「聽力本」分類，既有 Listening 資料、R2 音檔、歷史播放與老師／管理員功能均未刪除或停用；舊課本入口也不再顯示。習作本維持原有正式 Playlist。
- additive migration `20260929143000_add_basic_reading_listening_catalog.sql` 已在正式 Supabase 執行，於既有 `textbook` 分類建立 9 本正式 Basic Reading 教材及 399 筆 `music_tracks`；正式查詢確認 9 本皆啟用、399 組 `(book_id, track_key)` 唯一、399 條路徑皆為私人 R2 `basic-reading/br<level>_<book>/Track<n>.mp3`，無無效路徑。音檔沒有重新上傳或刪除。
- PR #344 已合併至 `main` `194d14fe`，Cloudflare production build `a759f43c-3376-466a-986a-ded11ba849d2` 成功。正式登入學生在 412×892 視窗確認全螢幕抽屜、Basic Reading → 程度 → 冊別三層內容、學生端沒有聽力本；第 1 冊可導向 `/student/books/BasicReading_400_1`。正式播放清單顯示 51 軌，管理員短暫播放 Track 1／2 時成功取得私人 R2 音檔、`readyState=4` 且時間持續前進。
- `MainNavbar` 與 `MusicPlayer.visibility` React 23/23、Basic Reading migration 契約 1/1、Production build 與 `git diff --check` 全部通過。正式播放刻意未達 80%，因此沒有改動學生播放次數或發放獎勵；80% 有效聆聽、播放次數與現行獎勵沿用既有已測試的 MusicPlayer／`record-play` 流程。

本次登入後「我的教材」課本入口精簡（2026-09-29，已正式部署）：

- 學生導覽的「我的教材」保留習作本與聽力本原有內容；「課本」分類不再列出 Super Easy Reading、Reading Table、Steam Reading 或 ReadingLamp 等 10 個舊入口，改為唯一的「Basic Reading 聽力檔案」，直接進入公開 `/basic-reading` 的 9 冊／399 軌播放清單。
- 本批只調整學生前端導覽呈現，不修改 `content-access`、教材 entitlement、資料庫目錄、管理員／老師教材導覽或既有聽力播放統計。桌面下拉選單與手機底部「教材」抽屜使用相同規則。
- PR #340 完成課本入口精簡；正式手機驗收另發現抽屜動畫退出回呼不可靠，PR #341、#342 已改為由 React Router 連結直接導頁並補上手機回歸測試。`MainNavbar` 與 `BasicReading` targeted tests 共 19 項、Production build、`git diff --check` 與 Cloudflare main build `03f0a7a1-9ca7-4426-b1cd-41d457744585` 全部通過。登入後手機正式站已確認課本只有 1 本、鍵盤啟用「Basic Reading 聽力檔案」可到 `/basic-reading`，9 冊／399 軌皆顯示且 console 無 error；桌面流程由自動測試覆蓋。

本次 Workbook 1～5 十三支核准音檔發布（2026-09-29，正式資料與私人 R2 已切換）：

- 187 支單頁候選已完成全檔訊號掃描、AudioSet 聲音分類及模糊片段 Whisper 上下文複核；731 個候選中保留 629 個語音／無需處理片段，原本 61 個模糊片段再確認為 59 個教材語音、1 個停頓中的短提示音及 1 個與朗讀重疊的音樂。
- 專案擁有者已人工抽聽並核准 Workbook 1 P26／P48／P84／P99／P104／P105／P106／P114、Workbook 2 P8／P10、Workbook 4 P9、Workbook 5 P27 共 12 支無特效版本，以及 Workbook 2 P4 的 `cat` 口誤修正版。42 段非語音特效採靜音與淡入淡出，Workbook 4 P9 的 `They go hiking and swimming.` 以中央語音頻譜分離保留朗讀並壓低音樂。
- 13 支檔案重新計算 SHA-256 均與核准 manifest 相符，合計 53,299,653 bytes；上傳至私人 R2 的版本化新 key 後全數讀回，13/13 的位元組大小與 SHA-256 完全一致。原始本機檔、原正式 R2 路徑與舊物件均保留，沒有刪除或覆蓋。
- 正式 `music_tracks` 已在單一交易內切換：10 筆沿用既有 track ID，Workbook 1 P26／P84／P99 新增 track ID 992／993／994；P8、P9 的 Question／Answer 分拆音軌維持不變。交易前 dry run 曾因 `duration_seconds` 只保存兩位小數而安全回滾，修正精度後 dry run 與正式交易均通過 13/13 守門驗證。
- 本批 migration 為 `20260929170000_publish_reviewed_workbook_audio.sql`，完整路徑、雜湊、舊值及回復方式見 `docs/workbook-audio-release-2026-09-29.md`。這次發布不代表其餘 175 支候選已完成人工內容核准；其他正式音檔未切換。
- 正式資料發布後以 Chrome 已登入測試學生頁面連接正式 Supabase／私人 R2，逐支點播上述 13 支音檔；13/13 實際 `currentSrc` 均為 `releases/2026-09-29` 的核准雜湊路徑，`readyState=4`、時長與核准檔一致、`MediaError=null`，播放後可暫停且 Console 無 error。正式網域當時沒有登入 Session，因此登入介面驗收使用 localhost 前端；第一次 Workbook 1 P26 完整播放在 `test2` 留下 1 次有效聆聽，其他測試均低於 80% 完成門檻。

本次公開 Basic Reading 400～1200 播放清單（2026-09-29，已正式部署並完成線上驗收）：

- 公開 `/basic-reading` 路由已由 `/links` 的固定「Basic Reading 400～1200」站內按鈕進入；不改動既有 Special／Discovery 後台資料或學生登入教材權限。
- 已唯讀盤點 `D:\彬的檔案\AlanEnglish 檔案\Basic Reading 400~1200`：共 9 冊、399 支 MP3、470,711,107 bytes；`br400_1～3` 各 51 軌、`br800_1～3` 各 49 軌、`br1200_1～3` 各 33 軌，皆為連續 Track 編號且無缺號／重號。部分來源使用 `Track01.mp3`、部分使用 `Track1.mp3`；上傳時統一為不補零的 R2 key。另有 1 個 6,148 bytes 的 `_DS_Store` 不屬於音檔且不會上傳；原始檔未搬動、覆蓋或刪除。
- 公開頁可切換 400／800／1200 與第 1～3 冊，以內容寬度顯示 Track 按鈕並保留 44px 觸控高度；底部播放器支援上一首、下一首、播放完自動前進、手機 safe area 與不登入使用。此公開播放不寫入學生聆聽次數、XP、AE Points 或作業進度。
- Cloudflare Worker 僅接受固定 9 冊與冊內合法 Track 編號，以 60 分鐘 HMAC 權杖讀取私人 R2 `basic-reading/` 前綴，GET／HEAD 保留 Range、ETag 與 `206 Partial Content`；其他網站路由仍交由既有靜態資產處理。60 分鐘效期由專案擁有者於 2026-09-29 核准，避免學生暫停、鎖屏或稍後續播時因新 Range 請求中斷；權杖仍只對單一冊別有效。Worker 單元測試增為 6/6。
- 本機驗證完成：React 2 suites／3 tests、Production build、`git diff --check` 與 Wrangler dry-run 均成功；1440×900 與 412×915 實測皆無水平溢位，Track 按鈕及 Links 入口保留至少 44px 觸控高度，播放器未超出視窗。
- 功能 commit `2062411e` 及 PR #335 已完成並合併；GitHub 顯示的舊 Netlify deploy-preview 為 `skipped=true`，沒有執行 Netlify build，與目前 Cloudflare 正式發布流程及本次成功的本機 Production build 無關。
- 專案擁有者已於 2026-09-29 授權本批正式環境操作。上傳前確認私人 R2 `basic-reading/` 前綴為 0 個物件；399 支 MP3 已使用「目標不得存在」原子條件上傳，遠端讀回確認 399 個 key、470,711,107 bytes、399 筆 SHA-256 metadata 全部吻合。原始桌面檔案與 `_DS_Store` 未修改或刪除。
- Cloudflare 曾先建立未部署版本 `50756459-6b5e-454a-8632-b54fae431103`，只新增 `BASIC_READING_SIGNING_KEY` Secret；操作前後 production deployment 均維持 `526ade86-3057-4007-b5a9-b6e1b166012f`／100% version `4891de89-435d-4e3f-bc1e-64185247955f`，證明功能分支沒有被提前發布。Secret 已由下方最新 `main` 正式版本正確繼承。
- PR #335 已合併至 `main` `73a548bd`，Cloudflare production build `b1495884-b254-4ae2-85c0-8f4049a9244c` 已成功並以 deployment `da057bb8-7bb9-40ab-90d3-421b74a8e901`／version `fa417b39-0e26-4157-ba15-55b5ab526b13` 承接 100% 流量。正式目錄 9 冊／399 軌、60 分鐘權杖、無效權杖 403、399 次 HEAD 檔案大小／類型／Range 標頭及 18 次首末軌 `206 Partial Content` 均通過，0 mismatch。
- 正式瀏覽器第一次驗收發現 Track 按鈕可切換並載入音檔，但原本離開使用者事件後呼叫 `play()` 會被瀏覽器自動播放政策阻擋；PR #337 的第一次 hotfix 雖改為同一按鍵事件播放，React 在事件後重新同步 `src` 仍會把播放重設為暫停，因此未把該次部署視為通過。
- 最終 PR #338 先同步提交新的 Track 與音源，再於同一按鍵事件呼叫播放器；已合併至 `main` `68a81c20`，Cloudflare production build `c90a7543-4212-4cb5-9ce1-c89314093cb3` 成功，deployment `c0b43c97-a125-4bdf-84ea-d10f15289b41`／version `039d88e5-56aa-47f0-97c7-f074c0675ffc` 承接 100% 流量。正式 bundle 為 `main.ebbc1b44.js`；實際點 Track 2 後顯示暫停、`paused=false`、播放時間前進至 6.026 秒且無媒體錯誤。412×915 驗收無水平溢位、51 個 Track 按鈕最低 44px、播放器完整留在視窗內；`/links` 的 Basic Reading 入口為 44px 且 Special／Discovery 未顯示，Console 無警告或錯誤。

本次公開 Links 教材入口緊湊化（2026-09-28，已正式部署）：

- `/links` 公開頁不再顯示 Special 與 Discovery 分組，只保留習作本、聽力本及 Speed Phonics；沒有刪除後台資料或修改管理員分類，現有連結仍可保留供後續整理。
- 教材按鈕改為依完整名稱自動決定最小寬度，不再以四欄等寬卡片拉滿或用刪節號截字；手機版字級縮為 12.5px、按鈕仍保留 44px 觸控高度，次要分類說明在手機隱藏。
- `Links.test.jsx` 1/1、SEO foundation 4/4、Production build 與 `git diff --check` 通過；PR #332 已合併至 `main` `64a872ed`，Cloudflare production build `5aa8aae9-1f7a-448b-be4d-76f1f049df5a` 成功。正式站 412×915 與 1440×900 驗收均無水平溢位，兩種尺寸只顯示三個指定系列，Console 無錯誤。
- 後續建議另做不需登入的公開「教材播放清單」頁，由 Links 的教材按鈕進入同一教材的全部音軌；在實作公開 MP3 前須先決定公開音檔來源與存取規則，不直接放寬現有私人 R2 正式教材音檔。

本次 Workbook 1～5 最新影片音軌轉換與現行音檔比對（2026-09-28，本機稽核完成，未部署）：

- 單頁音檔第一階段已開始：203 支最新版來源全部建立對照，187 支依頁碼與逐字稿建立單頁候選，Workbook 4～5 題號範圍另與教師版頁面逐頁核對，已輸出至本機 `Workbook 1-5 單頁MP3草稿 (2026-09-28)`；逐檔複製後 SHA-256 與來源相同。另有 16 支 Workbook 1～2 累積複習音軌沒有可靠單一頁碼，未猜測掛頁。新版與現行唯一主頁碼為 171 頁重疊、16 頁只有新版、60 頁只有現行版；只有現行版的音檔保持不動。完整對照與缺口見 `docs/audio-page-plan/`。
- 使用者指定的 204 支最新版 Workbook MP4 已檢查；203 支有音軌並轉為 192 kbps／48 kHz MP3，Workbook 4 的 `習作四MP4封面.mp4` 本身無音軌。203 檔合計約 739.5 MiB／8.97 小時，逐檔時長與 SHA-256 已記錄，無空檔、時長異常、非 48 kHz 或重複雜湊。
- 使用者確認網站教材固定採「一個頁面、一個主音檔」；203 個轉檔結果因此只視為新版來源母檔，不是可直接上傳的正式頁面音檔。後續固定保留現行頁面播放單位，以教師版頁碼、逐字稿時間碼、影片轉場及靜音點建立逐頁切割表；跨頁母檔拆分、同頁多段合併，切割後逐頁核對題數與首尾完整性。
- 與現行正式資料庫對應的 247 個本機參考 MP3（10.65 小時）完成逐字稿比對：Workbook 1～3 有 114 個直接同頁對應，其中 26 頁文字高度重疊、70 頁敘述流程或內容有調整、18 頁需對教師原稿複核；Workbook 4～5 新版改為連續題號範圍，不能依檔名直接覆蓋現行頁碼／Question／Answer 音軌。
- Workbook 2 P4 第 5 題第二遍確實把 `It is a cat.` 錯念成 `It is a hat.`；已在兩段靜音邊界間以第一遍正確的 `cat` 錄音替換，使用者於 2026-09-28 試聽確認。修正版 `Workbook_2_P4_Q5_cat_fixed.mp3` 為 85.728 秒、48 kHz／雙聲道／192 kbps，SHA-256 為 `a749b8ca48bd088d218d9a50ef64caf3dcdd78563e581d69c6c4f003297f1f44`；本機 `page-audio-render-manifest.csv` 已指向修正版並標記 `formal_candidate_approved_manual_correction`，原始母檔與修正前草稿保留，尚未上傳 R2。Workbook 5 新版檔名序列另缺 Q171，需先對教師原稿確認。
- 完整報告為 `docs/workbook-video-audio-comparison-2026-09-28.md`；本機 MP3、manifest、450 檔逐字稿、詳細 CSV 與候選時間點位於 `D:\彬的檔案\AlanEnglish 檔案\Workbook 1-5 最新MP3 (2026-09-28)`。本批沒有上傳、覆蓋或刪除 R2 音檔，沒有修改資料庫或部署網站。

本次公開首頁、學生遊戲入口與口說容錯調整（2026-09-28，已正式部署）：

- 公開首頁依正式現況重整為教材音檔、班級作業、AI 個人化教材、智慧複習／週報、排行榜／獎勵及準備中的口說遊戲；方案顯示基本會員 NT$299、AI 教材與發音練習現行 NT$499、一般會員合計 NT$798、英文班月費（金額已自文件移除），並保留公開付款暫停說明。
- 學生 Navbar 的「口說練習」改為可展開的「遊戲」，口說教練與口說大挑戰以 disabled 卡片顯示準備中；學生舊網址與 Edge Function 請求一併拒絕，老師／管理員預覽維持可用。會員中心與每週報告移除學生可直接進入口說的連結。
- 文字／看圖完整回答由逐字完全相同比對改為兒童容錯：核心答案與 yes／no 肯定否定必須相符，容許少量冠詞、助動詞與縮寫辨識差異；單字題與 A–Z 順序仍維持嚴格。
- 正式 `music_tracks` 與 `D:\彬的檔案\React.js\Alan_English_Music_File` 完成唯讀比對：14 套教材的檔數、總位元組及逐檔大小集合完全相同；Workbook 1 的 45 個正式檔名與大小也全部匹配，本機另有 24 個未掛載短句檔。六個本機教材資料夾尚未掛到正式音軌，Workbook 6／Listening 4～6 亦為 0 音軌。完整明細見 `docs/audio-catalog-audit-2026-09-28.md`；資料庫未保存內容雜湊，因此尚未做 R2 原檔逐位元比對。
- PR #327 已合併至 `main` `5025c333`；Cloudflare production build `e73d7bca-76a2-4674-83aa-ff95a314da11` 成功，正式站載入的 `main.2b9900e3.js` SHA-256 與本機 Production build 完全相同。正式 `pronunciation-coach` v27、`speaking-challenge` v44 為 ACTIVE，兩個 Function 的 OPTIONS 均為 200、未登入 POST 均為 401。React targeted 5 suites／31 tests、口說判定與學生鎖定契約、全部 Edge Function 語法、Production build、`git diff --check`、localhost 桌面／手機 Showcase 及正式首頁文案驗收通過；登入學生直接網址與真實錄音仍待實機驗收。

本次 iOS／Android 主畫面圖示白框修正（2026-09-28，已正式部署）：

- 原 `apple-touch-icon.png` 與 Android 圖示四角含約 12% 完全透明像素，iOS 加入主畫面後會在透明區顯示白底，形成白框；新版以品牌深藍 `#073763` 補滿整張圖示，保留既有 AE 標誌並交由作業系統套用圓角遮罩。
- Apple Touch Icon、Android 192／512 圖示改用 `-v2` 檔名，Manifest 同時標記 `any maskable`，Web Push 圖示也改用新版 192px 資產，避免 Safari／Chrome 沿用舊檔快取。已加入主畫面的裝置須移除舊圖示後重新加入，帳號與學習資料不受影響。
- PR #325 已合併至 `main` `d631daba`；Cloudflare production build `6b3fff72-397d-4c78-b244-7e05a159c922` 成功。正式首頁已引用 `apple-touch-icon-v2.png`，正式 Manifest 已引用兩個 Android v2 圖示，三個正式圖示的 SHA-256 均與本機完全相同。SEO foundation 4/4、Service Worker 語法、Production build、圖示尺寸／不透明像素檢查與 `git diff --check` 通過；iPhone 主畫面重新加入後的實機截圖待使用者驗收。

本次 Workbook 3～6 純文字關卡發布（2026-09-28，正式題庫已發布）：

- 管理員先前在 `speaking-content-manager` v65 發布第 3 步的混合題型純文字草稿時，後端會以 409 拒絕；PR #316 已部署的 v66 已加入第 3 版 `prompt_modes_by_sort_order` 相容處理。正式日誌確認 v65 曾有 43 次 409，v66 本次操作期間沒有 409。
- 已從正式管理頁發布 Workbook 3 P95、P101；Workbook 4 P26、P46、P89、P91、P93、P95；Workbook 5 P4、P28、P64、P89、P94；Workbook 6 P17、P26、P30、P49、P57、P59、P60、P63、P70、P75、P86、P91，共 25 份學生關卡。正式管理頁目前顯示 194 個已發布學生版本。
- 「待發布」只剩題庫 #328／Workbook 6 P9999 的 PR #316 部署驗收草稿；它不屬於正式教材，維持未發布，學生目錄仍不應顯示。本批沒有程式碼、migration、題目文字或權限變更。

本次 Workbook 3 P17／P20 七題修正（2026-09-28，遠端草稿已修正）：

- 重新核對 Workbook 3 教師版實體 P17、P20：P17 的第 36～42 題為七組提示與完整回答；P20 的第 43～49 題為七組問答。第 49 題印刷文字 `in a rest...` 在學生題面補全為 `in a restaurant?`，回答保留教材的每週一次、每月兩次、每年三次三種完整句型。
- 正式題庫 #204（P17）由 2 題補為 7 題，#205（P20）由 6 題補為 7 題；兩份維持 `draft`／待發布，題序皆為 0～6，沒有自動發布或修改學生版本。Workbook 3～6 的 125 份草稿總題數由 863 更新為 869，Workbook 3 為 31 份／217 題。
- 核准編號式來源解析改為：只要管理員已逐題核對且題目有相符的完整教師回答，就保留片語提示與省略號提示；未核准 OCR 的一般自動候選仍沿用嚴格完整問句檢查，避免頁首、標題或殘句混入。
- PR #321 已合併至 `main` `aaee0fa4`；正式 `speaking-content-manager` v65 為 ACTIVE，OPTIONS 回應 200、未登入 POST 正確回應 401。OCR／教材口說契約 53/53、Edge Function 語法、Production build 與 `git diff --check` 通過；Cloudflare production build `46e98c41-f722-4d4a-beea-bf79686e8f9c` 成功，正式管理頁回應 200 並載入 `main.b139b5c2.js`。

本次無圖片文字題單題儲存修正（2026-09-27，已正式部署）：

- 修正管理員在 Workbook 草稿按「儲存這一題」時，文字問答被寫入 `visual_aid = null`、違反資料表非空 JSON 物件限制而回傳伺服器錯誤的問題；文字問答現在固定寫入空物件，不改圖片題、權限、題目驗證或發布狀態。
- Workbook 3 P15 Q2 已由正式管理頁重新儲存並重新載入驗證；簡易回答 `Nice to meet you, too.` 已保存在未發布草稿，完整示範回答仍為 `Nice to meet you, too. / Me too.`，沒有發布學生版本。
- PR #319 已合併至 `main` `94f652c0`；正式 `speaking-content-manager` v64 為 ACTIVE。教材口說契約 38/38、全部 Edge Function 語法、Production build 與 `git diff --check` 通過；本批沒有 migration 或正式題庫發布。

本次 Workbook 3～6 教師版逐頁口說草稿（2026-09-27，程式與後端已正式部署，遠端草稿已建立）：

- 已依 Workbook 3～6 教師版 PDF 逐頁核對使用者指定的 125 頁，共整理 869 題無圖片口說題；Workbook 3 為 31 頁／217 題、Workbook 4 為 26 頁／180 題、Workbook 5 為 35 頁／241 題、Workbook 6 為 33 頁／231 題。已排除頁首、頁尾、主題、諺語、摘要、教學說明與非指定題號；Workbook 4 P80 只保留第 154～158 題，Workbook 5 P87 只保留第 155～157 題。
- 逐頁文字草稿現在可在同一關逐題保存英文問答、中翻英與文法提示模式；學生與管理員預覽依每題模式顯示正確指引，文法提示與中翻英在第一次作答前不顯示答案。既有第 2 版逐頁草稿保持相容。
- 管理員頁新增本機已核對 JSON 批次匯入，先完整驗證教材、頁碼、題型、題面與答案，再逐頁呼叫既有草稿建立 API；只建立未發布草稿，不核准、不發布，也不修改既有 Workbook 2 草稿。
- 驗證：管理頁／逐頁建立器／學生關卡 React targeted 4 suites／67 tests、教材口說契約 38/38、全部 Edge Function 語法、Production build 與來源 manifest 核對均通過。PR #317 已合併至 `main` `d2788e18`；正式 `speaking-content-manager` v63 為 ACTIVE，未登入 POST 回應 401。Cloudflare production build `319b0e7f-82e5-434f-9019-a745f391f100` 成功，正式站載入與本機 Production build 相同的 `main.b139b5c2.js`，管理員與學生口說路由均回應 200。P17／P20 題數已於 2026-09-28 依教師版更正，最新總數如下。
- 管理員後台已建立題庫 ID 203～327，共 125 份／869 題；Workbook 3 為 31 份／217 題、Workbook 4 為 26 份／180 題、Workbook 5 為 35 份／241 題、Workbook 6 為 33 份／231 題。125 份全數位於「待發布」，「製作中草稿」為 0；待發布總數由 16 增為 141，已發布總數維持 53，因此 Workbook 2 原草稿與既有學生版本均未被修改。逐頁 ID、頁碼、題數與狀態記錄於 `docs/speaking-content/WORKBOOK_3_6_DRAFT_AUDIT.md`。尚待管理員依教學節奏分批預覽並發布學生版本；本批沒有自動發布。

本次逐頁口說六種題型混用（2026-09-28，已正式部署並完成正式站驗收）：

- 單頁草稿可依題序混合完整句朗讀、看圖補句、看圖問答、無圖片文字問答、中翻英與文法提示；題庫 metadata 以 `question_modes` 逐題保存互動題型，並同時相容第 3 版 `prompt_modes_by_sort_order`。完整句與看圖補句逐題準備既有示範語音；文字問答、中翻英及文法提示維持免音檔，不新增 migration，也不改寫既有題庫。
- PR #316 已合併至 `main` `e82c8146`；Cloudflare production build `4bbe26ba-b889-432a-b855-baf6f41c2ba7` 成功，正式站載入與本機 Production build 相同的 `main.1aa943f2.js`。正式 `speaking-content-manager` v66、`speaking-tts-manager` v38、`speaking-challenge` v43、`pronunciation-coach` v26 均為 ACTIVE；四個 Function 的 OPTIONS 均為 200、未登入 POST 均為 401。正式管理頁建立測試草稿 #328（Workbook 6 P9999、4 題、`draft`），逐題 metadata 正確保存完整句、英文文字問答、中翻英與文法提示，只有完整句產生 Leda 示範語音；管理員學生畫面預覽確認中翻英與文法答案在第一次作答後才顯示。草稿未發布，學生目錄查無 P9999；既有 Workbook 6 P5 管理員評分示範可正常載入且不寫入學生進度。412×915 管理頁無水平溢位，管理員與學生口說頁 Console 均無 error。React 5 套件 73/73、逐頁題型 1/1、教材生成契約 38/38、全部 Edge Function 語法、Production build 與 `git diff --check` 通過；圖片題上傳、真實學生麥克風錄音與發音評分仍待另行實機驗收。

本次 Workbook 2 OCR 題數修正與中翻英關卡（2026-09-27，程式已正式部署）：

- 已逐頁核對教師版 PDF 的 P48、P56、P58、P62、P72、P76、P78、P80、P82、P84、P86、P94、P96、P100、P104、P106、P108；17 頁皆為 7 個編號題組。P104 正式題庫目前已是 7 題且逐字內容與教師版一致，不需重建。P96 第 210 題來源為 `bicycle`，發布前須避免沿用 OCR 的 `bicyle`。
- 修正逐頁文字問答解析：英文或中文括號線索先從英文問句完整性判定中分離，再原樣放回學生題面；指定人物姓名的教師版完整答案不再因缺少憑空新增的另一性別答案而被刪除。P48 回歸測試可完整保留 99～105 共 7 題。
- 手動逐頁建立器新增「中翻英（看中文說英文）」模式，供 P106、P108 顯示中文題面並以完整英文句評分；第一次送評前不顯示英文答案提示。無 migration，不修改既有已發布關卡或學生進度。
- PR #311 已合併至 `main` `2f6002e8`；正式 `speaking-content-manager` v59 ACTIVE，遠端 14 個來源檔與本機完全相同，OPTIONS 200、未登入 POST 401。Cloudflare Worker 版本 `eaa3175c-e739-46b6-96d6-663e54010a8d` 承接 100% 流量；`alanenglish.com.tw` 與 `app.alanenglish.com.tw` 管理路由皆回應 200，線上 `main.b414cca1.js` 的 SHA-256 與本機 Production build 一致。相關 OCR／Edge 語法與 React 測試、Production build、`git diff --check` 通過。尚未以登入管理員建立、逐題核對及核准草稿，也未以登入學生驗收中翻英題面；發布學生版本前依瀏覽器操作規範取得即時確認。
- 第一輪正式重建證實 P48 已為 7 題，但括號線索後另有中文說明的 P56／P58／P76、P62 的省略句提示與 P78 的缺字問句仍會被略過。後續小修正改以核准來源的一題一答案為準，保留否定句型中刻意改變性別／身分的教師答案，將 `Who do you with?` 校正為 `Who do you live with?`，並把 P96 的 `bicyle` 校正為 `bicycle`；新增回歸測試後再重建。
- 正式重建後 14 份 OCR 草稿皆恢復為 7 題；P106、P108 另以中翻英建立器各建立 7 題。核准時發現一般性別規則會阻擋教師版刻意安排的身分／性別答案，因此後端改為重新解析核准逐字稿，只有目前草稿的題序、問句、簡易回答、示範回答與替代答案逐項完全相符時才採教師版配對核准；人工修改後仍須通過一般驗證，不能用來源標記繞過檢查。

本次 Workbook 單張 4K 冒險地圖（2026-09-27，已正式部署）：

- 分支 `codex/speaking-map-adventure-v6-4k` 將 Workbook 地圖換成一張完整、無接縫的冒險長圖，從森林瀑布、遺跡、礦坑、雪地一路進入火山城堡；起點含書本旗幟、小動物與木製教材路牌。原始插畫經 Real-ESRGAN 超解析輸出 3172×7932 桌面 WebP，另由同一張圖輸出 1080×2701 手機 WebP，沒有拼接地圖。
- 25 個實際關卡重新沿道路校準；節點使用大字扁平圓形／膠囊、移除立體高光與星星數，完成／目前／鎖定狀態仍以顏色和打勾／鎖頭區分。Workbook 名稱移到起點木牌，頂部只固定參考圖風格的白色圓形返回鍵與完成數。
- 手機 390px 實測地圖寬 382px、高約 1993px、25 個節點且無水平溢位；桌面 1440px、手機頂部與火山終點已完成本機視覺檢查。相關 React 測試 32/32、Production build 與 `git diff --check` 通過。PR #309 已合併至 `main` `32be0abe`，Cloudflare 正式建置 `09ceafbc-7f53-4916-8645-be23b77ed250` 成功；兩個正式網域的 Workbook 1 路由皆回應 200，正式 CSS、桌面與手機地圖 SHA-256 均與本機 build 相同。`S-19` 完整地圖圖片與登入學生 iPhone／Android 實機手感待更新／驗收。

本次 Workbook 高畫質地圖與扁平關卡控制（2026-09-27，已正式部署）：

- 分支 `codex/speaking-map-flat-controls-hd` 將 Workbook 長地圖換成細節、道路邊緣與岩石／樹木紋理更清楚的 1584×3972 WebP；保留單張連續草原至火山場景與原有 25 個道路座標。
- 關卡節點放大為手機 58px、桌面最高 80px 的扁平純色按鈕，移除立體底座、漸層高光、發光及陰影；關卡文字同步放大，三顆星在手機增至 14px。跨頁膠囊加寬，手機節點安全範圍改為 12%～88%，避免寬標籤被裁切。
- 移除地圖內第二塊 Workbook 木牌，`Workbook 1／口說大挑戰` 改與返回鍵及完成數置於同一個固定浮動工具列。相關檔案為 `TextbookSpeakingChallenge.jsx`、`ImmersiveSpeaking.scss`、`speakingAdventureMap.js`、相關測試、`workbook-adventure-world-v5.webp` 及 `網站使用手冊.md`。相關 React 測試 32/32、Production build、`git diff --check`、完整 25 點疊圖與 localhost 手機視覺驗收通過。PR #307 已合併至 `main` `7b40ed82`，Cloudflare 正式建置 `5107fbd7-216c-4de7-95ac-c92fedd9eb54` 成功；兩個正式網域的 Workbook 1 地圖路由皆回應 200，正式口說 CSS 與 v5 地圖 SHA-256 和本機 build 相同。`S-19` 地圖素材及登入學生 iPhone／Android 實機手感待更新／驗收。

本次 Workbook 道路融合關卡節點（2026-09-27，已正式部署）：

- 分支 `codex/speaking-map-integrated-nodes` 將地圖背景改為沒有預畫空格、按鈕或空白路牌的單張 1584×3972 WebP；Workbook 1 的 25 筆已發布關卡才會各自產生一個可操作節點，因此畫面只會有 25 格，不再出現與題庫無關的空位。
- 關卡節點改為貼在道路上的糖果遊戲式立體圓章，加入道路色底座、亮面、陰影與三顆星座；目前關卡以粉紅高亮、完成關卡為綠色、鎖定關卡為灰色。桌面沿既有道路座標排列，手機裁切座標限制在 9%～91% 安全範圍，避免寬頁碼膠囊或左右兩端節點破出畫面。
- 相關檔案：`ImmersiveSpeaking.scss`、`speakingAdventureMap.js`、`speakingAdventureMap.test.js`、`workbook-adventure-world-v4.webp`、`網站使用手冊.md`。相關 React 測試 32/32、Production build、`git diff --check`、完整地圖疊點檢查及 390px 裁切預覽通過。PR #305 已合併至 `main` `1f725439`，Cloudflare 正式建置 `19aa9db0-87c0-4417-80ed-dbd838c2eaac` 成功；`alanenglish.com.tw` 與 `app.alanenglish.com.tw` 的 Workbook 1 地圖路由皆回應 200，正式 CSS 與 v4 地圖 SHA-256 和本機 build 相同。`S-19` 地圖素材及登入學生 iPhone／Android 實機手感待更新／驗收。

本次 Workbook 單張連續長地圖（2026-09-27，已正式部署）：

- 分支 `codex/speaking-single-map-v3` 撤換上一版三張地圖拼接，改用一張 1584×3972 WebP 高解析連續場景，從草原、瀑布、高地、秋季岩地自然延伸到火山終點；不再因桌面全寬拉伸而改變圖片比例或出現接縫。25 個節點改用依圖片道路平台校準的百分比座標，桌面與手機使用同一組地圖座標。
- 桌面主地圖固定最大 792px 並置中，兩側以同張圖柔焦延伸填滿；手機在 520px 以下使用 480 單位寬的路線視窗，保留圖片比例並顯示約兩個螢幕高的連續地圖，節點使用對應裁切座標，避免縮成一個螢幕或橫向拉扁。平板維持完整地圖比例。舊三張分段 WebP 已移除；Workbook 選書、A–Z、解鎖、摘要與小關卡規則不變。
- 相關檔案：`speakingAdventureMap.js`、`TextbookSpeakingChallenge.jsx`、`ImmersiveSpeaking.scss`、`SpeakingAdventureRoute.scss`、`workbook-adventure-world-v3.webp`、相關測試及 `網站使用手冊.md`。React 相關測試 32/32、Production build 與 `git diff --check` 通過；390×844 及 1365×768 靜態視覺驗收已確認地圖無接縫、沒有水平溢位，節點沿道路平台排列。PR #303 已合併至 `main` `9e607d81`，Cloudflare 正式建置 `5767ee35-b498-40ea-8743-9366263eb490` 成功；`alanenglish.com.tw` 與 `app.alanenglish.com.tw` 口說路由、新版 CSS 及單張 WebP 均回應 200，正式 CSS／地圖 SHA-256 與本機 build 相同。登入學生的 iPhone／Android／平板實機操作手感仍待驗收。

本次 Workbook 全寬長地圖與單屏關卡（2026-09-27，已正式部署）：

- 分支 `codex/speaking-world-map-v2` 將 Workbook 地圖拆成草原天空、瀑布高地與火山終點三段全寬場景，依實際關卡數延長高度；Workbook 1 的 25 關以不規則左右轉折及至少約 100px 的垂直間距排列。頂部只保留固定浮動的返回鍵與完成數，第一關附近新增教材路牌；桌面與手機進入地圖或關卡後皆隱藏網站 Header、底部導覽、播放器及發布作業捷徑。
- 主題節點顯示「主題1、主題2…」；跨頁頁碼使用膠囊節點，鎖定時仍保留頁碼並以小鎖標示。關卡摘要新增星星與道具區，但目前只顯示既有資料或「尚未開放」，不建立獎勵規則、不扣除 AE Points。一般題卡背景以 50% 地圖色層呈現，圖片縮至原版約一半，工作人員的「聽整句」寬度縮至 70%，手機初始題目、錄音鍵與核心操作可在單一視窗看到。
- 相關檔案：`speakingAdventureMap.js`、`TextbookSpeakingChallenge.jsx`、`ImmersiveSpeaking.scss`、三張 `adventure-*-v2.webp` 地圖素材、相關測試及 `網站使用手冊.md`。三張 WebP 合計約 1.31MB；React 4 suites／63 tests、口說契約 37/37、Production build 與 `git diff --check` 已通過；390px 地圖無水平溢位，捲動 1200px 後浮動工具列位置不變；445×796 題目樣張沒有頁面捲動，網站 Header 與底部導覽確實隱藏。PR #301 已合併至 `main` `973b69d3`，Cloudflare 正式建置 `21cf286b-9bff-4613-8651-40ffd6bd8f05` 成功；`alanenglish.com.tw` 與 `app.alanenglish.com.tw` 的口說路由均回應 200 並載入與本機 build 相同的 `main.a2c2200b.js`，新版 CSS 與三張 WebP 地圖皆回應 200。登入學生的 iPhone／Android／平板實機操作手感仍待驗收。

本次參考圖風格口說地圖與題卡（2026-09-26，已正式部署）：

- 分支 `codex/speaking-reference-visuals` 從最新 `main` 建立，依使用者提供的兩張圖，將 Workbook 地圖換成草地／瀑布／火山的單張明亮插畫，關卡圓點仍由題庫資料定位並保持解鎖與摘要可點擊；頂端返回鍵與進度改為浮動白色圓鈕及木牌。一般口說與看圖題改為木牌進度、奶油白題卡、較小題字與 82px 手機錄音鍵。Workbook 1–6 選書卡與 A–Z 不變，沒有後端、資料庫或權限修改。
- 相關檔案：`speakingAdventureMap.js`、`TextbookSpeakingChallenge.jsx`、`WorkbookOnePictureChallenge.jsx`、`ImmersiveSpeaking.scss`、新地圖插畫、相關測試及 `網站使用手冊.md`。相關 React 4 suites／63 tests、Production build 通過；390px 題卡視覺樣張無水平溢位且實測題字 18px、錄音鍵 82px，768px 樣張亦無水平溢位。PR #299 已合併至 `main` `432ca925`，Cloudflare 正式建置 `cad65ced-c1b8-4eb4-83e6-102ceccfaf50` 成功；`alanenglish.com.tw` 與 `app.alanenglish.com.tw` 口說路由均回應 200 並載入與本機 build 相同的 `main.c863f034.js`，新版地圖圖片與口說 CSS 均回應 200。舊 Netlify 預覽為 `skipped=true`。iPhone 主畫面及 Android 實機觸控與錄音手感需使用者驗收。

本次沉浸式口說地圖與主畫面導覽（2026-09-26，已正式部署）：

- `codex/immersive-speaking-map-nav` 將 Workbook 地圖改為一張草原至火山場景，只用細線連接頁碼／序號圓點；主題與進度移到可開啟的摘要，鎖定關卡只開摘要、不能進入挑戰。地圖教材名稱及返回鍵固定浮在地圖上方。Workbook 1–6 第一層卡片與 A–Z 題目維持原外觀。
- 一般口說與看圖題使用深藍／金色的遊戲式畫面，保留題序、錄音、評分與角色權限。主畫面模式的手機／平板底部導覽改為白色不透底、直角、貼齊螢幕底部，圖示避開 Home Indicator。
- 相關檔案：`speakingAdventureMap.js`、`TextbookSpeakingChallenge.jsx`、`WorkbookOnePictureChallenge.jsx`、`ImmersiveSpeaking.scss`、`SpeakingAdventureRoute.scss`、`StudentNavbar.scss`、單張地圖素材、對應測試及 `網站使用手冊.md`。React 4 suites／63 tests、口說契約 37/37、Production build、`git diff --check` 通過；390px 地圖與 390／768px 練習畫面靜態樣張無水平溢位。PR #297 已合併至 `main` `1d6c16f1`，Cloudflare Git 正式建置成功；`alanenglish.com.tw` 與 `app.alanenglish.com.tw` 口說路由均回應 200，載入與本機 main 相同的 `main.6bde4299.js`，新版 CSS 與單張地圖圖片均回應 200。舊 Netlify 預覽 `skipped=true`，不作為這次 Cloudflare 發布判定。登入學生的 iPhone 主畫面、Android 與平板實機操作及視覺舒適度仍待驗收。

本次學生登入通知選擇與設定頁開關（2026-09-26，已正式部署）：

- `codex/login-push-choice-settings` 在共用登入頁加入「登入後設定／稍後再說」，預設稍後再說；只有學生選擇設定時，登入及必要的首次引導完成後才進入通知頁，由本人再次按鈕要求系統權限。老師／管理員不導向學生頁。選擇稍後再說不影響登入，學生可在「我的設定」直接開啟／關閉此裝置推播；iPhone 非主畫面安裝與系統權限拒絕時顯示原有指引。未修改 Supabase migration、Function、Secret 或推播頻率規則。PR #295 已合併至 `main` `6b55d6bc`，Cloudflare Worker `df4caaf1-7c5f-437d-adc0-f0819498509a` 已正式發布。
- 相關檔案：`Login.jsx`／SCSS、`StudentNotifications.jsx`／SCSS、`StudentSettings.jsx`／SCSS、三頁相關 React 測試、`PROJECT_LOGIC.md`、`WEB_PUSH_PLAN.md`、`網站使用手冊.md`。三頁測試 22/22、Production build、`git diff --check` 通過；登入頁在 Edge 模擬 320／412／768px 未見水平溢位。兩個正式網域的登入頁及主網域設定／通知路由 HTTP 200 並載入 `main.c28d7f7a.js`；線上 JS 與本機 main build SHA-256 相同，412px 正式登入頁顯示新選項、預設稍後再說且無水平溢位。Netlify 舊預覽狀態為失敗且 `skipped=true`，PR #292／#294 亦同；不是本次 Cloudflare 建置結果。登入學生的 iPhone／Android 實機設定流程仍待驗。

本次 iPhone Web Push 裝置自測（2026-09-26，前景收件與點擊已驗收）：

- 正式站出現 1 筆近期建立的啟用中 Apple Push 訂閱，與使用者回報 iPhone 17 Pro Max 已開啟的時間相符。`codex/web-push-self-test` 已由 PR #292 合併至 `main` `b89b9a4a`；`web-push-manager` v3 ACTIVE、Cloudflare Worker `3cb5046a-34c3-4a59-af12-85a6c2b37f39` 已發布，兩個正式網域通知頁 HTTP 200 並載入 `main.42f170ff.js`，未登入測試呼叫回應 401。手動測試按鈕僅向已驗證學生本人在此裝置的訂閱送出低敏感度測試訊息，並寫入站內系統通知與推播佇列紀錄；與正式提醒共用安靜時段及每日三則上限，同分鐘防重複。測試不建立假作業，也不向班級群發。後端記錄兩次測試推送均由 Apple Push 回應 201；使用者確認 iPhone 17 Pro Max 在網站開著時收到通知，點擊後進入 Alan English 通知頁。背景／鎖定狀態與 Android 實機收件尚未驗證。

本次 iOS／Android Web Push（2026-09-26，正式站已部署，實機收件待驗）：

- `codex/web-push-ios-android` 新增 Service Worker、通知頁裝置訂閱開關、登出解除訂閱、Firebase 驗證的 `web-push-manager`、推播訂閱／佇列 additive migration，並使新發布班級作業產生站內通知。推播僅限新作業及教材附贈網站權限到期提醒；保留站內通知作為主紀錄。
- 使用現有每小時第 5 分鐘的家長排程驅動推播佇列，台北時間 21:00～08:00 停發、每裝置每天最多三則、每批至多 20 筆。使用者指定本批直接在正式站測試；PR #290 已合併至 `main` `e69ead82`。正式 additive migration 版本 `20260926071713_student_web_push` 已套用，VAPID Secret 已安全設定且 `WEB_PUSH_ENABLED=true`；`web-push-manager` v1、`notification-manager` v14、`assignment-manager` v33 均 ACTIVE。Cloudflare Worker 版本 `e2769ea1-1ab6-48b2-839d-2bf950cf7c4f` 已發布，兩個正式網域的通知路由、manifest 與 Service Worker 回應 200 並載入 `main.3bf6b1f3.js`。發布後兩張推播表均啟用 RLS，`anon`／`authenticated` 無 SELECT 權限；未登入 Function 請求回應 401／403。驗收時訂閱與待送佇列均為 0；iOS／Android 實機授權、訂閱、背景收件及點擊仍待驗證。回復可先設 `WEB_PUSH_ENABLED=false`，再回復前端與三支 Function；保留 additive 資料表及紀錄。
- 相關檔案：`public/web-push-sw.js`、`public/manifest.json`、`src/services/webPushService.js`、`StudentNotifications.jsx`／SCSS、`AuthContext.jsx`、`supabase/functions/web-push-manager/index.ts`、`assignment-manager`、`notification-manager`、`supabase/migrations/20260926071713_student_web_push.sql`、`docs/WEB_PUSH_PLAN.md`。通知頁／登出 React 測試 6/6、推播安全規則／Service Worker 測試 6/6、Edge 語法及 Production build 通過；暫存 PGlite 隔離資料庫已驗證 migration 語法、入列去重、預約作業及 anon／authenticated 拒絕存取，固定版 Web Push 函式庫已離線產生 AES128GCM／VAPID 封包。Supabase 開發分支建立遭方案限制拒絕（需 Pro，未建立亦未計費）；額外執行的既有全域契約中，`academy-assignment-v2` 有 1 項未改動的發音權限文字斷言失敗，`material-commerce-contracts` 有 1 項未改動的家長 Email 文字斷言失敗，需另案釐清。

本次手機／平板學生導覽與 Web Push 規劃（2026-09-26，導覽已正式部署）：

- 學生底部導覽在 1100px 以下改為距安全區底緣 12px；平板導覽最大寬度 560px 並置中，文字增至 12px，保留既有至少 54px 觸控高度。播放器、作業捷徑、口說操作列與頁面底部留白沿用共同偏移量。
- `docs/WEB_PUSH_PLAN.md` 已整理 iOS／Android Web Push 使用者流程、Firebase 身分綁定、訂閱與佇列設計、兒童通知頻率及隔離驗證閘門。只規劃，未新增 Service Worker、migration、Secret 或發送 Function。
- 相關檔案：`StudentNavbar.scss`、`TextbookSpeakingChallenge.scss`、口說 CSS 契約、`WEB_PUSH_PLAN.md`、`網站使用手冊.md`。Navbar／口說 React 44/44、完整口說契約 37/37、Production build、`git diff --check` 通過；Edge 模擬 320／412／768／1032px 及 34px 安全區未見水平溢出，播放器與導覽保留 8px。PR #286 已合併至 `main` `c464052d`；由此 commit 建置並部署 Cloudflare Worker `61848c3d-af5e-44f8-a817-720f41cded65`（100% 流量）。`alanenglish.com.tw` 與 `app.alanenglish.com.tw` 均回應 200 並載入 `main.4bb67dda.css`，正式 CSS 含安全區偏移規則。尚未在登入學生的 iPhone／Android／平板實機驗證操作與視覺舒適度；Web Push 仍只有規劃，未上線。

本次口說大挑戰可插關的前端地圖（2026-09-25，已正式部署）：

- `codex/speaking-adventure-map` 的同一本 Workbook 改成由上往下單一路線：依目前已發布關卡清單生成節點與彎曲道路，座標以書本及關卡 ID 固定，中間插關會推移後續節點，末端追加會延長地圖；地景由草原、高地漸入火山，沒有角色人物。這只處理前端排列，不改正式題庫排序、分類解鎖或舊進度資料。
- 手機進入 Workbook 地圖及小關卡會收起主 Header／底部導覽，保留返回操作；回到全部教材時恢復。學生的一般口說題移除上一題／下一題，完成後顯示「繼續挑戰」；老師／管理員預覽一般口說、A–Z／拼讀及圖片題時保留逐題切換，老師唯讀。
- 相關檔案：`src/utils/speakingAdventureMap.js`、`src/components/Pages/TextbookSpeakingChallenge.jsx`、`WorkbookOneFoundationChallenge.jsx`、`WorkbookOnePictureChallenge.jsx`、`css/SpeakingAdventureRoute.scss`、`assets/speaking-map/` 及對應測試。無 migration、Edge Function 或正式資料操作。與 `main` 合併時保留學生非 A–Z 語音限制及老師／管理員試聽，相關 React 測試 4 suites／61 tests、學生輸出契約 9/9、完整口說契約 37/37 與 Production build 通過；編譯 CSS 靜態樣張在 320／390／430／1280px 無水平溢位。
- PR #277 已合併至 `main` `0681db5`；由此乾淨 commit 建置後以 Wrangler 發布 Cloudflare Worker 版本 `d7bb5208-84d4-4295-8ba0-02c39b856646`。`alanenglish.com.tw` 與 `app.alanenglish.com.tw` 的口說路由均回應 200 並載入 `main.a82a47fb.js`，主網域線上 JS SHA-256 與已測試的本機 build 一致。尚未以登入學生、老師、管理員實測真實錄音、返回導覽及 iPhone safe area；`S-19`、`S-20` 素材待更新。

本次無圖片文字問答括號提示保留（2026-09-26，已正式部署）：

- 已唯讀核對 Workbook 2 P14 的核准來源：7 題逐字稿皆有完整問句、括號中文線索與設計師英文答案；既有草稿 #127 的 7 題答案正確，但產生流程曾把 `（餐桌）` 等線索從 `question_text` 移除。
- 編號式文字問答及答案庫配對流程現在會把括號線索放回學生可見問句，例如 `What are those?（餐桌）`；`（原子筆；鋼筆）` 會統一標點。線索不會進入示範答案、替代答案或英文發音判定，數字線索如 `（8）` 也不會讓完整問句被排除。
- 既有未發布草稿不會被直接改寫；管理員可在「已核准教材頁面」重新產生 P14，取得含提示的新版 7 題草稿，仍須人工核對。此批未修改、刪除、核准或發布任何正式題庫資料。
- OCR／文字問答規則 12/12、管理／學生相關 React 60/60、完整口說契約 37/37、全部 Edge Function 語法、Production build 與 `git diff --check` 通過。PR #288 已合併至 `main` `c8c07e32`；正式 `speaking-content-manager` v56 ACTIVE，OPTIONS 200、未登入 POST 401。Cloudflare Worker `4c13c5a6-5b34-40c7-8478-2fb06689198f` 承接 100% 流量；`alanenglish.com.tw`、`app.alanenglish.com.tw` 及學生口說路由回應 200，線上 source map 含中文問句驗證與 Workbook 2 舊題線索顯示邏輯。尚未以登入管理員重建 P14 草稿，亦未以登入學生實測該題面；`A-12` 素材待更新。

本次口說大挑戰語音提示暫停（2026-09-25，正式部署完成）：

- 學生端除 A–Z 導聽外，非 A–Z 題目的答案範例與看圖補句整句播放入口先隱藏；一般題目音檔網址與看圖補句音檔網址不再對學生簽發。已保存的私有 R2 音檔不刪除，工作人員預覽仍可試聽。
- 未實作購買、持有或消耗提示道具；未來須由後端驗證並在使用道具後才短效簽發音檔網址，不可只靠前端顯示控制。
- PR #283 已合併至 `main` `2398a7d`。正式 `speaking-challenge` v40 ACTIVE，OPTIONS 200、未登入 POST 401；Cloudflare Worker 版本 `678e2f70-8a46-4856-bd0a-91ac1abd2ccc` 已發布，正式兩網域與 Workers 網址均回應 200 並載入 `main.55f8bc8f.js`。學生題目輸出契約 9/9、React 57/57（含 A–Z）、Edge 語法、Production build、`git diff --check` 通過。完整口說契約仍有 1 項既有手機播放器 CSS selector 斷言失敗，與本次語音限制無關。尚未做登入學生、老師及管理員的線上端到端驗收；`S-20` 教學素材待更新。

本次 Workbook 2 P1–P10 OCR 與七題問答（2026-09-25，程式已正式部署／OCR 待管理員核對）：

- 管理員指定的 Workbook 2 來源 section 63 已由封存恢復為待核對，對應 OCR 批次 117 改回 `review_required`，原逐字稿及文件 39 均保留；沒有核准、建稿或發布。需管理員再次核對並核准。
- 本機修正 P4／P6／P8／P10 的「先列七個問句，答案庫另排且可能倒序」版型：AI 用中文物品線索一對一配對原答案；配對缺漏、重複或引用非答案庫句子時整頁拒絕建稿，避免只剩 1 題。相同英文問句但答案不同不再誤去重；學生題面顯示中文線索。
- P4 原 OCR `It a bag.` 疑似缺字，新草稿會暫改 `It's a bag.` 並顯示原句與修正提醒，仍由管理員逐題核對。這類 OCR 文字問答在內容核准後可生成與試聽示範語音，發布時須七題音檔齊全；其他純文字問答維持免音檔規則。無 migration；`A-12` 教學素材待更新。
- PR #281 已由隔離分支合併至 `main` `4475c9a`，未包含未驗收的口說地圖變更。`speaking-content-manager` v55、`speaking-challenge` v39、`speaking-tts-manager` v35 均 ACTIVE；Cloudflare Worker 版本 `ee41ef83-000d-469c-bd9d-160e4425554d` 已發布。正式首頁及管理路由 HTTP 200 且回傳新版 JS，三函式無登入 POST 均為 401。
- OCR／學生輸出與口說契約測試 55/55、管理／學生 React 測試 47/47、Edge 語法、Production build、`git diff --check` 通過。GitHub 舊 Netlify deploy-preview 狀態失敗，未作為 Cloudflare 發布依據。仍待管理員核准 OCR 後實測 AI 實際配對、音檔與發布；未自動建稿或發布。`release:deploy-preflight` 腳本目前禁止 `main`，與本文件及 AGENTS.md 的正式部署必須由最新 `main` 執行規範相衝突，待另案修正。

本次純文字問答免音檔與 Workbook 1 P42（2026-09-25，本機實作中）：

- 「無圖片文字問答」在逐頁建稿時不再呼叫 TTS；待發布草稿可直接按「發布純文字關卡」，後端不要求音檔，學生題面也不簽發或播放既有答案音檔。標準完整句與看圖補句仍維持原本必要語音規則。
- TTS Function 會拒絕對 `text_qa` 產生、重試或預覽語音，避免舊畫面或直接 API 誤產生付費音檔；不需 migration，不修改既有音檔或其他題型。
- 尚待完成測試、PR／正式部署，以及透過正式管理頁建立並發布 Workbook 1 P42 的 9 題數字加減法純文字關卡。

本次逐頁無圖片文字問答（2026-09-25，正式部署完成）：

- 「建立新關卡」新增無圖片文字問答；同頁可加入多道文字問答，輸入學生可見問句、完整示範回答及其他可接受完整說法，不要求圖片。為沿用既有 `text_qa` 學生作答與評分規則，文字問答須獨立成一關，不與看圖或朗讀題混用。
- `speaking-content-manager` 將全文字問答頁標示為 `text_qa` 並保留單頁來源、題序與私有草稿；`speaking-tts-manager` 支援該草稿的示範語音。沒有 migration、沒有修改已發布題庫或學生資料；P42 尚未建立遠端草稿。管理頁 React 6/6、學生題面契約 7/7、發音流程契約 7/7、兩支 Function 語法、Production build 與 `git diff --check` 均通過。PR #278 已合併至 `main` commit `c4c7dee`；正式 `speaking-content-manager` v53、`speaking-tts-manager` v32 均為 ACTIVE。Cloudflare Workers 正式版本 `7d7cfa8d-832a-40d7-8a51-4129f6500107` 已發布，`alanenglish.com.tw`、`app.alanenglish.com.tw` 與 Workers 網址均回應 200 並載入 `main.64e53846.js`；正式 bundle SHA-256 與本機已驗證 build 完全一致。尚未做管理員登入後的草稿建立端到端測試。
本次 Workbook 1 新版學生版 OCR 核對防錯（2026-09-24，正式部署完成）：

- localhost 確認 Workbook 1 已有 119 頁、12/12 批辨識結果，但 0/12 批核准；P21–P30 舊 OCR 把頁碼當普通文字、缺少 `[[PAGE P頁碼]]`，且看圖補句只留下殘缺文字，不能可靠配對圖片或自動出題。本批未核准、刪除或覆蓋任何既有來源／題庫。
- 整本 OCR 卡片新增原始 PDF 檔名；多頁核對若完全沒有有效頁碼標記，畫面會警告並停用核准。後端也以該批原始頁碼範圍拒絕零個有效標記。後續新辨識保留題號、答案空格及 `[[IMAGE_REQUIRED: 題號或位置]]` 待人工配圖提示；若整批頁碼標記缺漏、重複或錯序則標為失敗供重試，不再顯示假性完成。含圖片標記的頁面不再走純文字 AI 草稿，須由管理員使用逐頁圖片草稿建立器選題型並配圖。
- 管理頁 React 23/23、新頁碼檢查 2/2、Production build 通過；新增 OCR 契約 1/1，完整口說契約 35/36，仍只失敗於既有手機播放器 CSS selector 斷言。使用者同意直接部署後，正式 `speaking-content-manager` v52 已為 ACTIVE；OPTIONS 200、未登入 POST 401，未進行 migration。Supabase 目前方案拒絕建立隔離分支（Branching 需 Pro），故採使用者授權的正式環境逐批驗證。使用者在 Chrome 手動選取新版學生 PDF 後，localhost 安全上傳並辨識整本：新文件 ID 43、119 頁、12/12 批均為 `review_required`、0 批核准，頁碼標記逐批為 10 × 11 加 9，共 119 個。P22／P23／P24 分別保留 9／9／8 個看圖補句題與待配圖標記；P21 只有一組看圖問答句型及總體圖片提示，9 張圖仍須人工逐題配對，不能視為已產生 9 題。舊文件 ID 8 仍保留 119 頁與原 12 批待核對 OCR，未刪除來源或草稿。最後管理頁跳至登入頁，未完成登入後視覺複驗；後端資料已唯讀核對。教師版僅供教學意圖核對；仍須人工核對文字、圖片與答案，不自動核准、建稿或發布。
- PR #275 已合併至 `main` commit `033fac5`；Cloudflare production build `cce32c13-8192-42bd-8ade-d8969f302220` 顯示 100% 正式流量。`alanenglish.com.tw` 與 `app.alanenglish.com.tw` 管理頁均回應 200 並載入新版 `main.c22be080.js`。Netlify 舊預覽站檢查顯示 skipped/error，不影響 Cloudflare 正式部署；未登入後台仍無法執行登入後操作驗收。

本次 Workbook 3 P15／P17／P20 題數與管理頁導覽分色（2026-09-24，正式部署完成）：

- 已逐頁核對教師版 PDF 與核准逐字稿：P15 應建立 7 題、P17 只建立第 41／42 題共 2 題、P20 因第 49 題原文截斷而安全建立前 6 題。
- P15 原先只有 5 題，是後端第二層驗證只接受以 `?` 結尾的提示，錯誤排除第 30 題完整問候句 `Nice to meet you!`，以及第 33 題「句中已有問號、後接提示敘述」的完整對話。現在兩者可保留；一般敘述與 `...` 未完成片語仍不會成為題目，所以 P17 不會誤增為 7 題。
- 「關卡製作流程」改為暖橘色系，下一列「教材來源分類」維持品牌藍色系；localhost 桌面／窄版畫面已確認兩層導覽可清楚區分。
- 不需 migration；尚未修改、刪除、重新建立、核准或發布任何正式草稿。OCR 規則 8/8、管理頁與 service 26/26、Edge Function 語法、Production build 與 `git diff --check` 通過；完整口說契約 34/35，唯一失敗仍為既有手機播放器 CSS selector 斷言，與本批無關。
- PR #273 已合併至 `main` commit `36d8463`。正式 `speaking-content-manager` v51 為 ACTIVE，OPTIONS 回應 200、未登入 POST 正確回應 401。Cloudflare production build `e35958db-3842-41d3-9e76-dde03a792448` 成功；正式管理頁回應 200 並載入 `main.eae15e72.js`／`main.2c86d9c7.css`。本批沒有代替管理員重建草稿，P15／P17／P20 的實際新草稿題數仍由管理員登入後重新產生並核對。

本次指定頁碼重新產生 AI 草稿（2026-09-24，正式部署完成）：

- 「已核准教材頁面」的多頁來源新增逐頁勾選器，可只選 P15、P17、P20 等指定頁面建立或重新產生，不再被迫整批重跑；未勾選頁面完全不變。
- 頁面會標示「尚未建立」、「已有 N 題草稿，可重建」或「已發布，不直接覆蓋」。已發布頁面停用選取，必須從正式關卡建立新版草稿，避免誤蓋學生版本。
- 重建未發布草稿時，後端先完整建立新題目，再刪除舊草稿；生成或舊稿刪除失敗時會保留舊草稿並清理新半成品。已有學生進度或評分紀錄的草稿仍拒絕重建，核准 OCR 來源不會被刪除。
- 不需 migration，不修改任何現有題庫或 OCR 資料。管理頁與 service targeted 26/26、Edge Function 語法、新增重建契約、Production build 與 `git diff --check` 均通過；完整口說契約 34/35，唯一失敗為既有手機播放器 CSS selector 斷言，與本批無關。已在 localhost 實際確認 Workbook 3 的 P11／P15／P17／P20 選頁介面、頁面狀態與選取數按鈕正常，測試後已清除選取且未送出建稿。
- PR #271 已合併至 `main` commit `4378097`。正式 `speaking-content-manager` v50 為 ACTIVE，OPTIONS 回應 200、未登入 POST 正確回應 401。Cloudflare production build `dbb278f1-de9a-4651-8325-891b8330cd40` 成功，正式管理頁回應 200 並載入 `main.eae15e72.js`；正式 bundle SHA-256 與本機已驗證 build 完全一致。本次沒有建立、刪除、核准或發布任何教材草稿。

本次教材來源四分頁、OCR 批次整理與舊來源封存（2026-09-24，正式部署完成）：

- 「1 教材來源」改為四個小分頁：「整本教材辨識」、「核對 OCR 批次」、「單一範圍或貼入文字」、「已核准教材頁面」，一次只顯示目前工作區，縮短管理頁長度；桌面四欄、手機兩欄。
- 「核對 OCR 批次」依教材名稱收合，每本書先顯示一個可展開群組，再展開個別十頁批次，避免 Workbook 1、2、3 混在同一長清單。
- 同一 `book_id` 有多次整本 OCR 時，以 `created_at／updated_at／id` 判斷最新工作；整本進度與待核對清單只顯示最新文件，舊文件及其重複待核對項目只從畫面安全隱藏。舊私人來源、已核准逐字稿、既有草稿與學生資料都不刪除，已核准來源仍可重新建立草稿。
- 「已核准教材頁面」同樣依教材名稱收合；沒有任何未封存題庫的來源可按「封存舊來源」。後端會再次檢查 `speaking_question_sets`，仍有草稿或正式關卡時拒絕封存；最後一份可見 section 封存時一併封存 document，但不刪 R2 原檔、學生紀錄或歷史關卡。
- 不需 migration；`speaking-content-manager` 新增 `archive_source_section`，已隨正式 Function v50 部署並為 ACTIVE。正式管理頁已顯示四分頁、依書本收合與安全封存按鈕。
- React 管理頁與 service targeted 測試 25/25、完整 Edge Function 語法檢查、Production build 與 `git diff --check` 通過；口說契約新增來源封存保護並通過，本套件其餘 33/34 通過，唯一失敗為既有手機播放器 CSS selector 斷言，與本批管理頁／來源封存無關。
- 本批已隨 PR #271、`main` commit `4378097`、正式 `speaking-content-manager` v50 與 Cloudflare production build `dbb278f1-de9a-4651-8325-891b8330cd40` 完成發布。未登入 POST 正確回應 401「請先登入 Alan English」；本次沒有執行 migration，也沒有代替管理員封存任何來源。

本次 Workbook 3 重新 OCR 的 R2 CORS 阻擋修正（2026-09-24，本機完成；Cloudflare CORS 已套用並完成實際 OCR）：

- 已在 localhost 實際重試 144.1MB Workbook 3 PDF；瀏覽器於本機切到第 4/11 批後，在第一個私人 R2 `PUT` 前被阻擋並自動清理暫存工作，因此沒有開始 OCR、沒有產生 AI 費用，也沒有覆蓋既有 Workbook 3 OCR／核准內容。
- 已唯讀確認實際 `alanenglish-audio` bucket 維持私人、Public Development URL 關閉；既有 CORS Policy 只允許正式站、Firebase 舊站與固定測試站，缺少 `http://localhost:3000`，這是 localhost 上傳 `Failed to fetch` 的直接原因。
- 已在使用者確認後更新 Cloudflare CORS：新增 `https://dev.alanenglish.com.tw` 與 `http://localhost:3000`，並保留正式站、Firebase 舊站及固定 Netlify 測試站；方法仍只有 `GET／HEAD／PUT`，標頭只有 `Content-Type／Range`，未啟用公開 bucket 或萬用字元。
- 本機 CORS 範本同步保留全部既有來源；錯誤訊息現在會顯示目前 origin。不需 migration 或 Supabase Function 部署。已從 localhost 成功上傳同一份 144.1MB、106 頁 PDF，並完成 11/11 批重新 OCR；P1–P10 到 P101–P106 全部進入待人工核准，沒有失敗批次。舊 Workbook3 OCR 與原本 2 批已核准內容仍完整保留；前端尚未推送或部署。

本次 Workbook 3 分組式問答配對修正（2026-09-24，必要 Supabase Function 已部署；前端未發布）：

- 已確認 P11／P15／P17 的核准逐字稿採用「先連續列出所有編號題目，再依相同順序列出所有答案」；舊解析器只支援題目後立刻接答案，導致前面題目沒有答案、整頁答案全部掛到最後一題，因此三頁都只建立 1 題且答案錯配。
- 編號式文字問答現在同時支援逐題交錯與整批分組兩種版型。分組版會依編號順序一對一配對答案，略過 P15 的 `Greetings` 章節標題；完整社交問候與句中已有問號的對話可成為題目，P17 的一般敘述／未完成片語及 P20 第 49 題 `in a rest...` 這種被截斷的疑問句則會安全排除。
- 目前核對結果為 P11／P15 各 7 題、P17 為 2 題、P20 為 6 題。兄弟／姊妹題可接受來源中的 `they／them` 複數回答，但仍拒絕與題目明確相反的 he／she、his／her 回答。不需 migration；不修改、刪除、核准或發布既有草稿與 OCR 來源。
- OCR 解析回歸測試 7/7、文字問答整合契約 1/1、Edge Function 語法與 Production build 均通過；完整既有口說契約 32/33，唯一失敗仍是既有手機操作列 CSS selector 斷言，與本批 OCR 配對無關。依使用者授權只部署必要的 `speaking-content-manager` v48，狀態為 ACTIVE；localhost OPTIONS 回應 200、未登入 POST 正確回應 401。前端未推送、未發布，程式修正保留於本機分支 `codex/fix-grouped-ocr-question-answers`。

本次學生設定、排行榜、通知導頁與新預設頭像（2026-09-24，正式部署完成）：

- 「我的設定」主要頭貼調整為桌面 `200 × 200px`、手機 `150 × 150px`；AI Premium 改為姓名旁可換行的小型狀態徽章，不再獨立占用一張大卡片。
- 排行榜的「我的學習角色」、統計與排行列在窄螢幕會重新分行；姓名、原名與班級文字可安全換行，避免 320px 手機寬度互相擠壓或溢出。
- 通知頁與桌面 Navbar 的通知項目會依後端 `target_path` 或安全類型對照直接前往相關學生頁；好友邀請／接受通知指向「好友與戰績」，方案與付款失敗通知指向「方案與功能」。只接受既定學生站內路徑，外部網址或未知值不會被拿來導頁。
- 保留原有 5 個動物頭像，新增 20 個人物、職業與幻想形象，服裝包含探險、科學、藝術、足球、太空、音樂、廚師、園藝、舞蹈、發明、騎士、飛行與航海等，不再全部使用帽 T。前端、`gamification` 與 `student-social` 白名單同步為 25 個；新圖片皆為本機打包資產。女生太空人頭像已重新製作，頭部、髮髻與所有頭髮都完整位於透明面罩內。
- 不需 migration，未修改正式學生資料。相關 React 測試 32/32、頭像／RWD 契約 4/4、學生社交契約 7/7、Edge syntax、Production build 與 `git diff --check` 均已通過；路由也已逐一核對現有 `App.jsx` 學生頁。
- PR #269 已合併至 `main` commit `8caa808`。正式 `gamification` v17、`notification-manager` v12、`stripe-webhook` v28、`student-social` v17 均為 ACTIVE；登入型端點 OPTIONS 回應 200、未登入 POST 正確回應 401，Stripe webhook 無簽章 POST 正確回應 400。Cloudflare production build `93c58f79-09ee-4a9b-bc1b-b9aa9e546c8b` 成功，正式設定頁回應 200 並載入 `main.0eaf3871.js`／`main.23946778.css`；production bundle 已確認包含新增頭像、通知導頁及新版設定／排行榜樣式。尚未使用正式學生帳號進行登入後互動驗收，避免變更學生頭像或通知已讀狀態。

本次 OCR 核准逐字稿選頁建稿與來源保留（2026-09-24，正式部署完成）：

- 多頁 OCR 批次不再要求原始範圍內每一頁都保留 `[[PAGE P頁碼]]`。管理員核對時可將不需要關卡的整頁標記與內容刪除；核准後，前端與 `speaking-content-manager` 都只接受逐字稿中實際保留且位於該批範圍內的頁碼，依保留順序逐頁建立草稿。
- 已核准來源卡會顯示保留頁碼、實際要建立的頁數及完整核准逐字稿。待核對來源仍保留可編輯 OCR 文字；AI 草稿與 `speaking_source_sections.source_text` 分離，刪除未發布草稿只刪題庫，後端明確回傳 `source_preserved: true`，之後可用同一份來源重新建立。
- 單頁來源維持可直接建立本頁草稿；多頁來源至少保留一個有效頁碼標記即可。不需 migration，不修改、刪除、核准或發布任何既有 OCR 來源與題庫資料。管理頁 targeted 19/19、新增來源保留契約 1/1、Edge Function 語法、Production build 與 `git diff --check` 均通過；完整既有口說契約 32/33，唯一失敗仍是既有手機操作列 CSS selector 斷言，與本批 OCR 選頁無關。
- PR #267 已合併至 `main` commit `9afec32`。正式 `speaking-content-manager` v47 為 ACTIVE，OPTIONS 回應 200、未登入 POST 正確回應 401。Cloudflare production build `300c1ec4-c035-4f3f-97e7-a46cab8382df` 成功，正式管理頁回應 200 並載入 `main.a6a88e55.js`／`main.69d89026.css`；production bundle 已確認包含保留頁碼、依逐字稿建稿、查看核准逐字稿及刪除草稿保留 OCR 的新版介面。未代替管理員建立、刪除、核准或發布任何題庫。

本次手機暱稱讀取與 7 天改名倒數修正（2026-09-23，正式部署完成）：

- `dev.alanenglish.com.tw` 原本不在 `student-social` Edge Function 的允許來源清單；手機從開發站讀取暱稱時會在 CORS 階段被瀏覽器攔截，iPhone Chrome／WebKit 因而顯示原始 `Load failed`，而 localhost 或正式站不會重現。已將開發網域加入明確允許清單，並將網路層錯誤改為可理解的中文重試提示。
- `nickname_settings` 現在回傳由伺服器依真實更名紀錄計算的 `nickname_change_available_at`。第一次設定暱稱不啟動冷卻；只有 `previous_nickname` 非空的實際改名才開始 7 天。冷卻中會停用輸入欄與按鈕，顯示台灣時間解鎖日期及天／時／分／秒即時倒數，時間到自動解鎖；後端 429 仍是最終限制並同步回傳解鎖時間。
- 不需 migration，不修改任何學生暱稱或歷史資料。`StudentSettings` 12/12、學生社交契約 7/7、`student-social` TypeScript 語法、Production build 與 `git diff --check` 皆通過。PR #265 已合併至 `main` commit `d998798`；正式 `student-social` v16 為 ACTIVE，dev 網域 OPTIONS 回應 200 並回傳正確允許來源，未登入 POST 正確回應 401。Cloudflare production build `5d7831ea-098f-4a63-9436-66e74da30665` 成功，正式設定頁回應 200 並載入 `main.afac771e.js`。尚未使用學生帳號觸發真實改名，避免變更正式帳號或啟動 7 天冷卻。

本次待發布草稿可變答案語音驗證修正（2026-09-23，正式部署完成；登入發布待驗收）：

- 唯讀核對正式 Workbook 3 新草稿：#77 P5、#78 P7、#79 P9 均已正確建立 7 題；#77 已人工核准，7 題示範語音也全部為 `ready`。草稿仍無法發布的根因是發布檢查拿含 `[你的名字]` 等欄位的答案模板，與 TTS 實際保存的自然範例文字（例如 `My name is Amy.`）逐字比較，因而誤判語音不完整。
- 發布驗證改為使用與 TTS 生成相同的 `spokenExampleText` 規則比較，不會重複產生已存在的語音；固定答案仍維持精確比對。待發布草稿新增「先產生並試聽示範語音」，人工核准後即可在發布前逐題試聽；若個別題目失敗，提示會顯示第一個實際錯誤原因。
- 不需 migration，不修改、核准或發布任何現有草稿。TTS 規則、管理頁 18/18、Edge syntax、Production build 與 `git diff --check` 皆通過；完整口說契約 31/32，唯一失敗仍是既有手機導覽 CSS selector 斷言，與本批無關。PR #263 已合併至 `main` commit `e40a561`；正式 `speaking-content-manager` v46 為 ACTIVE，OPTIONS 回應 200、未登入 POST 正確回應 401。Cloudflare production build `f6a54ec6-47d6-42e3-841d-2a1f045497cc` 成功，正式管理頁回應 200 並載入 `main.0cc61aab.js`，source map 已確認包含新版試聽操作與錯誤提示。未以管理員登入執行發布，#77 仍應由管理員逐題試聽後自行發布，#78／#79 須先完成人工核准。

本次 Workbook 3 原檔編號題數與可變答案修正（2026-09-23，正式部署完成；登入重跑待驗收）：

- 正式草稿 #74／#75／#76 與工作 #54～#56 已唯讀核對：新版固定配對正常執行且無 AI 錯誤，但 P5／P7／P9 只建立 3／4／1 題。核准原文實際各有 7 個編號題組；少題根因是前版把含姓名、年齡、拼字等底線的回答整題排除，錯把「不得猜答案」實作成「刪除題目」。
- 編號式文字問答改為一個原檔編號固定建立一題，因此 P5／P7／P9 預期皆為 7 題。底線轉成具名稱的可變口說欄位，例如 `My name is [你的名字].`、`He is [爸爸的年齡] years old.`；評分固定教材句型，但接受學生實際姓名、年齡與逐字拼名，不用 AI 猜內容。
- 同一頁重新建立新版時不再拿該頁舊草稿做跨關卡去重，避免新版只剩舊版缺少的題目；其他頁與已發布關卡仍維持去重。現有 #74～#76 保持未發布且不自動修改、刪除、核准或發布。
- 不需 migration；涉及 `speaking-content-manager`、`pronunciation-coach`、`speaking-tts-manager` 與管理頁。OCR 原檔實例規則 6/6、可變答案與示範語音、管理頁 18/18、Edge Function 語法、Production build 與 `git diff --check` 皆通過；完整口說契約 31/32，唯一失敗仍是既有手機導覽 CSS selector 斷言，與本批無關。
- PR #261 已合併至 `main` commit `742fe3e`。正式 `speaking-content-manager` v45、`pronunciation-coach` v23、`speaking-challenge` v37、`speaking-tts-manager` v31 均為 ACTIVE；四個 OPTIONS 回應 200，管理 Function 未登入 POST 正確回應 401。Cloudflare production build `dfa180a2-99f4-4739-bd26-8d35ea9f841a` 成功，正式管理頁回應 200 並載入 `main.be370014.js`，source map 已確認包含原檔編號題數及可變口說欄位新版介面。既有 #74～#76 仍保持未發布且未被修改；P5／P7／P9 的新 7 題草稿 ID 與逐題內容，待管理員登入後重新建立再唯讀核對。

本次 Workbook 3 P5／P7／P9 編號式文字問答深層修正（2026-09-23，正式部署完成；登入重跑待驗收）：

- 管理員於正式 v43 重新按兩輪後，遠端生成工作 #48～#53 顯示 P5／P9 已不再卡在 AI 格式驗證，卻以 `question_insert_failed` 結束；根因是 `text_qa` 候選寫入 `visual_aid: null`，但資料庫欄位要求非空 JSON 物件。P7 另有一輪仍為 `invalid_output`，因 AI 會改寫或合併同一編號內的問句、追問與回答，無法逐字通過核准來源檢查。失敗時後端已刪除剛建立的空題庫，未留下 0 題半成品草稿。
- 本機改為辨認核准 OCR 中「編號問句＋同題號回答」的純文字頁，直接依同一編號內的完整來源句建立 `text_qa`，不再呼叫 AI 猜問答配對，因此速度更快且不會產生教材外內容。含 `_____` 的姓名、年齡或個人資料答案整組安全略過，不拿後方無關完整句代替；候選 `visual_aid` 固定使用空 JSON 物件。
- 已核對本機預期草稿：P5 為 3 題（喜歡名字、暱稱、是否改名）；P7 為 4 題，其中 `Are you a boy/girl?` 保持單一題並接受完整 boy／girl 回答二選一，另有 fool、with me、love them；P9 為 1 題，兄弟姊妹問題接受獨生子女或同時有 brother and sister。`brother and sister` 是正確並列內容，不再誤判為 `He…her…` 類型的代名詞混搭。
- OCR／性別／Workbook 3 實例規則 6/6、管理頁 18/18、Edge Function 語法、Production build、release deploy preflight 與 `git diff --check` 通過；完整口說契約 31/32，唯一失敗仍是既有手機導覽 CSS selector 斷言，與本批無關。PR #259 已合併至 `main` commit `287ba25`；正式 `speaking-content-manager` 為 ACTIVE v44，OPTIONS 回應 200、未登入 POST 回應 401。Cloudflare production build `386236e2-413b-4f84-a783-05252bb085d4` 成功，正式管理頁回應 200 並載入 `main.8f352662.js`，bundle 已確認包含 `reviewed_numbered_text_qa`。Windows 瀏覽器操作核心重設後仍因缺少 kernel 資產無法啟動，因此未繞過管理員登入；P5／P7／P9 的實際新草稿 ID、題數與逐題內容仍待登入後重跑再唯讀核對，本批沒有自動核准或發布題庫。

本次 Workbook 3 P5／P7／P9 逐頁候選 `invalid_output` 修正（2026-09-23，正式部署完成；登入重跑待驗收）：

- 唯讀查核正式資料確認，P5、P7、P9 最近三次生成工作皆已完成 AI 呼叫並取得 14／17／18 個候選及 token 用量，但後端只要其中一題格式、來源句或性別規則不合格，就以 `invalid_output` 拒絕整頁，因此沒有建立單頁草稿；不是上傳、登入、額度或資料庫寫入失敗。
- 逐頁候選改為由同頁已核准文字決定題型：同時有完整問句與回答時固定使用「文字問答（無圖片）」。每題仍須通過來源原句、問答方向與性別一致檢查，但單一不完整候選只會被安全略過，不再讓其他有效題目一起失敗；進度結果會顯示建立題數與略過題數。
- 性別判定新增 father／dad／grandfather／brother 與 mother／mom／grandmother／sister 等家庭稱謂；有明確家庭性別的問句只接受相符完整答案，無性別線索時才可保留教材中成對且文法骨架一致的男性／女性答案。仍不猜測姓名、聲音或圖片，也不會自動核准或發布。
- 不需 migration，不修改或覆蓋既有草稿、已發布題庫及學生紀錄。OCR／性別規則 5/5、口說答案判定、管理頁 18/18、Edge Function 語法、Production build 與 `git diff --check` 已通過；完整口說契約 31/32，唯一失敗仍是既有手機導覽 CSS selector 斷言，與本批逐頁候選無關。
- PR #257 已合併至 `main` commit `3de995d`；Cloudflare production 已載入 `main.09bb3388.js` 並回應 200，正式 `speaking-content-manager` 為 ACTIVE v43，OPTIONS 回應 200、未登入 POST 回應 401。Windows 瀏覽器自動操作元件因本機缺少執行資產而無法使用既有登入狀態，因此未繞過管理員驗證；P5／P7／P9 的實際重新建立、草稿 ID 與題數仍待管理員重按一次後唯讀核對，不影響已完成的程式與部署驗證。

本次 Workbook 3 無圖片文字問答與性別答案規則（2026-09-23，正式部署完成）：

- OCR 逐頁產題新增 `text_qa`「文字問答（無圖片）」方向：同頁含完整問句與設計師回答句時，學生題面顯示問句並要求說出一個完整回答，不再把紅色答案文字拆成逐句朗讀題。新 OCR 會把清楚可見的紅字另存為 `[[RED_ANSWER: ...]]` 核對提示，但產題仍只能選用核准的完整英文句，不能把 `his/her` 等片段直接當答案。管理頁會標示題型，並分開顯示示範回答與「其他可接受的完整答案」。
- 性別判定只使用題目文字，不依姓名、聲音或不存在的圖片猜測。明確 `he／his／him` 只接受男性一致答案，明確 `she／her／hers` 只接受女性一致答案；沒有性別線索且教材提供 `he/she`、`his/her` 時，OCR 候選會展開並保留兩個完整、文法位置正確且性別一致的答案，學生答其中一種即可。
- `pronunciation-coach` 對 `text_qa` 使用示範回答加人工核對替代答案做精確比對；未在核准清單中的相反性別或 `He…her…`／`She…his…` 混搭不算答對。逐頁候選仍需人工核准，修改後會撤銷核准；已核准草稿才可產生示範語音及發布。
- 不需 migration，未修改既有草稿、已發布題庫或學生紀錄。OCR／性別規則 5/5、口說答案判定、管理頁與學生口說 React 45/45、Edge Function 語法、Production build 與 `git diff --check` 皆通過；完整口說契約 31/32，唯一失敗是既有手機導覽 CSS selector 斷言，與本批文字問答無關。
- PR #255 已合併至 `main` commit `e894e6c`；Cloudflare production build `5864dcb1-fce8-4350-8fc7-455147f37cd3` 成功，正式站載入 `main.0057c64b.js` 並回應 200。正式 `speaking-content-manager` v42、`pronunciation-coach` v22、`speaking-challenge` v36、`speaking-tts-manager` v30 均為 ACTIVE；四個 OPTIONS 回應 200，未登入 `speaking-content-manager` POST 回應 401。
- 既有 Workbook 3 草稿不會自動改寫；要套用新題型必須由管理員刪除舊的未發布草稿後重新建立，再逐題核對。新 OCR 才會產生紅字提示；既有核准 OCR 若保留 `he/she`、`his/her`，仍會由安全展開規則產生兩個一致的完整答案。

本次 OCR 逐頁建立草稿進度顯示（2026-09-23，正式部署完成）：

- 「依每頁建立候選草稿」執行期間會在來源卡即時顯示目前頁碼、已完成頁數／總頁數、百分比進度條，以及每頁的等待、處理中、AI 草稿、待人工補題或失敗狀態；按鈕也同步顯示例如 `逐頁建立 3/10`，不再只有無法判斷進度的「逐頁建立中」。
- 十頁仍採逐頁循序建立：每頁各自完成 Firebase 管理員驗證、OCR 頁面擷取、AI 出題、跨題庫重複句比對與草稿寫入。未改成平行請求，避免同一來源 section 的唯一版本號再次競爭碰撞；未修改資料庫、Function、既有草稿或學生資料。
- 驗證：管理頁 targeted 17/17、Production build 與 `git diff --check` 通過。PR #253 已合併至 `main` commit `21752cb`，Cloudflare production build `a2a3db3d-c694-435f-9262-0a116185843e` 成功；本批不需重新部署 Supabase Function。

本次 Workbook 3 逐頁草稿只建立 P1 修正（2026-09-23，正式部署完成）：

- 唯讀查核遠端 Workbook 3 P1～P10 生成工作後確認：P1 成功；P2、P5、P7、P8、P9 已由 AI 找到 1／14／13／1／18 題，但 `speaking_question_sets_unique_version (source_section_id, version)` 要求同一十頁來源的版本號不可重複，而舊邏輯卻讓每個新頁面都使用第 1 版，因此全數以 `question_set_insert_failed` 失敗。P4 的 10 題皆與既有題庫重複；P3、P6、P10 僅有填空或中文詞彙，沒有可安全直接朗讀的完整英文句。
- `speaking-content-manager` 現在以整個來源 section 的最新版本計算下一個唯一版本號，但 `previous_set_id` 仍只連到同一頁的上一版。正常頁建立 AI 題目；無完整句或全部重複的頁面仍建立 0 題「待人工補題」單頁草稿，保留原因與重複來源，且至少人工新增一題前不得核准或發布。
- 管理頁在已核准來源卡下永久顯示 P1～P10 每頁結果；0 題頁面的批次核准勾選停用並改顯示「打開補題」。未修改 schema、migration、RLS、既有題庫、發布狀態或學生資料。
- 驗證：管理頁 targeted 17/17、逐頁 OCR／版本號契約 3/3、Edge Function TypeScript 語法、Production build 與 `git diff --check` 均通過。完整口說契約另有一項既有手機導覽 CSS selector 斷言失敗，與本批逐頁建立修正無關。
- PR #251 已合併至 `main` commit `42529a2`；Cloudflare production build `fb5dad1c-5666-4caf-a157-3d62e4e140a4` 成功。正式 `speaking-content-manager` 為 ACTIVE v41，未登入 POST 實測回應 401。未代替管理員重新產生、核准或發布 Workbook 3 草稿。

本次 OCR 候選草稿單頁卡片修正（2026-09-23，正式部署完成）：

- 修正「依每頁建立候選草稿」已正確產生 `source_page_label = P1` 等單頁題庫，但「製作中草稿」仍用原始十頁 OCR section 顯示 `P1–P10（舊版跨頁）` 的誤導問題。逐頁 OCR／AI 候選現在依題庫的單一來源頁拆成獨立卡片，例如 P1、P2 各自是一個關卡；只有真正仍以跨頁來源建立的舊題庫才保留「舊版跨頁」。
- 此修正只改管理頁的列表投影與顯示，不修改既有題庫、來源 section、Supabase Function、schema、RLS、學生進度或發布狀態。管理頁 targeted 17/17、Production build 與 `git diff --check` 通過；localhost 已以現有 Workbook 3 草稿驗收，外層顯示「P1 · 所有格／P1 單頁關卡」，內層顯示「P1 口說練習」，不再誤標 `P1–P10（舊版跨頁）`。未替管理員核准或發布草稿。

本次整本 OCR 核對入口修正（2026-09-23，正式部署完成）：

- 「1 教材來源」新增「待核對 OCR 批次」，會直接列出尚未建立題庫的 `draft` 教材來源；管理員可逐批展開、校正 Unit／主題／頁碼與 OCR 文字、保留 `[[PAGE P頁碼]]` 標記並核准，不再因題庫尚未存在而被「製作中草稿」列表排除。
- 核准後沿用既有 `review_ocr_source` 流程移至「已核准教材頁面」；單頁可建立本頁 AI 草稿，含完整頁碼標記的十頁批次可按「依每頁建立候選草稿」。未修改資料庫、RLS、Edge Function、既有 OCR 文字、題庫或學生資料。
- 頂部「教材來源」待核對數量改以實際待核對來源加辨識失敗批次計算，避免同一 OCR 批次同時被 section 與 chunk 重複計數。管理頁 targeted 16/16、Production build 與 `git diff --check` 通過；localhost 管理員頁實際顯示 23 批真正 OCR 來源，其中 Workbook 3 的 P1–P106 共 11 批皆可展開，P1–P10 文字確認含 `[[PAGE P1]]` 至 `[[PAGE P10]]`，未勾核對聲明前核准按鈕維持停用。人工貼入的 Workbook 1 P26～P27 不會混入 OCR 清單。

本次學生口說小關卡頁碼優先顯示（2026-09-22，正式部署完成）：

- 學生 Workbook 關卡卡片不再在最前面顯示「課本／主題」與把頁碼縮成標題後方小標籤；有來源頁碼的關卡現在將 `P.4`、`P.14`、`P.100` 放在最左側第一個醒目區塊，主題／題型與程度維持為次要文字。
- 舊跨頁資料不被改寫；卡片會顯示實際來源範圍，例如 `P.18～20`、`P.35～36、60、99～100`。頁碼區改為可隨內容加寬，三位數頁碼不會被裁切；沒有來源頁碼的既有入門關則保留其分類標記。
- 驗證：學生關卡 React targeted 23/23、Production build 與 `git diff --check` 通過。PR #247 已合併至 `main` commit `17f7688`；Cloudflare production 版本 `d5e3e8d9` 已切換為 100%。以登入管理員的正式網址重新載入 Workbook 3 關卡列表，實際顯示 `P.4` 在卡片最左側，右側為「看圖補句」與「身體部位・國小中年級」。

本次主題小關卡不顯示頁碼（2026-09-22，正式部署完成）：

- 上一版把所有帶有 `source_pages` 的關卡都套用頁碼優先，連「主題練習」也顯示 `P.頁數`，不符合已確認的分類規則。現在只有「課本練習」使用頁碼前綴；「主題練習」在卡片最左側固定顯示「主題」，並保留名稱、主題／題型與程度作為其餘資訊。
- 驗證：學生關卡 React targeted 23/23、Production build 與 `git diff --check` 通過。PR #249 已合併至 `main` commit `c2523b9`，Cloudflare Workers build 已通過；正式網址 `/student/speaking-challenges/book/book-1?release=c2523b9` 回應 HTTP 200。此項僅改變學生卡片顯示，不改寫既有題庫、來源頁碼或學生進度。

本次 Workbook 3 P4 學生關卡圖片部署修復（2026-09-22，正式部署完成）：

- 正式資料唯讀核對確認題庫 ID `37` 的 10 題均有 `picture_gap_sentence` interaction、圖片連結、ready 私人 R2 物件及替代文字；圖片未遺失，也不需重新上傳或重新建立草稿。
- 前次判斷「只需重部署」不完整：v34 已包含 mixed 題面的輸出邏輯，但共用的關卡類型白名單把 metadata 的 `mixed` 轉為空字串，使學生 API 根本不查每題 interaction／私人圖片；同一漏判也讓這批題目的發音評分誤走一般句流程。
- 已將「關卡是 mixed」與「單題實際題型」分開處理：讀取時依每題已核准 interaction 取回短效私人圖片與補句音檔；評分與完成時也以該單題類型比對答案。題庫、R2 圖片、學生進度與資料庫均未修改。
- PR #245 已合併至 `main` commit `10f561c`；正式 `speaking-challenge` 為 ACTIVE v35、`pronunciation-coach` 為 ACTIVE v21。兩者 OPTIONS 均為 200、未登入 POST 均為 401。登入管理員的 P4 預覽頁重新整理後，第一題已實際顯示「一隻眼睛」私人圖片與「聽整句（每個挖空停 2 秒）」按鈕。

本次逐頁混合題型發布第二階段修復（2026-09-22，正式部署完成）：

- Workbook 3 P4 題庫 ID `37` 已完成內容審核，10 題與私人圖片皆完整。前一版 Function 雖已能處理 mixed 題組，管理頁發布按鈕仍把整組送到一般完整句語音；後端篩除 10 題看圖補句後又把「0 題完成」誤回報成功，直到真正發布時才因缺少 `question_prompt` 音檔被拒絕。
- 管理頁現在依每題 interaction 決定語音工作：混合題組會分別準備一般完整句與看圖補句停頓語音；沒有一般完整句時不再誤呼叫一般語音。後端若收到零題的一般語音工作會明確回傳錯誤，不再假成功。
- 看圖補句題面中的中文括號提示只供學生閱讀；送交英文 TTS 前只移除含中文／注音的括號片段，保留純英文括號，避免中文提示被誤念。
- 驗證：管理頁 targeted 15/15、語音契約 8/8、全部 Edge Function 語法、Production build 與 `git diff --check` 均通過。完整口說契約 29/30；唯一失敗仍是既有手機播放器 CSS selector 斷言，與本批發布／TTS 修正無關。PR #242 已合併至 `main` commit `49706f6`，Cloudflare production build `e280c243-42ca-4ce4-b48e-55aa9b6bb1cf` 成功，正式 `speaking-tts-manager` 為 ACTIVE v29；正式管理頁回應 200、Function OPTIONS 200、未登入 POST 401。本批不需重新 OCR、重新審核或變更資料庫，也未代替管理員產生付費 TTS 或發布 P4。

本次單頁 AI 草稿 30 題資料庫限制修正（2026-09-22，正式資料庫與 Function 已部署）：

- 正式 `speaking-content-manager` 記錄顯示，建立 AI 草稿在 2026-09-22 08:57:43 寫入生成工作時被 PostgreSQL `23514` 拒絕；原因是 Function 已允許單頁自動判斷 1～30 題，但 `speaking_generation_jobs_count_check` 仍限制 1～20。
- 新增 additive migration，將工作題數限制調整為 1～30；既有生成工作、草稿、正式題庫與學生紀錄不做更新或刪除。Function 同時把同類型 schema 未同步錯誤轉成可讀提示。
- 回復方式：先回復 Function；資料庫限制可維持較寬的 1～30 而不影響舊流程。若一定要縮回 1～20，必須先確認沒有 `requested_count > 20` 的工作紀錄，再用新的 migration 調整，不能直接刪除正式紀錄。
- Migration `20260922012056_allow_30_speaking_generation_questions.sql` 已精準套用並登記正式 history；查回 constraint 為 `requested_count >= 1 and <= 30` 且已驗證。正式 `speaking-content-manager` 已部署，未登入 POST 正確回應 401。
- 驗證：隔離 PGlite migration 2/2、全部 Edge Function 語法、Production build 與 `git diff --check` 通過。完整口說契約 29/30；唯一失敗為既有手機播放器 CSS selector 斷言，與本批資料庫／Function 修改無關。尚未使用管理員按鈕建立付費 AI 草稿，因此登入後生成結果留待管理員實機重試。
- PR #238 已合併至 `main` commit `103a464`；Cloudflare production build `c4632679-9afa-47ad-9d4d-a787c7bbcac6` 成功，正式首頁與 `/admin/speaking-content` 均回應 HTTP 200。

本次單頁 AI 草稿自動判斷題數（2026-09-22，正式部署完成）：

- 「建立本頁 AI 草稿」不再要求管理員預先選 3、5、8、10 或 12 題；AI 會先依單一已核准教材頁辨識實際的編號、完整句型與明確問答組，排除頁碼、標題、格線、作業指令與重複文字後建立 1～30 題草稿。
- 新草稿標記為 `ai_page_auto` 並保存偵測題數，只停留在「製作中草稿」。管理員須逐題對照原教材並核准後，才會進入待發布；修改任何題目會撤銷核准。一般題庫仍至少 3 題，只有單頁人工或單頁 AI 自動草稿可依頁面內容至少 1 題發布。
- 不新增 migration、RLS、Secret 或正式題庫資料；只調整管理頁與既有 `speaking-content-manager` 的生成、核准及發布驗證。
- 驗證：管理頁 14/14、自動題數契約 1/1、完整 Edge Function 語法、Production build 與 `git diff --check` 通過。PR #236 已合併至 `main` commit `409b827`；正式 `speaking-content-manager` 已部署，未登入 POST 回應 401。Cloudflare production build `a076f300-1ee5-4677-bf7f-2c9dd7340c73` 成功，正式首頁與管理頁均回應 HTTP 200。未自動建立、核准或發布任何題庫草稿。

本次口說題庫逐頁四區工作流（2026-09-22，正式部署完成）：

- 管理頁固定分為「教材來源／製作中草稿／待發布／已發布」四區，直接顯示各區數量；新關卡維持一個 Workbook 學生版頁碼對應一個關卡，舊跨頁題庫保留並清楚標示，不做破壞性改寫。
- 草稿依即時內容檢查自動分流；不完整項目以紅色清單逐題說明，完整草稿自動進入待發布。待發布按一次會先完成必要語音，全部成功後才發布，避免語音與正式狀態不同步。
- 一般已發布關卡可建立唯讀正式版的新版本草稿；A–Z 與正式來源鎖定模板維持來源重建規則。已發布版本可安全下架，歷史學生紀錄保留。
- 驗證：管理頁與服務 targeted 17/17 通過；Edge Function 語法與 Production build 通過，本機及正式網址的登入後四區介面驗收通過。Cloudflare production build `009ccb7` 成功，正式 `speaking-content-manager` 已部署，未登入 POST 正確回應 401。

本次整本教材 OCR 結構化輸出修正（2026-09-21，正式 Function 已部署並驗證）：

- 遠端 Workbook 3 的 P61–P70 OCR 衍生批次已確認完整上傳（4.46MB），前八次嘗試都在模型回覆解析階段失敗；這不是 500MB 上傳、R2 讀取或輸出 token 上限問題，P1–P60 的既有待核對文字不受影響。
- `speaking-content-manager` 以 Responses Structured Outputs 固定 OCR 的 `source_text`、`detected_pages`、單元與主題欄位；支援頂層文字、巢狀內容、巢狀文字值及已解析的結構化回覆。整本每十頁 OCR 的輸出上限為 16,000 tokens，保存的 OCR 文字上限為 60,000 字元。歌曲或韻文頁只保留歌曲名稱、教材單字與標題，歌詞正文統一寫為 `[歌曲歌詞略]`，避免要求供應商逐行重製完整歌詞。若供應商沒有產生可用文字，會安全回報 `ocr_output_empty`、`ocr_output_not_json`、`ocr_source_text_missing`、`ocr_response_incomplete`、`ocr_response_content_filtered` 或 `ocr_response_refused`，不再只顯示通用服務錯誤。
- 沒有 migration、RLS、資料修改或自動重試。正式 `speaking-content-manager` 已部署後，Workbook 3 P61–P70 第 10 次單獨重試成功：OCR 使用 9,791 input tokens／3,327 output tokens，已建立待人工核對來源 #44；不會建立或發布學生題目。
- 驗證：新增 OCR 合約通過，完整 Edge Function 語法檢查、Production build 與 `git diff --check` 通過。既有題庫合約測試仍有兩項與本批無關的基準失敗：管理頁舊標題與已移除的手機播放器 CSS 斷言。

本次整本教材 OCR 超大掃描頁保護（2026-09-21，已正式部署）：

- 整本教材仍限制 500MB／500 頁，但可包含高達 200MB 的單一原始掃描頁。瀏覽器會先保留完整原始 PDF，再只為超過 OCR 安全大小的十頁批次建立高品質 JPEG-PDF 衍生檔，避免將 100MB 以上的原始批次送進 Edge Function 後因記憶體而中斷。
- 轉換會逐步降低 OCR 副本的最長邊與 JPEG 品質，並顯示目前頁碼；若全部安全檔嘗試仍失敗，會指出精確頁碼範圍。單一來源與 OCR 衍生批次維持 20MB，原始教材不被降畫質、覆蓋或公開。
- 驗證：分割器與題庫管理 React targeted 2 suites／16 tests、Production build、`git diff --check` 通過；PR #225 的 Cloudflare build 成功，正式管理頁已顯示「單頁原始掃描可達 200MB」。既有題庫合約測試另有兩項基準失敗（管理頁舊標題與手機安全區舊斷言），與本批修改無關。自動化瀏覽器無權將本機 144.2MB PDF 傳入檔案選擇器，因此仍需由管理員人工按一次上傳以完成端對端驗收；未啟動 OCR、未建立草稿或學生內容。

本次管理員口說大挑戰評分示範（2026-09-20，已正式部署）：

- 管理員預覽已發布口說關卡時將可送出自己的錄音並取得 AI 評分；教師仍維持唯讀。管理員評分不會寫入學生進度、學生答題紀錄、XP／AE Points、A–Z 回合或每日 5 輪額度，僅保留既有供應商請求 ledger 以控制重送與成本。
- A–Z 管理員示範會在前端建立暫時的題目順序與本機聆聽完成狀態，不建立學生 A–Z 回合或聆聽紀錄。
- 驗證：管理員／教師角色契約 2/2、口說流程契約 7/7、Workbook 1 基礎答案契約、相關 React 測試 4 suites／52 tests、完整 Edge Function 語法檢查、Production build 與 `git diff --check` 均通過。PR #215 已合併至 `main` commit `51e1444`；`pronunciation-coach` 已重新部署，未登入請求正確回應 401，Cloudflare `main` build 成功，正式 `/student/speaking-challenges` 回應 HTTP 200。登入管理員的真實麥克風／Azure 評分仍待人工抽驗。

本次逐頁 OCR 草稿完整句去重（2026-09-20，已正式部署）：

- 管理員由 OCR 核對文字逐頁建立候選草稿時，`speaking-content-manager` 會先比對同一 Workbook 內所有未封存的草稿與已發布題庫。完整句會忽略大小寫、標點、全半形、空白與彎引號後進行精確比對；已存在的句子不再建立第二次。
- 被略過的題目會寫入新草稿的 `generation_metadata.duplicate_review`，題庫管理會顯示「略過的完整句 → 來源頁碼／題庫名稱 → 草稿或已發布」，讓管理員能判斷是否應人工調整。若整頁候選皆為既有句子，系統不會建立空草稿並明確回傳「全部題目都與既有題庫重複」。
- 不修改任何既有題庫、學生進度、資料庫 schema、migration、RLS 或 Secret。此規則只處理完全相同的句子，不會自動判定同義改寫；同時由兩位管理員建立相同頁面的極少數競態情況仍以既有頁碼草稿保護與人工審核為準。
- 驗證：題庫管理 React targeted 11/11、逐頁去重契約測試 1/1、完整 Edge Function 語法檢查、Production build 及 `git diff --check` 均通過。PR #212 已合併至 `main` commit `4c1dbd7`；`speaking-content-manager` 已重新部署，未登入請求正確回應 401，Cloudflare production build `ace89a04` 成功，正式 `/admin/speaking-content` 回應 HTTP 200。登入管理員建立候選草稿的實際去重結果仍待人工抽驗。
- 遠端草稿抽驗：管理員於 2026-09-20 建立既有人工核對來源的 Workbook 1 P26～P27「完整句與縮寫」草稿，題庫 ID `33`、第 1 版、9 題、狀態 `draft`。未核准、未發布、未建立學生紀錄；這筆固定來源草稿不會觸發 OCR 逐頁去重。Workbook 1 現有 OCR 批次仍為 0/12 批人工核准，必須先逐頁核對來源，才可安全驗收去重候選流程。

本次學生頭貼 Local Storage 切頁快取（2026-09-20，已正式部署）：

- 學生自己的 Navbar、我的設定與排行榜本人頭貼改為共用讀取 hook：元件掛載時同步讀取目前 Firebase UID 對應的 Local Storage 快取，再於背景接受遠端更新；不再因 React 換頁重新先顯示讀取動畫。
- 頭貼快取完成或更換頭貼後會發出同頁更新事件，已開啟的頁面會立刻由遠端短效網址切換為本機 Data URL；重新整理與切換學生頁也優先使用該預覽。快取縮圖最多 192px／360KB，原始大圖不會寫入 Local Storage；換帳號、登出與來源圖片改變時仍維持既有隔離及失效保護。
- 驗證：頭貼快取、快取 hook、頭貼顯示與設定頁 targeted 4 suites／17 tests、Production build 及 `git diff --check` 均通過。PR #211 已合併至 `main` commit `e15b3bc`，Cloudflare build `9258b7b5` 成功；正式根網域與 `/student/settings` 均回應 HTTP 200。登入學生的實際切頁快取體驗仍待人工驗收。

本次 OCR 逐頁候選口說草稿（2026-09-20，已正式部署）：

- 整本教材的每 10 頁 OCR 現在要求在核對文字中保留 `[[PAGE P頁碼]]` 標記。管理員核准整段文字後，可在題庫管理一次為該段每一頁建立個別「完整句朗讀」候選草稿；每頁最多 6 題、各自有來源頁碼與重複建立保護，一頁失敗不會回復已完成頁面。
- AI 只能以該頁核對文字的既有單字與句型出題，不會臆測圖片、補充教材外新單字或自動上傳圖片。若可明確看出需要圖片，草稿僅顯示裁切建議；管理員仍須使用本機 PDF 高解析裁切器自行框選、確認並上傳私人圖片。
- 候選草稿建立後必須逐題對照原頁，再按「已逐題對照原頁，核准內容」才可發布；題目修改會撤銷該草稿核准，但不會把已核對的整段 OCR 來源退回草稿。未新增 migration、RLS、Secret 或正式資料異動。
- 驗證：題庫管理／服務 targeted 2 suites、15 tests、完整 Edge Function 語法檢查與 Production build 通過。PR #210 已合併至 `main` commit `fe054f6`，其後 `cd8e32f` 修正 Function 的缺失括號並重新部署；Cloudflare 最新 `main` build 成功，正式根網域與 `/admin/speaking-content` 均回應 HTTP 200，未登入 Function POST 正確回應 401。未建立遠端草稿，登入後的管理員建立／學生練習流程仍待人工抽驗。

本次 PDF 高解析圖片裁切工具（2026-09-20，已正式部署）：

- 逐頁口說草稿的每一個看圖題新增「從 PDF 高解析擷取圖片」。管理員在瀏覽器本機選擇學生版或教師版 PDF、指定 PDF 實際頁次，再於高倍率渲染頁面拖曳框選單一圖片；輸出為最長邊 2400px、JPEG 品質 0.94 的 JPG，直接回填既有私人題目圖片欄位。未按「使用這張裁切圖片」前，PDF 與畫面渲染都不會上傳；建立草稿後仍走既有私人 R2、替代文字與發布前核對流程。
- 不採用「自動猜哪一張圖片」：同一頁常同時有插圖、題目文字與答案標記，沒有管理員指定目標時自動裁切會把錯誤素材帶入學生題目。此版讓管理員只需框選，不必先用外部截圖工具，仍能確保不包含相鄰圖片或大量白邊。
- 已加入固定版 `pdfjs-dist@3.11.174`，僅供管理員端 PDF 繪製與本機裁切；未改動 React、既有相依套件、資料庫、RLS、Secret 或正式資料。實際唯讀檢查：Workbook 1 學生版 119 頁、Workbook 3 教師版 106 頁，均為未加密 A4 PDF；Workbook 3 PDF 第 4 頁於 220 DPI 渲染可正常辨識多張獨立圖片。驗證：管理員表單 targeted 4/4、Production build 與 Cloudflare 最新 `main` build 成功；未建立遠端草稿，登入後實際裁切與私人上傳流程仍待人工抽驗。

本次逐頁混合題型口說草稿（2026-09-20，已正式部署）：

- 「從頭建立自訂口說草稿」改為「逐頁建立口說草稿」：一個學生版頁碼只建立一個小關卡，第一個已發布小關卡仍會自動出現在該 Workbook 的學生口說大挑戰中；同頁可以混合完整句朗讀、看圖完整問答、看圖補完整句。
- 建立前會以欄位紅框與摘要列出問題，並以第二次確認視窗顯示教材、單一頁碼、關卡、主題與逐題題型／內容／圖片大綱。建立動作只建立 `draft`，不會自動發布、建立學生紀錄或讓學生看到。
- 新版草稿的私有圖片仍逐題核對教材、來源頁與題型後才上傳至 R2；發布時完整句須有示範語音，看圖題須有私人圖片與替代文字，補句另須有每個挖空停兩秒的整句音檔。學生端僅在發布後取得短效圖片網址，且新版混合關卡按每題渲染原有練習流程。
- 驗證：管理員表單 targeted 3/3、學生口說既有 targeted 22/22、完整 Edge Function 語法及既有語音契約均通過，Production build 與 `git diff --check` 均成功。前端已由 Cloudflare 隨 `main` 發布，`speaking-content-manager` 已重新部署；未建立遠端草稿、未執行 migration，登入後的完整建立／發布流程仍待人工抽驗。

本次自訂口說草稿錯誤提示與建立前確認（2026-09-19，已正式部署）：

- 「建立未發布草稿」不再因資料不完整而無說明地停用；按下後會列出教材、頁碼、名稱、主題與逐題內容的確切問題，並在錯誤欄位及題目卡片顯示紅框。前端驗證已對齊 `speaking-content-manager` 的頁數、題數、問句、完整答案、可接受說法、圖片格式／大小及看圖補句規則。
- 看圖補句若輸入相鄰挖空，例如 `It is ____ ____.`，會明確提示連續答案（如 `my nose`）應合併成一個挖空，避免只看到無法建立卻不知道原因。
- 資料全部正確後先開啟第二次確認，顯示教材、頁碼、關卡、主題、活動類型、程度、題數及逐題草稿大綱；只有再按「確認建立未發布草稿」才呼叫後端。仍只建立未發布草稿，不會自動核准或讓學生看到。
- 驗證：表單 targeted 5/5、完整前端 75 suites／301 tests、Production build 與 `git diff --check` 均通過；390×844 與桌面版實際本機畫面確認錯誤紅框、可捲動草稿大綱、固定確認按鈕與關閉按鈕均未溢出。本批不修改 Supabase Function、migration、RLS、Secret 或正式資料。PR #208 已合併至 `main` commit `21f6d98`；Cloudflare production build `dac34c43` 五個階段皆成功，正式根網域 `/admin/speaking-content` 已登入驗收，空白送出會顯示 12 項確切錯誤與對應紅框，且沒有建立草稿。

本次 Workbook 3 首關自動目錄與全形挖空修正（2026-09-19，已正式部署）：

- 學生端的 Workbook 大關卡原本就是依已發布的 `speaking_question_sets` 動態分組，不需要先建立獨立的大關卡資料。管理員頁新增說明：任何已啟用 Workbook 的第一個小關卡正式發布後，學生端會自動出現對應教材卡；未發布草稿仍保持管理員可見、學生不可見。
- 修正中文輸入法輸入全形底線時「建立未發布草稿」持續停用的問題。前端與 `speaking-content-manager` 現在都接受半形 `_`、全形 `＿` 及相容底線字元，並在驗證與保存前統一為 `____`；仍維持 1～8 個挖空及完整句答案核對。
- 學生目錄、後端目錄與逐關解鎖共用相同穩定排序：先依來源起始頁、再依結束頁、最後依題庫 ID。相同起始頁時，單頁關卡會排在跨頁關卡前；未新增 migration、RLS、Secret 或正式資料異動。
- 驗證：管理員草稿／學生目錄 React targeted 2 suites／25 tests、foundation answer 契約與 progression 6 tests、完整前端 75 suites／299 tests、全部 Edge Function 語法、Production build 與本批 `git diff --check` 均通過。PR #206 已合併至 `main` commit `3223b2c`；`pronunciation-coach` v19、`speaking-challenge` v33、`speaking-content-manager` v28、`speaking-tts-manager` v27 及 `student-social` v14 均為 ACTIVE。五個未登入驗收請求皆回應 401。Cloudflare `main` build 成功，正式根網域、口說路由與 `app` 子網域皆回應 HTTP 200。

本次暱稱單一入口、口說練習名稱與頭貼即時快取（2026-09-19，已正式部署）：

- 公開暱稱只能在「帳號／我的設定」建立或修改；好友頁只保留戰績與在線狀態的公開範圍。`student-social` 的 `update_profile` 改為從資料庫取得現有暱稱，不再接受前端暱稱，避免繞過 `update_nickname` 的 7 天限制。
- 學生導覽的「開口說」已統一改為「口說練習」。頭貼快取改為依 Firebase UID 隔離的版本化記錄；學生上傳後把小尺寸圖片預覽轉成 Data URL 存入 Local Storage，重整後先顯示本機圖片，原始圖與私有路徑仍由後端管理；登出或切換帳號不會沿用前一位學生的頭貼。
- 現有 Supabase Functions 變更全數保留，未修改 migration、RLS、Secret 或 `verify_jwt=false` 的 Firebase 自訂驗證架構。完整變更已先合併至最新 `main`，再同步部署 `pronunciation-coach`、`speaking-challenge`、`speaking-content-manager`、`speaking-tts-manager` 與 `student-social`；Cloudflare 連動部署對應前端，避免共用模組、前端與後端契約不同步。
- 驗證：相關 React／快取 targeted 5 suites／36 tests、完整前端 75 suites／299 tests、社交契約 6／6、全部 Edge Function 語法檢查、Production build 與 `git diff --check` 均通過。PR #206 已合併至 `main` commit `3223b2c`，五個 Function 均為 ACTIVE 且匿名請求皆回應 401；正式網域回應 HTTP 200。

本次看圖補句多挖空與直接題面輸入（2026-09-19，已正式部署）：

- 「從頭建立自訂口說草稿」與圖片題庫編輯器改由管理員直接輸入學生實際看到的句型，以 `____` 標示 1～8 個挖空，並另填補好後的完整答案；後端會逐段確認固定文字順序，且每個挖空至少對應一個答案單字。
- 學生端原有句型 tokenizer 可同時顯示多個挖空，提示文字已改為每個挖空都要補上；停頓整句語音改為多段合成，每個挖空各插入精準 2 秒靜音，音檔版本升至 `picture-gap-leda-v4`。既有單一挖空題相容，單一 `The ____` 弱讀候選流程不變。
- 不新增 migration、RLS 或正式資料異動。答案契約、語音 8 項測試、管理員／學生 React targeted tests 11 項、完整前端 75 suites／299 tests、完整 Edge Function 語法及 Production build 均通過。PR #206 已合併；`speaking-content-manager` v28、`speaking-tts-manager` v27、其他相依 Speaking Functions 與 Cloudflare 前端均已正式部署。

本次封鎖保留好友關係（2026-09-19，後端已部署）：

- `student-social` 的封鎖動作不再刪除已接受的 `student_friendships` 紀錄，因此封鎖期間原有好友資料與戰績可保留；解除封鎖後，雙方直接回到一般好友狀態。只有「刪除好友」會移除已接受的好友關係。尚未接受的好友邀請會在封鎖時取消，避免封鎖期間仍可回覆邀請。好友名單中的已封鎖好友會以紅色「已封鎖」按鈕標示，且不可重複封鎖。
- 新增共用頭貼載入元件：Navbar、我的設定、排行榜以及好友搜尋／邀請／好友／封鎖與頭貼放大預覽，在圖片尚未成功載入前都顯示轉動動畫；載入失敗則停止動畫並回退既有名字首字或失敗提示。
- 社交契約 6/6、所有 Edge Function 語法與 Production build 均通過。已依既有授權例外從目前功能分支部署正式 `student-social`，未登入 overview 請求回應 401；未部署 Netlify。本批不含 migration、RLS 或既有學生資料異動；登入後雙帳號行為驗收仍待執行。

本次學生暱稱每週一次修改限制（2026-09-18，後端已部署；前端尚未部署）：

- `student-social` 會依伺服器端暱稱歷史的最近一次實際更名時間，拒絕 7 天內再次更換的要求，並以台北時間回傳下次可修改時間；初次設定與重送未改變的同一暱稱不消耗或觸發冷卻。
- 我的設定頁同步顯示「每 7 天只能修改一次」說明，並在送出新暱稱後顯示確認彈窗，只有按下確認才會寫入。React 設定頁／好友頁／暱稱驗證測試 25 項、社交契約測試 6 項、Edge Function 語法檢查及 Production build 均已通過。經專案擁有者明確同意的例外流程，已從目前功能分支部署正式 `student-social`；未登入 POST 驗證回應 401。未部署 Netlify，因此確認彈窗與前端說明仍只存在本機 build；本批沒有 migration、RLS 或既有學生資料異動。

本次好友搜尋公開上傳頭像（2026-09-18，後端已部署；前端說明尚未部署）：

- 經專案擁有者明確決定，`student-social` 的精確暱稱／好友碼搜尋現在也會為自行上傳的頭像產生 15 分鐘短效網址，不再要求雙方先成為好友；好友名單、封鎖、搜尋頻率限制與其他資料隱私規則不變。
- 好友頁文字與學生手冊已改為反映此公開範圍。社交契約 6/6、Edge Function 語法與 Production build 均通過；經已授權的功能分支例外流程，正式 `student-social` 已部署，未登入搜尋請求回應 401。尚未部署 Netlify，因此好友頁的新說明文字尚未出現在正式站；本批沒有 migration、RLS 或既有學生資料異動。

本次好友邀請、封鎖頭貼與取消邀請（2026-09-19，後端已部署；前端尚未部署）：

- 後端 overview 會為 pending 來／去邀請及已封鎖的對象產生上傳頭像短效網址；好友頁頭貼改為完整縮放，若圖片載入失敗會退回顯示暱稱首字，不會卡在破損圖片狀態。搜尋結果的頭貼另有專用 class，明確覆蓋搜尋按鈕通用內距為 `padding: 0`；已封鎖區塊新增可旋轉的展開箭頭，頭貼也可點擊放大。
- 已送出的好友邀請新增「取消邀請」；後端只允許原邀請者刪除仍為 pending 的指定邀請，並寫入 audit。取消邀請與封鎖頭貼 targeted React tests、社交契約 6/6、Edge Function 語法與 Production build 均通過；正式 `student-social` 已部署，未登入 overview 請求回應 401。尚未部署 Netlify，因此取消按鈕、圖片完整縮放、封鎖展開箭頭與載入失敗回退尚未出現在正式站；登入後雙帳號驗收待執行。本批沒有 migration、RLS 或既有學生資料異動。

本次學生頭像重新整理壞圖修正（2026-09-18，尚未部署）：

- 修正登入刷新時將私有 `user_image` 路徑寫入 Local Storage、再被 Navbar 與設定頁當作可直接顯示網址的問題。快取現在只接受短效簽名網址、Netlify 圖片網址或系統預設頭像路徑；私人 `avatars/...` 路徑會被略過。
- MainNavbar、我的設定與排行榜取得遊戲化摘要後會更新顯示 URL 快取。快取單元測試與 Navbar／設定／排行榜回歸測試 27/27、Production build 與 `git diff --check` 均通過。本批未改資料庫、R2、Edge Function 或正式資料，尚未 commit、Push 或部署。

本次學生暱稱不雅用語過濾擴充（2026-09-18，尚未部署）：

- 前端與 `student-social` Edge Function 同步加入台語常見辱罵、性器官指涉與諧音／空白變形的暱稱阻擋；保留既有長度、可用字元、禁用英文詞、重複暱稱與後端原子寫入規則。
- 新增前端驗證案例與 Edge Function contract assertions；前端相關 React tests 25/25、社交安全契約 6/6、全部 Edge Function 語法檢查、Production build 與 `git diff --check` 均通過。本批不新增 migration、不改 RLS、不寫入既有學生資料，且不部署 Function。

本次學生頭像 Local Storage 快取（2026-09-18，尚未部署）：

- 頭像上傳或選擇預設角色成功後，會同步更新 `ae-userimage` 與 `ae-profile-cache-v2`；學生 Navbar、我的設定及排行榜的「本人」照片會優先讀取這份瀏覽器快取，並由 React 個人資料 state 立即重繪，不必重新整理。
- 排行榜中其他學生與好友照片仍只使用各自 API 回傳資料，不會讀取目前使用者的快取。登出流程維持清除頭像與個人資料快取。
- 驗證：StudentSettings／LearningLeaderboard React tests 11/11、Production build 與 `git diff --check` 均通過；本批沒有 migration、Edge Function 或權限調整，尚未 commit、Push 或部署。

本次本機開發產物清理（2026-09-18）：

- `.gitignore` 新增 `/.codex-temp/`、`/build-p26/` 與 `/output/`，避免 Word／PDF 視覺驗收、舊版 Production build 及口說教材輸出再次出現在 VS Code Source Control。
- 已刪除未追蹤的 `.codex-temp` 11,368 個檔案（約 3.52 GB）及 `build-p26` 73 個檔案（約 27.7 MB）；`output` 的 62 個教材檔案完整保留在本機，只從 Git 變更清單排除。
- 驗證：Production build 與 `git diff --check` 通過；清理前後皆無已追蹤程式碼變更。

本次聽力播放動畫與看圖補句手機版面（2026-09-18，已正式部署）：

- 教材聽力 MusicCard 的播放中狀態改為置中的白色四條音樂等化器動畫，尺寸配合桌面 62px／手機 50px 播放按鈕；偏好減少動態效果時改顯示靜態等化器，不影響既有播放、暫停或有效聆聽判定。
- P22～P24 及日後同型的看圖補句關卡，在 700px 以下將句型固定為 20px，移除每個單字的淡藍色背景與多餘內距；A–Z、P14～P17 及其他口說題型不變。
- 驗證：targeted 2 suites／8 tests、完整前端 72 suites／279 tests、Production build、`git diff --check` 與 390×844 靜態視覺檢查均通過；手機句型計算值為 20px、單字背景透明、50px 播放鍵內的等化器為 26×24px，且無水平溢位。PR #203 已合併至 `main` commit `06e8bbc`；Netlify production deploy `6aad19383a7df1e5862c6715` 已 live，正式網域與唯一部署網址的首頁、口說路由及教材路由皆回應 HTTP 200，正式 CSS 已確認包含等化器、20px 手機句型及透明單字背景。未使用學生帳密，登入後真實音檔播放與 P22～P24 實機畫面仍待學生裝置快速驗收。

本次 CSV 登入卡 Word／PDF 匯出修正（2026-09-18，已正式部署）：

- 正式站 Word 下載在修正 `WidthType.DXA` 後仍出現 `Cannot read properties of undefined (reading 'CENTER')`；原因是 `docx` 的其他瀏覽器列舉物件同樣可能缺失。本批將 Word 產生器所需的對齊、框線、列高、分節、表格配置與垂直對齊改用 DOCX 規格固定值，並用測試同時模擬全部列舉缺失。
- CSV 建立成功區新增「下載 PDF 登入卡」，在瀏覽器本機以 A4 每頁 8 格產生 PDF；每格維持左側學生姓名、帳號、臨時密碼與兩組復原碼，右側 QR Code。既有 Word 下載與系統列印入口保留，啟用連結不送往第三方。
- PR #201 已合併至 `main` commit `6cba0bb`；targeted 3 suites／6 tests、完整前端 71 suites／277 tests、Production build、`git diff --check` 及兩個 Netlify 預覽皆通過。9 位虛構學生的 DOCX／PDF 各 2 頁已逐頁檢查，無文字或 QR Code 裁切；Netlify production deploy `6aad093c286132b7c43e3f50` 已 live，首頁、CSV 匯入路由與唯一部署網址皆回應 HTTP 200，正式 bundle 已確認包含 Word／PDF 按鈕、PDF MIME 與 Word 列舉相容性修正。為保留使用者當前一次性明文資料，本次未重新整理其既有頁面，也未建立或重發正式帳號做下載點擊驗收。

本次 CSV Word 登入卡下載 hotfix（2026-09-18，已正式部署）：

- 正式站點擊「下載 Word 登入卡」時出現 `Cannot read properties of undefined (reading 'DXA')`；原因是瀏覽器 bundle 執行時未取得 `docx` 的 `WidthType` 列舉，但 Word 產生器直接讀取 `WidthType.DXA`。
- Word 寬度型別改用 DOCX 規格的固定值 `dxa`，不再依賴瀏覽器可能缺少的列舉匯出；版面、學生資訊、QR Code 與下載檔名不變。新增模擬 `WidthType` 缺失的回歸測試。
- PR #199 已合併至 `main` commit `086119a`；targeted 2/2、Production build、`git diff --check` 及兩個 Netlify 預覽皆通過。Netlify production deploy `6aacfc40df360c0bc5678e01` 已 live。正式頁面重新載入後，原批次的一次性明文資料依既有安全設計清除，因此未建立或重發正式帳號來補做下載點擊驗收。

本次 CSV Word 登入卡與簡化一次性登入資訊（2026-09-18，已正式部署）：

- 分支 `feature/simplified-student-login-cards`。CSV 建立成功後新增 A4 Word 登入卡下載，每頁 8 格；每格左側集中學生中英文姓名、帳號、一次性臨時密碼與兩組復原碼，右側放大瀏覽器本機產生的 QR Code，並盡量填滿完整格子，既有 CSV 結果下載與列印入口保留。
- 臨時密碼由 12 位混合字元改為較短但仍不可預測的 8 位大寫英數分組格式；兩組復原碼改為不同的 6 位數。舊版長復原碼仍可使用，不採用帳號加固定字串。
- 恢復 Repository 遺漏、但正式 migration history 已確認於 2026-09-09 套用的 `20260909090000_secure_academy_recovery_codes.sql`：失敗嘗試以學生帳號記錄，每小時最多 5 次；復原碼以 5 分鐘 reservation 原子保留／消耗，資料表與 RPC 僅允許 service role。本批不需新增或執行正式 migration。使用者確認後，PR #197 已合併至 `main` commit `bc8c9ad`，`academy-student-manager` 已正式發布。
- 驗證：9 位虛構學生左右版 Word 範例由 Microsoft Word 匯出為 2 頁 A4 PDF，已逐頁並以第 2 頁 300 DPI 重查，確認左側資訊、右側大型 QR、第 1 頁 8 格及第 2 頁空白格線均無裁切或重疊；DOCX targeted 2/2、相關 targeted 3 suites／8 tests、完整前端 70 suites／274 tests、安全契約、全部 Edge Function 語法、PGlite migration 3/3、Production build 與 `git diff --check` 均通過。Build 僅有既有 Browserslist 與 Node deprecation 警告。Netlify production deploy `6aacf1a6391b972b52fd6f93` 已 ready；首頁與 `/admin/accounts/import` 的 GET 皆回應 HTTP 200。未使用真實學生資料建立帳號或測試復原碼。

本次教材聽力遊戲化介面與口說大挑戰每日五輪限制（2026-09-18，已正式部署）：

- 教材聽力頁改為「聽力冒險」彩色頁首，顯示完成音檔數與累計播放次數；MusicCard 使用輪替配色、任務編號、播放狀態與既有有效聆聽次數。這次只調整介面，不新增聽力次數解鎖口說關卡，也不更動 80% 有效聆聽與作業計次規則。
- 口說大挑戰改為每位學生每日（Asia/Taipei）最多 5 輪。進入關卡、查看題目或第一次正式送出錄音前離開不計次；同一輪的重錄、答錯重試與後續題目共用同一個 session，只在第一次有效錄音送出時由後端原子保留一次額度。
- 所有口說大挑戰錄音前後端都限制最長 12 秒，錄音中顯示剩餘秒數；教材／關卡列表的規則卡會持續顯示每日上限與今日剩餘次數，展開後說明送出才計次、同輪重錄不重複扣次及錄音上限。
- 新增 additive migration `20260918063338_speaking_challenge_daily_sessions.sql`：server-only 紀錄表啟用 RLS，撤銷 `public`／`anon`／`authenticated` 權限；`reserve_speaking_challenge_session_v1` 使用 student/date advisory lock、UUID 冪等鍵與 service-role-only 執行權，避免併發超額或同輪重複扣次。正式 migration 已套用並確認新表 0 筆、RLS 開啟、學生端無表或 RPC 權限；若需回退，可先回復前端與 Edge Function，新增紀錄表保留不用，不需刪除正式資料。
- 驗證：PGlite migration 3/3、口說安全契約與全部 Edge Function 語法、React targeted 6 suites／61 tests、完整前端 69 suites／272 tests、Production build 與 `git diff --check` 均通過；1280px 與 390px 靜態渲染未見橫向溢位或卡片重疊。PR #195 已合併至 `main` commit `d5394ca`；正式 `pronunciation-coach` v18、`speaking-challenge` v32 均為 ACTIVE，OPTIONS 200、未登入 POST 401。Netlify production deploy `6aacdac69745060008183354` 已 ready，首頁、口說列表與教材路由均 HTTP 200，正式 bundle／source map 已確認包含聽力冒險介面、每日五輪、同輪規則、12 秒限制及錄音倒數。未使用學生帳密，登入後實際錄音與今日剩餘次數仍待學生帳號快速驗收。

本次學生暱稱編輯入口可見性修正（2026-09-18，已正式部署）：

- 原本暱稱編輯卡排在學習榮譽、方案與教材權限後方，桌面首屏看不到，容易誤認為沒有功能。現在將「公開暱稱」輸入框與「儲存暱稱」按鈕直接放入最上方學生基本資料卡；下方卡片只保留本人可見的暱稱更改紀錄。
- 從後端載入既有公開暱稱後，上方學生顯示名稱會使用同一暱稱；成功儲存後輸入框、顯示名稱與歷史紀錄會一起更新。沒有暱稱或讀取失敗時，編輯入口仍會顯示並提供提示。
- 驗證：`StudentSettings` 10/10、完整前端 69 suites／272 tests、Production build 與 `git diff --check` 均通過。Build 僅有既有 `FiSquare` 未使用、Browserslist 與 Node deprecation 警告。PR #193 已合併至 `main` commit `3d1159f`；Netlify production deploy `6aacb2feb24ada0008894861` 已 ready，正式設定頁與唯一部署網址均回應 HTTP 200，正式 bundle 已確認包含最上方基本資料卡內的暱稱表單、歷史卡與既有後端 action。

本次學生暱稱編輯與變更紀錄（2026-09-18，已正式部署）：

- 學生「我的設定」新增公開暱稱編輯與自己的變更紀錄；2～20 字格式、不當內容攔截及全站唯一規則沿用好友系統。從「我的設定」或「好友與戰績」修改，都會在暱稱實際變更時留下舊值、新值、來源與時間；初次建立記為「首次設定」，既有暱稱不製造回填紀錄。
- 管理員「帳號管理」可按單一學生的「暱稱紀錄」查看目前暱稱及最近 100 筆歷史；教師與其他學生不能查看。歷史表啟用 RLS，撤銷 `public`／`anon`／`authenticated` 直連權限，只由 Firebase Token 驗證後的 Edge Function 依本人或管理員角色讀取。
- 新增 additive migration `20260918023325_student_nickname_history.sql`，以 server-only RPC 在同一交易更新社交資料與寫入歷史，並以 transaction advisory lock 避免同一學生併發更新產生不一致。正式資料庫已套用並登記此版本；已驗證資料表啟用 RLS、`anon`／`authenticated` 無讀取及 RPC 執行權，且沒有替既有暱稱偽造歷史紀錄。
- 驗證：隔離 PGlite migration 行為／權限 2/2、社交安全契約 6/6、React targeted 3 suites／19 tests、完整前端 69 suites／272 tests、全部 Edge Function 語法、Production build 與 `git diff --check` 均通過。Build 僅有既有 `FiSquare` 未使用、Browserslist 與 Node deprecation 警告。PR #191 已合併至 `main` commit `d296b1e`；正式 `student-social` v8、`membership-manager` v43 均為 ACTIVE，新增 action 的未登入請求正確回應 401。Netlify production deploy `6aacaa1ca454c983448fd489` 已 live，首頁、學生設定、管理員帳號頁與唯一部署網址皆回應 HTTP 200，正式 bundle 已確認包含學生設定與管理員暱稱歷史 action。未使用學生或管理員帳密更動正式資料，登入後實際修改及畫面仍待帳號快速驗收。

本次每週成長報告口說大挑戰整合（2026-09-18，已正式部署）：

- `weekly-report` 新增教材口說大挑戰的首次完成題數、本週首次通關數、累積通關數及實際發放 XP／AE Points；統計沿用伺服器保存的 `completed_at` 與遊戲化 ledger，不信任前端回報，也不因重複練習重複計算。
- 學生週報把口說大挑戰列為獨立第六種學習活動；每日圖改為六色堆疊長條，成果卡新增最近關卡題數進度與「繼續挑戰」入口，情境口說維持獨立顯示。
- 本批不需要 migration，不修改既有口說關卡、完成紀錄、獎勵政策或教材權限。口說統計契約 3/3、週報 React 回歸 1/1、全前端 69 suites／270 tests、全部 Edge Function 語法、Production build 與 `git diff --check` 均通過；build 只有既有未使用圖示、Browserslist 與 Node deprecation 警告。PR #189 已合併至 `main` commit `d7ca532`；正式 `weekly-report` v22 為 ACTIVE，Netlify production deploy `6aac9d97c6abea7185e64a7e` 已為 ready。正式受保護路由可正確導向登入頁；因沒有在本次操作中使用學生帳密登入，登入後桌面／390px 實機畫面仍待學生帳號快速驗收，主要渲染與 RWD 規則由 React 測試及 390px CSS 規則覆蓋。

本次公開首頁桌面登入按鈕修正（2026-09-18，已正式部署）：

- 已確認桌面版「登入」連結本身可被游標命中，但事件被手機 Offcanvas 的延後導頁流程攔截；桌面沒有側欄退場事件，因此只取得焦點而不切換網址。
- 導頁攔截現在只在手機側欄實際開啟時啟用；桌面登入改回 React Router 直接導頁，手機仍保留先收合側欄再切換的動畫。
- 元件回歸測試 3/3、公開頁桌面／手機 Playwright 10/10、Production build 與 `git diff --check` 均通過；build 只有既有未使用 import、React Router future flag、Browserslist 與 Node deprecation 警告。
- PR #187 已合併至 `main` commit `384ffca`；Netlify production deploy `6aac9670597bd4848dcf4683` 已 live。正式站實機確認桌面頂端登入、412px 手機快速登入及手機側欄登入都可進入 `/login`。

本次排行榜班級／綜合競賽與原名顯示（2026-09-18，已正式部署）：

- 學生排行榜新增「我的班級」與「綜合排行」切換，並保留本週、本月與總排行期間。學生的班級範圍由後端依登入者目前班級決定，不能用前端參數查看其他指定班級；綜合排行納入所有使用中且未封存的學生。
- 排行列有公開暱稱時以暱稱為主並補上帳號原名，沒有暱稱時直接顯示原名；維持既有頭像、班級、等級與 XP，未新增 Email、生日、家長資料、登入帳號或精確活動時間。
- 正式資料唯讀統計目前共有 9 個使用中學生帳號，其中 3 個有班級；低於既有排行榜 100 人上限。本批不需要 migration，尚未修改正式資料或部署 Edge Function。
- React 頁面與服務測試 3/3、後端範圍安全測試 3/3、全部 Edge Function 語法、Production build 與 `git diff --check` 均通過；build 只有既有未使用 import、React Router future flag、Browserslist、Node deprecation 與 TypeScript module-type 警告。
- PR #185 已合併至 `main` commit `3e4091d`；正式 `gamification` v16 為 ACTIVE，OPTIONS 200、未登入 POST 401。Netlify production deploy `6aac11f96dad8e5ae65fdda5` 已 live，正式排行榜路由回應 HTTP 200 並載入 `main.ff72e907.js`／`main.f5a426ef.css`。未使用學生帳密進行登入後實機驗收，互動與授權分支由 6 項自動測試覆蓋。

本次看圖補句「句尾挖空」語音修正（2026-09-17，已正式部署）：

- 已以正式資料唯讀查核 Workbook 1 P28「顏色」草稿：5 題句型均以 `____.` 結尾，對應語音資產全數失敗，後端錯誤為「語音文字不可為空白」。直接原因是句尾句號會先從 TTS 文字移除，空格右側因此成為空字串，舊流程仍嘗試呼叫第二段語音。
- 新版允許看圖補句在空格右側只有標點；後端只合成空格前文字，再附加精準 2 秒靜音，不把答案或句號送交 Google TTS。語音資產版本提升為 `picture-gap-leda-v3`，不覆寫或刪除既有私人音檔；管理頁若仍失敗會顯示後端實際原因。
- 語音契約 6/6、管理頁回歸 2/2、`speaking-tts-manager` 語法、Production build 與 `git diff --check` 均通過；build 只有既有未使用 import、Browserslist 與 Node deprecation 警告。PR #183 已合併至 `main` commit `65492bd`；正式 `speaking-tts-manager` v26 為 ACTIVE，OPTIONS 200、未登入 POST 401。Netlify production deploy `6aac062f84764d64770739f3` 已 live，正式管理頁回應 HTTP 200 並載入 `main.99c82c92.js`。本批不含 migration、RLS、題庫文字、圖片、發布狀態或學生進度異動；P28 草稿仍由管理員按「更新停頓整句女聲」後才會產生新版私人音檔。

本次教材 AI 口說題庫緊湊化與語音重試保護（2026-09-17，已正式部署）：

- 已確認管理員完成題目後仍看到「部分語音尚未完成；未完成內容已安全回復」的直接原因：自訂建立器把語音服務的 `processing`／部分失敗與題目或圖片建立失敗視為同一種錯誤，因而刪除剛完成的草稿。現在題目與必要圖片已保存後，語音未完成會保留草稿並自動帶回題庫管理；管理員可展開草稿使用既有語音按鈕重試，發布前的音檔完整性檢查不變。草稿或圖片本身建立失敗時仍維持安全回復。
- `/admin/speaking-content` 改為緊湊版：縮小頁首、工作區按鈕、卡片、篩選、表單與題庫列間距，移除重複的三步驟流程卡及目前題庫摘要。所有草稿與已發布題庫預設收合；點題庫列可展開，再點同一列可收合，並保留鍵盤焦點、`aria-expanded` 與 44px 主要觸控範圍。
- React 相關測試 2 suites／12 tests、Production build 與 `git diff --check` 已通過；build 僅有既有 `FiSquare` 未使用、Browserslist 與 Node deprecation 警告。同步修正早已過期的 P26～P27 第六個「建立草稿」按鈕測試斷言。PR #181 已合併至 `main` commit `eddecbd`；Netlify production deploy `6aac00e744b0c519c38b2c28` 已 live，正式管理頁回應 HTTP 200 並載入 `main.d99409cf.js`／`main.476ed333.css`。本批沒有 migration、RLS、Edge Function、題庫資料、私人圖片或學生進度異動；登入後桌面／手機自動視覺驗收因本機 Computer Use 核心缺少路徑而無法執行，互動行為由 React 測試覆蓋，仍建議管理員實機快速確認密度。

本次口說 TTS 句尾句號處理（2026-09-17，已正式部署）：

- 自訂口說題目可保留完整英文句號供畫面顯示與答案核對；送交 Google TTS 前會移除句尾英文句點、全形句點與省略號，避免語音把標點當成可朗讀文字。
- 看圖補句標準整句、`The` 弱讀候選與一般示範音檔皆提升語音版本，新產生時不會沿用修正前的私人 WAV 快取；既有音檔不刪除。
- `speaking-picture-audio` 5/5、全部 Edge Function 語法與語音合約、Production build、`git diff --check` 及 Netlify PR 預覽檢查均通過；PR #179 已合併至 `main` commit `fd54d17`，正式 `speaking-tts-manager` v25 為 ACTIVE，OPTIONS 200、未登入 POST 401。本批不含 migration、RLS、題庫內容或學生進度異動。

本次 Workbook 1「顏色與生活物品」主題關卡下架（2026-09-17，正式資料已安全封存）：

- 依專案擁有者要求，將 Workbook 1 題庫 ID `4`、第 1 版「03 顏色與生活物品」由 `published` 改為 `archived`；未刪除題庫、題目或學生紀錄，方便日後規劃新關卡。
- 正式資料查核確認原本 6 題與 6 筆學生題目進度仍完整保留；正式站管理員唯讀預覽已確認 Workbook 1 由 13 關降為 12 關，「主題練習」由 3 關降為 2 關，清單中不再出現「顏色與生活物品」。
- 本批沒有程式碼、migration、RLS、Edge Function 或 Netlify 部署變更。如需回復，可在確認內容後將同一題庫 ID `4` 狀態改回 `published`。

本次口說大挑戰 Workbook 第一層獎勵提示（2026-09-17，正式站已部署）：

- `/student/speaking-challenges` 的 Workbook 1／Workbook 2 彩色冒險卡新增「每關首次通關 30 XP／最多 3 AE Points」提示；「最多」表示只有符合既有在校生點數資格者會取得 AE Points，XP 與實際發獎條件不變。
- 獎勵數字由既有 `speaking-challenge` catalog 的唯讀 `reward_policy` 回傳，前端不自行決定或發放獎勵；本批不含 migration、RLS、題庫、學生進度或正式資料異動。
- `TextbookSpeakingChallenge.test.jsx` 22/22、口說題庫契約 26/26、全部 Edge Function 語法、Production build 與 `git diff --check` 均通過；build 只有既有 `FiSquare` 未使用、Browserslist 與 Node deprecation 警告。PR #176 已合併至 `main` commit `8263a41`；正式 `speaking-challenge` v31 為 ACTIVE，OPTIONS 200、未登入 POST 401。Netlify production deploy `6aabdfd18da2e678a12d9a26` 已 live，正式網域與唯一部署網址皆回應 200 並載入 `main.beded9a4.js`／`main.fa92e409.css`。正式站管理員唯讀預覽已確認 Workbook 1 與 Workbook 2 卡片均顯示「每關首次通關 30 XP／最多 3 AE Points」。本批沒有 migration、RLS、題庫、學生進度或正式資料異動。

本次口說大挑戰 Workbook 第一層冒險卡片（2026-09-17，正式站已部署）：

- 只重新設計 `/student/speaking-challenges` 的 Workbook 選擇層：新增彩色冒險主視覺、四組循環教材配色、卡通書本角色、關卡數、完成進度條與「開始冒險／繼續冒險／再次挑戰」狀態。整張卡片仍可點擊，鍵盤焦點與螢幕閱讀器教材／進度描述均保留。
- 桌面版採兩欄大卡片，手機／平板改為單欄橫式卡片並縮小插圖與文字；標題與按鈕設有尺寸上限。Workbook 內關卡列表、A–Z、P14～P24 題目、錄音、資料讀取、權限與題庫內容均未修改。
- 390×844 正式站驗收發現管理員專用「發布作業」浮動捷徑會壓到第二張 Workbook 卡片；手機第一層已隱藏該捷徑，管理員仍可從漢堡選單進入發布作業，桌面版與 Workbook 關卡列表不受影響。hotfix PR #174 已合併，正式手機畫面重新驗收後兩張卡片、進度及行動按鈕均完整可見且無重疊。
- `TextbookSpeakingChallenge.test.jsx` 22/22、最新 `main` Production build 與 `git diff --check` 均通過；新增教材配色、可存取名稱、進度值、行動文字與路由回歸測試。PR #172 與 hotfix PR #174 已合併，最新功能 `main` commit `e3b7fa2`；Netlify production deploy `6aabd1be4ca4af2df0337273` 已 live。正式站管理員唯讀預覽已確認兩本教材使用不同配色、桌面與 390×844 手機版無重疊，且卡片可進入原 Workbook 1 的 13 關列表；build 只有既有 `FiSquare` 未使用、Browserslist 與 Node deprecation 警告。本批沒有 Supabase、Edge Function、Firebase、權限或正式資料異動。

本次口說圖片固定 4:3 顯示與上傳預覽（2026-09-17，正式站已部署）：

- 口說大挑戰的一般輔助圖與 P21～P24 私人題圖統一使用 4:3 顯示框；學生桌面版上限 400×300 CSS px，手機版上限 320×240，窄於 360px 的裝置會保留左右 20px 並等比例縮小。圖片使用 `object-fit: contain`，不裁切、不拉伸，也不會因原始圖片過高擠壓句型與錄音按鈕。
- 管理員的已上傳圖片、學生畫面預覽及選檔後預覽使用同一套 4:3 規則；從頭建立、P21～P24 建立器與逐題草稿編輯器在儲存前即可看到實際顯示範圍。看圖補句文字仍依螢幕縮放，但桌面上限由 38px 收斂為 34px。
- A–Z 字母與 P14～P17 拼字關卡使用獨立版型，本批沒有修改其圖片、字體或互動；沒有資料庫、Edge Function、Firebase、權限、題庫內容或私人圖片異動。
- React 相關測試 6 suites／38 tests、Production build 與 `git diff --check` 均通過；build 只有既有 `FiSquare` 未使用、Browserslist 與 Node deprecation 警告。既有 `SpeakingContentAdmin.test.jsx` 仍有主線已知的「建立草稿」按鈕數量斷言（預期 5、目前介面 6），與本批圖片程式無關。
- PR #169 與圖片完整顯示 hotfix PR #170 已合併；最新功能 `main` commit `e1116d7`。Netlify production deploy `6aaba475c1c865783b64ce2b` 已 live，首頁與 P24 路由皆回應 HTTP 200 並載入 `main.fa92e409.css`。正式站實測桌面圖片內容框約 398×299（外框含邊線為 400×300）、412px 級手機約 317×238；圖片元素與 4:3 框尺寸一致且使用 `object-fit: contain`，下方整句、句型與錄音區未被擠壓。本批沒有 Supabase 或正式資料變更。

本次看圖補句整句播放與移除逐字點選（2026-09-17，正式站已部署）：

- 唯讀核對正式資料後，受影響的已發布關卡為 Workbook 1 P22（題庫 17，第 2 版，9 題）、P23（題庫 23，第 1 版，9 題）及 P24（題庫 24，第 1 版，8 題）；目前沒有其他已發布 `picture_gap_sentence` 題庫。日後由自訂建立器新增的同題型也套用相同規則。
- 正式資料的停頓整句音檔實際已全部 ready（P22 9/9、P23 9/9、P24 8/8）。無法播放的原因是正式 `speaking-challenge` v29 仍為舊版輸出，只回傳逐字音檔，沒有回傳 `sentence_audio_url`，前端因此將「聽整句」停用。
- 學生端改為只顯示不可點選的句型文字與「聽整句（空格停 2 秒）」；後端只簽發整句音檔短效網址，新草稿只產生並要求整句音檔。既有逐字音檔與資料表保留，不執行刪除或 migration。
- React 相關測試 4 suites／15 tests、後端與題庫契約 36 tests、全部 Edge Function 語法、Production build 及 `git diff --check` 均通過；build 僅有既有未使用 import、Browserslist 與 Node deprecation 警告。
- PR #167 已合併至 `main` commit `6a5261e`；正式 `speaking-challenge` v30、`speaking-tts-manager` v24、`speaking-content-manager` v27 均為 ACTIVE，OPTIONS 200、未登入 POST 401。Netlify production deploy `6aab8fd5725ffda191dfe4e0` 已 live；首頁、P24 路由與唯一部署網址皆回應 HTTP 200，正式站載入 `main.d3c38a3e.js`。本批未重產音檔、未修改題庫資料，也沒有 migration。

本次自訂口說草稿移除重複總確認（2026-09-17，正式站已部署）：

- 「從頭建立自訂口說草稿」移除最下方的「我已確認教材、頁碼、所有句子、答案與圖片正確」勾選框；教材、題組名稱、主題及各題必填內容完成並符合格式後，即可直接按「建立未發布草稿」。
- 頁碼範圍、完整句、唯一挖空答案、問句格式、圖片類型／大小與替代文字等實質驗證均保留；前端仍送出既有的內部確認標記以符合後端契約，因此本批不修改資料庫、RLS、Edge Function 或正式資料。草稿仍不會自動發布，既有逐題核准與發布條件不變。
- 新增 React 回歸測試 1/1、口說題庫契約 26/26、Production build 與 `git diff --check` 均通過；build 僅有既有未使用 import、Browserslist 與 Node deprecation 警告。PR #165 已合併至 `main` commit `662828d`；Netlify production deploy `6aab8b29b3a76fa8d17da600` 已 live，正式首頁、管理頁與唯一部署網址均回應 HTTP 200，正式站載入 `main.fa5bd6bd.js`。

本次 P22～P24 `The` 弱讀候選試聽與管理員單題套用（2026-09-17，正式站已部署）：

- 問題來源已確認：管理頁的「發音提示」只會顯示給學生，不控制 TTS；現行整句語音會把空格前的 `The` 單獨合成，即使固定 IPA `/ðə/`，孤立語境仍可能被聽成偏「搭」。本批不把英文改成錯誤的 `/lə/`，也不直接覆蓋學生音檔。
- P22～P24 以 `The ____` 開頭的題目新增管理員專用「比較 The 弱讀候選」：提供「自然弱讀（連句語境）」與「清楚弱讀（The 稍慢）」兩種私人 WAV，兩者都在同一次 SSML 合成中保留後半句與 2 秒空格。候選預覽只寫入私人 R2 並回傳 15 分鐘短效網址；管理員完整播放後才能按「套用到這一題」，並可隨時「恢復標準分段版」。草稿仍須依原流程核准發布，已發布版本不開放直接改題。
- 語音合約 5/5、新增 React 候選介面測試 1/1、`speaking-tts-manager` 語法、Production build 與 `git diff --check` 通過；build 僅有既有未使用 import、Browserslist 與 Node deprecation 警告。既有 `SpeakingContentAdmin.test.jsx` 為 9/10，唯一失敗是主線已知的「建立草稿」按鈕數量仍預期 5、目前介面為 6，與本批功能無關。
- PR #163 已合併至 `main` commit `58912f4`；`speaking-tts-manager` v23 為 ACTIVE，OPTIONS 200、未登入 POST 401。Netlify production deploy `6aab84fe0d93828935ef7934` 已 live，正式網域與唯一部署網址皆回應 200，並載入 `main.5e91e7ed.js`／`main.3b0b8b98.css`；正式 JS 已確認包含候選預覽、單題套用與標準版回復 action。系統不會自動替任何題目套用；管理員須在草稿逐題試聽並選擇，正式版本則先建立新版草稿、套用並核准發布。回復方式為同一介面的「恢復標準分段版」，既有私人音檔不刪除。本批沒有 migration。

本次登入後常駐 App Shell 與顯示快取（2026-09-17，正式站已部署）：

- 學生、老師與管理員登入後共用同一個常駐 Navbar／App 外框；切換內部 route 時只替換中央內容，lazy chunk 載入期間顯示局部「—」佔位，不再卸載並重建整個 Navbar。首次登入設定頁仍維持獨立全頁流程。
- 手機功能選單選擇登入區內頁面時，React Router 導航與 React Bootstrap Offcanvas 收合會在同一次點擊開始；離開登入區前往商城或客服時仍等退場完成再導航，避免外框切換造成殘影。
- 教材目錄與 XP 摘要採 Firebase UID 隔離的 stale-while-revalidate 顯示快取：新鮮資料立即使用，較舊但仍安全的資料先顯示再背景更新；排行榜與 Navbar 同時要求 XP 摘要時共用同一個進行中請求。登出會只清除該 UID 的 App Shell 顯示快取。快取不作為教材、作業、會員或角色授權依據，後端驗證規則未變。
- 相關 React 測試 6 suites／27 tests 全數通過；完整前端測試 62 suites 通過、1 suite 為既有 `SpeakingContentAdmin.test.jsx` 按鈕數量斷言（預期 5、目前畫面 6）失敗，與本批檔案無關。Production build 已通過，僅有既有未使用 import、Browserslist 與 Node deprecation 警告。PR #161 已合併至 `main` commit `c5f73c7`；Netlify production deploy `6aab79275948e62c9c54ae40` 已 live，正式站載入 `main.f12be562.js`／`main.3c2236e6.css`。412×915 正式站公開選單可正常開啟與關閉，Console 0 errors；登入後流程因未使用帳密，由 27 項自動測試覆蓋。本批沒有 migration、Edge Function、Firebase、會員權限或正式資料異動。

本次通用管理員口說草稿建立器（2026-09-17，正式站已部署）：

- 管理員可在「口說大挑戰製作中心 → 建立新關卡」直接選擇任何已啟用教材與 P1～P9999 的連續頁碼範圍，從零輸入 1～50 題內容；支援一般完整句、看圖完整問答、看圖補完整句三種互動，不再需要每一頁另寫固定範本或重新部署。
- 看圖題由管理員自行上傳 10MB 內 JPG／PNG／WebP 私人圖片並填寫替代文字；一般完整句與挖空句可在草稿階段預先產生私人 R2 語音。挖空題由管理員輸入完整句與唯一答案，系統建立唯一 `____`，只合成空格前後可見文字並嵌入精準 2 秒靜音，答案不會交給 TTS。
- 新草稿永遠維持未發布；少於 3 題、圖片未完成、語音未完成、頁碼越界、句子找不到唯一答案或未通過人工核對時，後端拒絕發布。既有 P21～P24 固定題數與頁碼限制仍保留。本批不新增 migration；已確認正式 migration `20260916140618` 存在。
- 題庫契約 26/26、React service test 4/4、Edge Function 語法／語音契約、Production build 與 `git diff --check` 通過；build 僅有既有未使用 import、Browserslist 與 Node deprecation 警告。PR #156 已合併至 `main` commit `eedb3e8`；`speaking-content-manager`、`speaking-tts-manager` 與正式 Netlify deploy `6aab5df0d744695a82d11142` 已發布。正式後台已確認建構器與三種題型完整載入；兩支 Function OPTIONS 200、未登入 POST 401。

本次 Workbook 1 P26～P27 頁碼式口說草稿（2026-09-17，正式站已部署並建立草稿）：

- 管理員「口說大挑戰製作中心 → 建立新關卡」新增 P26～P27「完整句與縮寫」入口；九題保留完整句與正確縮寫的等價回答，排除教材中容易造成孩子混淆的鴨子與橡皮擦題。
- 後端仍驗證 Firebase 管理員身分與 Workbook 1；建立動作可重複安全沿用同一份草稿。草稿帶有精確 `source_pages: [26, 27]` 與人工核准旗標，必須由管理員逐題對照後再核准，絕不自動發布或顯示給學生。
- 本批沒有 migration；`speaking-content-manager` 已部署至正式 Supabase，正式 Netlify deploy `6aab5683bcbad486ca278852` 已完成。正式站已建立 1 份未發布草稿「完整句與縮寫」，涵蓋 P26～P27、9 題；未上傳圖片、未核准、未發布。題庫契約 25/25、React service test 4/4、Edge Function 語法、Production build 與 `git diff --check` 通過。

本次口說題庫草稿刪除（2026-09-17，正式站已部署）：

- 管理員在「口說大挑戰製作中心 → 題庫管理」展開任何未發布草稿後，都可使用「刪除草稿」；不再只限 P21～P24 圖片題庫。二次確認會列出題庫名稱、版本與題數，並明確提醒不可復原。
- 後端仍重新驗證管理員 Firebase 身分與資料庫角色，並以 `status = 'draft'` 作為刪除條件；若草稿在確認期間已發布或狀態改變，刪除會被拒絕。已發布版本與學生進度不會走刪除流程，P21～P24 正式版本維持既有安全下架規則。
- 本批不含 migration，也不會自動刪除正式資料中的任何草稿；由管理員在頁面逐筆確認後才執行。固定測試站未部署。

本次口說大挑戰製作中心與 P21～P24 安全修訂（2026-09-16，已正式部署）：

- 功能分支 `feature/speaking-authoring-studio`、Worktree `D:\dev\AlanEnglish-worktrees\speaking-authoring-studio`。管理員頁面改為「題庫管理／建立新關卡／教材來源／OCR」三個互斥工作區；題庫可依關鍵字、Workbook 與狀態篩選，桌面版使用清楚的題目導覽＋編輯面板，手機版自動切成單欄，避免全部工具同時展開造成頁面過長。
- P21～P24 已發布題庫新增安全修訂流程：先複製為新版草稿，管理員可修改題組名稱、主題、各題內容與私人圖片，並新增、刪除、排序題目；P21～P23 必須回到 9 題、P24 必須回到 8 題且圖片／語音完整才可發布。草稿可以刪除；已發布版本只能封存，避免破壞學生歷史資料。
- 新增 additive migration `20260916151037_speaking_authoring_revisions.sql` 與 server-only `publish_speaking_question_set_revision_v1`。新版發布時會在單一交易中封存舊版並啟用新版；只有舊版已完整通關的學生會延續完成／解鎖狀態，部分進度、錄音與答題嘗試不複製、不重複發獎。前端不能直接執行該 RPC，仍由驗證管理員 Firebase Token 與資料庫角色的 `speaking-content-manager` 呼叫。
- 本批未部署固定測試站。React targeted tests 13/13、教材口說契約 24/24、Edge Function 語法與語音契約、Production build 及 `git diff --check` 均通過；build 只有既有 `SpeakingPronunciationRecorder.jsx` 未使用 `FiSquare`、Browserslist 與 Node deprecation 警告。PR #153 已合併至 `main` commit `9a8ad45`；正式 migration `20260916151037` 已套用並驗證 `anon`／`authenticated` 無 RPC 執行權，`speaking-content-manager` 已部署且 OPTIONS 200、未登入 POST 401。Netlify production deploy `6aaabb2caffcc310285dc4f4` 已 ready，正式 `https://alanenglish.com.tw/admin/speaking-content` 回應 HTTP 200 並載入 `main.29bab972.js`。

本次口說女聲與整句示範（2026-09-16，本機驗證完成，尚未合併或部署）：

- 口說題庫預設語音統一為 Google Chirp 3 HD `Leda` 女聲，不再依題目交錯男女聲。所有包含獨立單字 `the` 的新語音都以 IPA `/ðə/` 明確指定，避免供應商自行判斷造成音色與重音漂移；既有私人 R2 音檔不刪除，重新產生時以新版本雜湊建立並重新連結。
- P22～P24 保留可見單字逐字點讀，另新增「聽整句（空格停 2 秒）」：後端只把挖空句型的空格前後文字分別交給 TTS，再以 PCM WAV 嵌入精準 2 秒靜音後合成，未把 `answer_text` 或空格答案交給 TTS。學生只取得短效私人網址；整句或逐字任一音檔未完成時，新草稿不能發布。
- 新增 additive migration `20260916140618_speaking_picture_sentence_audio.sql`，只擴充 server-only `speaking_question_audio.purpose` 允許 `question_prompt`；尚未套用。尚未部署 `speaking-tts-manager`、`speaking-content-manager`、`speaking-challenge` 或 Netlify，正式站仍維持現況。
- 驗證：語音／2 秒靜音與學生輸出測試 9 項、口說內容契約 23 項、React targeted tests 15 項、全套 Edge Function 語法、Production build 與 `git diff --check` 均通過；build 只有既有 `SpeakingPronunciationRecorder.jsx` 未使用 `FiSquare`、Browserslist 與 Node deprecation 警告。

本次好友與戰績恢復（2026-09-16，隔離整合完成，尚未部署）：

- 從目前正式站使用的手機導覽基準 `c268e5e` 建立 `feature/restore-friends`，只移植原好友系統的六個功能／修正 commit，沒有合併含其他舊功能的 PR #105，也沒有覆蓋目前兒童首頁、首次登入、生日、家長 Email 驗證、口說、教材或 Navbar 效能修正。學生重新取得 `/student/friends`、完整暱稱／好友碼搜尋、邀請與接受、好友 XP／等級、在線隱私、私人頭貼短效預覽、刪除好友、封鎖、解除封鎖與檢舉；Navbar、首頁、設定及排行榜以公開暱稱優先，教師／管理／客服仍使用真實姓名。
- 安全邊界維持 Firebase Token 驗證的 `student-social` Edge Function；正式 Supabase 已確認 additive migration `20260908053030_student_social_foundation` 存在，社交資料表啟用 RLS 並撤銷 `anon`／`authenticated` 直連權限，正式 `student-social` v6 為 ACTIVE，OPTIONS 200、未登入 POST 401。本分支把暱稱讀取安全地疊加到現有 `membership-manager` 首次登入／家長驗證流程與現有 `gamification`，但尚未部署或更動正式 Functions。好友契約 5／5、Edge Function 語法、React targeted tests 6 suites／30 tests、Production build 與 `git diff --check` 已通過；`feature/restore-friends` 已推送至 GitHub，未建立 PR、未合併 `main`、未部署，仍待隔離站登入驗收。

本次進行中（2026-09-16，尚未合併或部署）：

- 手機導覽首屏效能第一批：學生 Navbar 側欄連結改為先導航、下一個畫面幀才收合側欄，避免 Offcanvas 收合動畫延後路由首屏。新增以 Firebase UID 隔離的短效 App Shell 快取：教材目錄 10 分鐘、XP 摘要 5 分鐘、通知 90 秒；有快取時先同步顯示，再於瀏覽器閒置時背景更新，無快取仍立即讀取。快取只改善畫面速度，不作為授權依據；後端 entitlement 與頁面資料仍照既有規則即時驗證。相關檔案：`MainNavbar.jsx`、`StudentNavbar.jsx`、`appShellCache.js`。`MainNavbar`／快取測試 12/12、Production build 與 `git diff --check` 通過；未改 Supabase、Firebase、Edge Function、會員權限或教材資料。Netlify production deploy `6aaa53bffd125e29e20548d2` 已 ready，正式首頁 HTTP 200 並載入 `main.3a7523b7.js`。

本次公開頁 Accessibility 修正（2026-09-16，已正式部署）：

- 修正公開首頁與登入頁共 16 個 axe `color-contrast` serious 節點：登入頁的歡迎標籤、說明、忘記密碼、啟用／復原／註冊／客服連結與版權文字改用符合 WCAG 2 AA 的色彩；首頁示範畫面、答題回饋、方案註記與頁尾輔助文字同步提高對比。方案比較表改為可由鍵盤取得焦點、以方向鍵水平捲動，並顯示可見 focus ring；公開手機 Navbar Toggle 改用 React Bootstrap 的中文 `label`，不再讀出英文 `Toggle navigation`。新增 4 項 Playwright＋axe 回歸測試，390px 行動版全數通過；沒有修改 Firebase、Supabase、權限、資料、音檔、付款或路由。功能 commit `8cbd750` 已快轉至 `main`；固定測試站 deploy `6aaa2f7ca1ae61ed7cda5c8f` 與正式站 deploy `6aaa2fbb07259d689d85ebc5` 均已 ready，正式 `https://alanenglish.com.tw/`、`/login` 均回應 HTTP 200，並在正式站重跑 4 項 Playwright 回歸測試全數通過。

本次英文班學生首次登入安全設定（2026-09-16，已正式部署）：

- 功能分支 `feature/student-first-login-onboarding`、Worktree `D:\dev\AlanEnglish-worktrees\student-first-login-onboarding`。CSV 建立成功後會為每位學生各自回傳一次性臨時密碼，保留既有 QR 啟用與復原碼；CSV 不再預先寫入未驗證的家長 Email。學生使用臨時密碼登入後，全站學生路由會強制導向三步設定：實際更換 Firebase 密碼、一次性設定生日、以 6 位數驗證碼驗證家長 Email。生日設定後由資料庫阻止再次修改；更換家長 Email 時只有驗證成功才原子替換，失敗或未完成時保留原信箱；付款流程只接受已驗證家長 Email。
- 新增 additive migration `20260916015253_student_onboarding_guardian_email_verification.sql`、server-only 驗證要求表、RLS／權限撤銷、寄送節流、錯誤嘗試限制與 HMAC code hash。現有家長 Email 已相容回填為已驗證，避免既有家庭突然被鎖定；正式資料庫已套用並確認 RLS、前端角色權限撤銷、4 個 RPC 與 migration 紀錄完整。`GUARDIAN_EMAIL_OTP_SECRET` 已使用隨機值寫入正式 Edge Function secrets，未寫入 Repository 或輸出其值。
- 正式 Edge Functions：`academy-student-manager` v30、`membership-manager` v42、`commerce-manager` v17、`billing-manager` v35 均為 ACTIVE；OPTIONS 與明確受保護的未登入 action 已驗收，四支皆回應 401。驗證：首次登入／設定／路由／CSV React targeted tests 5 suites、19 tests 全數通過；安全 contract、全部 Edge Function 語法、Production build 與 `git diff --check` 通過。Build 只有既有 `SpeakingPronunciationRecorder.jsx` 未使用 `FiSquare`、Browserslist 與 Node deprecation 警告。

本次教材 AI 口說題庫管理介面改版（2026-09-16，已正式部署）：

- 管理頁新增「今天要處理什麼？」任務入口，直接顯示待編輯草稿、已發布題庫、快速建立與教材匯入及其即時數量；題庫工作台視覺上提升到範本與 OCR 工具之前，讓管理員進頁面即可辨認正在編輯的題庫。桌面版擴充工作區寬度，手機版將快速入口依寬度切換為雙欄／單欄，三步製作流程壓縮為不佔高度的橫向提示。既有 OCR、人工核對、AI 產生、私人圖片、發布、Firebase／Supabase 權限及後端流程均未修改。固定測試站 deploy `6aa96b2631a6296e8c7baf13` 與正式站 deploy `6aa96c1eb6d6f77cb8e464cf` 均已 ready；正式 `https://alanenglish.com.tw/admin/speaking-content` 回應 HTTP 200 並載入 `main.e977bbed.js`／`main.d211ffcc.css`。

本次口說分類首關固定開放（2026-09-15，已正式發布）：

- 學生的「入門準備」、「課本練習」與「主題練習」改為三條獨立解鎖路徑；每個分類第一關固定可以挑戰，第二關起才要求同分類前面的關卡全部通關。前端列表與 `speaking-challenge` 後端使用同一規則，老師與管理員仍可直接預覽全部已發布關卡；不修改或刪除任何既有完成紀錄。`speaking-challenge` v28 ACTIVE，Netlify production deploy `6aa964cc7544c13e62bf5347` 已發布並載入 `main.c09bcf3a.js`。正式站已登入學生帳號驗收：主題第一關可進入、第二關因第一關既有通關紀錄而開放、第三關維持鎖定；課本區仍依自己的順序鎖定。

本次口說關卡歷史完成紀錄鎖鏈修正（2026-09-15，已正式發布）：

- 修正學生曾完成較後方關卡時，該歷史完成紀錄可能讓再下一關重新開啟的問題。現在同一本 Workbook 的解鎖鏈一旦遇到任何未完成或目前被鎖住的關卡，後續 P21 與主題練習都持續鎖定，不會被較後方舊完成紀錄重新打開；完成紀錄本身保留。前後端 regression tests 與 Production build 通過；`speaking-challenge` v27 ACTIVE，Netlify 正式 deploy `6aa961db0ba0b83a9e98cf49` 已發布。以正式站已登入學生帳號驗收，P15 未完成時 P16～P21 與全部主題練習皆顯示「先完成前一關」。

本次口說列表解鎖前端防護（2026-09-15，已正式發布）：

- 即使舊快取或 API 意外將後續題組標示為可進入，學生列表仍會依同一 Workbook 的實際順序檢查前一關是否完整通關；前一關未完成時，P21 與所有後續關卡一律顯示鎖定。老師與管理員預覽不受此限制。相關列表與 progression 測試、Production build 已通過；production deploy `6aa95f5bfc6de402b798dc78` ready，正式口說列表 HTTP 200 且載入本次 build 資產。

本次 Workbook 口說關卡線性解鎖修正（2026-09-15，已部署）：

- 學生在同一本 Workbook 中必須完成上一個已發布關卡，下一個關卡才會解鎖；課本練習與主題練習不再互相繞過順序。老師／管理員預覽模式維持可直接查看全部關卡。`speaking-challenge` Edge Function 已部署至共用 Supabase，版本 26、狀態 ACTIVE。

本次 Navbar 收合與路由載入改善（2026-09-15，已正式發布）：

- Navbar／學生 Navbar 在選取入口後立即關閉抽屜與下拉選單，避免點擊後殘留遮罩；大型管理、教材與口說頁改為路由層級延遲載入，降低首次下載量。教材、作業、通知、會員與 entitlement 仍由既有 API 即時驗證，未修改 Firebase、Supabase 或後端權限。相關測試與 Production build 通過；production deploy `6aa959647c0144b730fc5303` ready，正式學生頁 HTTP 200 且載入本次 build 資產。

本次學生浮動作業捷徑移除（2026-09-15，已正式發布）：

- 學生端不再於任何頁面渲染浮動「今日作業」捷徑，避免遮住教材、口說與一般頁面內容；學生仍可依既有 assignment entitlement 從 Navbar／更多的「我的作業」入口進入作業。老師與管理員的浮動「發布作業」快捷鈕維持原狀。沒有修改作業資料、班級隔離、Firebase、Supabase 或權限判定；相關元件測試、Production build 與 `git diff --check` 通過。PR #146 已合併至 `main` commit `e98ed5d`，production deploy `6aa94d954575d996f543f9c2` 為 ready，正式學生頁 HTTP 200 且載入本次 build 資產。

本次全站路由回頂修正（2026-09-15，已正式發布）：

- 新增 Router 層級的共用回頂處理。公開首頁、登入、商城、學生、老師與管理員每次切換到不同頁面路徑時，都會以非動畫方式回到頁面頂端；同頁表單、收合區塊、播放器、麥克風互動與資料載入不會觸發捲動。沒有修改 Firebase、Supabase、權限、資料、音檔或個別頁面內容。路由切換測試、Production build 與 `git diff --check` 通過；PR #144 已合併至 `main` commit `9d96f3f`，GitHub main deploy `6aa94afacc52b9000803e54a` 與手動 production deploy `6aa94b1f31a6297bc37bb015` 均為 ready。

本次手機口說大挑戰導覽修正（2026-09-15，已正式發布）：

- 修正手機進入口說大挑戰「全部教材」或單一 Workbook 關卡列表時，外層專注模式錯誤隱藏 Navbar 的問題。現在只有實際進入 `/student/speaking-challenges/:questionSetId` 小關卡時才收起頂端 Logo Header；教材列表與 Workbook 關卡列表會保留手機 Navbar 與既有底部導覽。教材播放器的口說範圍暫停／隱藏規則、學生解鎖、老師／管理員預覽、Firebase、Supabase 與題組資料均未修改。相關 React 測試、Production build 與 `git diff --check` 通過；PR #142 已合併至 `main` commit `5d6afc0`，Netlify production deploy `6aa945ff2d8c4f65f12aa34f` 與固定測試站 deploy `6aa94534263dfdfa7443d08b` 均為 ready。

本次 P21 管理員草稿（2026-09-15，未發布）：

- 管理員已在正式站「教材 AI 口說題庫」建立 Workbook 1「P21 看圖問答」第 1 版草稿，共 9 題，使用人工核對的完整問答與私人圖片。題組仍是草稿，學生端不可見；未產生 TTS、未發布，P22～P24 仍未建立。

本次 Workbook 1 管理員核准流程（2026-09-15，管理工具與後端已正式發布；P21～P24 題組仍未建立）：

- Phase 1 圖片內容核准流程新增 server-only 候選載入：P21～P24 的人工轉錄候選只由驗證管理員身分的 `speaking-content-manager` 回傳，不放入學生前端資料或公開 API；載入不寫資料庫。管理員須為每題補上核准圖片並逐題勾選，任何文字或圖片異動會撤銷該題確認，全部確認後才可建立 draft，仍不會自動發布。PR #140 已合併至 `main` commit `597ae41`；additive migration `20260915054923_workbook1_p23_p24_picture_templates.sql` 已套用，共用 Supabase 的 `speaking-content-manager` v20 與 `speaking-tts-manager` v19 均為 ACTIVE。Netlify 正式 deploy `6aa932fff976f1d91ce05dfd` 與固定測試站 deploy `6aa932768f71a641f8c6c641` 已發布，兩站資源雜湊均與驗證 build 一致。發布後資料庫確認 P21～P24 題組數仍為 0；本批沒有建立草稿、產生 TTS 或發布題組。
- Phase 1 圖片草稿題數防護已補強並正式部署：管理頁依教材來源固定產生 P21／P22／P23 各 9 列、P24 8 列，移除任意增刪題目入口；`speaking-content-manager` 同步以 page allowlist 驗證精確題數，避免只填三題或額外加入非教材題仍建立草稿。管理工具、migration 與相關 Function 已部署；題組建立與發布仍保留為管理員逐頁核准後的手動操作。
- 管理員與老師繼續使用學生端的 Workbook／關卡版型預覽所有已發布題庫；一般題在 staff 唯讀模式可直接使用上一題／下一題瀏覽，不需完成前題，且前端不呼叫學生完成服務、不寫進度、不發放獎勵。管理員「教材 AI 口說題庫」的草稿／已發布／全部篩選、目前編輯標示與單一展開工作台，以及 P21～P24 專用圖片草稿框架、精確題數防護與 server-only 候選載入均已由正式 `main` 發布；P21～P24 仍未建立草稿、產生 TTS 或發布題組。

本次規劃（2026-09-15，Phase 0～8 來源審閱完成；只有 Phase 1 管理工具已部署）：

- 已建立持續執行文件 `docs/speaking-content/WORKBOOK_1_SPEAKING_CHALLENGE_PLAN.md`，計畫名稱固定為「workbook1口說大挑戰」。計畫以學生版 119 頁為顯示頁碼、教師版 109 頁為交叉核對來源，分成基準鎖定、P21／P22 圖片基礎、句型／顏色／問候、數字／時間、Be 動詞／身體、生活／家庭、冠詞／位置、人物／疑問詞及最終挑戰九個階段；永久保護既有 A-Z、P14 至 P17、循序解鎖、staff 預覽、私人資產、一次性示範音檔及後端答案權威。下一步只先執行 Phase 0 唯讀基準盤點，再利用本次提供的兩份 PDF 完成 P21／P22 來源、圖片、名詞、完整答案與 accepted responses 核對。未經管理員核准不發布；本批沒有 migration、Edge Function 或 Netlify 操作。
- Phase 0 唯讀基準已完成並保存於 `docs/speaking-content/WORKBOOK_1_PHASE_0_BASELINE.md`：Workbook 1 目前 8 個 published、4 個 draft 題組；正式 curated template key 無重複；A–Z 題組 ID 7 的主音檔維持 `ready`、26 段；P21／P22 題組仍不存在且未發布；既有 A–Z、P14、P15 等進度已依穩定 question set／question ID 記錄。2026-09-15 以全題組範圍重新盤點後，確認共有 12 筆 2026-09-07 的舊 attempt 仍帶私人錄音 object key 且未標記刪除：題組 ID 2 為 5 筆、題組 ID 4「03 顏色與生活物品」為 7 筆；原基準只統計後者，並非問題持續新增。此項仍分類為 P1 歷史資料保留問題；現行 Function 新寫入不再保存錄音，但在確認 R2 物件、回復方式及取得正式資料刪除授權前不自行清理。本批仍未建立題庫、未發布 P21～P24、未執行 migration／Function／Netlify 部署。
- Phase 1 來源轉錄已開始：學生版 P21 已確認 9 個圖片物件，但原頁沒有把各圖片綁定 Mary's 所有權或 Yes／No，候選內容只採可直接核對的 `What is that?`＋`It is a ...`；學生版 P22 與教師版 P19 已交叉確認 9 個 A-I 圖片補句。P23／P24 另有 J-R 與 S-Z 延伸題，後續必須使用各自來源頁與 template key，不能偽裝成 P22。逐題候選問答、完整句與 alt text 已寫入人工核准清單；圖片使用權、最終用詞與管理員核准仍未完成，因此沒有建立草稿、上傳圖片、產生 TTS 或發布。
- Phase 1 P23／P24 來源轉錄及管理框架已完成並正式部署：學生版 P23／教師版 P20 的 J-R 共 9 題、學生版 P24／教師版 P21 的 S-Z 共 8 題，均已記錄挖空句型、候選主詞、完整句、alt text、單複數與需人工確認的圖片用詞。專用流程使用 `workbook_1_p23_picture_gap_v1` 與 `workbook_1_p24_picture_gap_v1`，並擴充 source page／template allowlist 與測試，不會共用 P22 template。Additive migration 與相關 Function 已部署；管理員確認用詞與圖片權利前仍不建立正式草稿、不上傳圖片、不產生 TTS、不發布。
- Phase 2 來源審閱已完成：學生版 P26～P28、P32、P34～P36、P85 已與教師版可對應頁面逐頁核對，整理為「完整句與縮寫、顏色快問快答、客廳裡有什麼、看情境說問候、禮貌回答」五個候選關卡。逐題提示、主要答案、accepted responses、alt text、同義物件、個人回答與排除理由已寫入 `docs/speaking-content/WORKBOOK_1_PHASE_2_CONTENT_APPROVAL.md`；歧義顏色、沒有答案的箭頭圖、過時用語、負面干擾選項及學生／教師版後段不一致都不會被 AI 猜成正式答案。尚待管理員核准，沒有建立草稿、TTS、migration、Function 或部署。
- Phase 3 來源審閱已完成：學生版 P39、P40、P42～P43、P46～P50 已與教師版可對應頁面核對，整理為看圖數量、近／遠複數物品、英文算術、整點時間、數字代碼與動物數量七個候選關卡；逐題完整答案、accepted responses、alt text、數字正規化與隱私排除規則已寫入 `docs/speaking-content/WORKBOOK_1_PHASE_3_CONTENT_APPROVAL.md`。模糊運算符、單複數矛盾、可能是真實格式的電話號碼及索取父母電話題均不列入必過內容；P40／P50 無教師版同版頁，圖片名詞與 P39／P49 數量仍待管理員複核。未建立草稿、TTS、migration、Function 或部署。
- Phase 4 來源審閱已完成：學生版 P51、P53、P55、P57、P59、P64、P66、P78 已與教師版 P46、P48、P50、P52、P54、P58、P60、P71 核對，整理為人物 Be 動詞、This、That、It 與身體部位五個候選關卡；教材錯句只作提示，後端標準答案固定使用修正後的完整句，主觀評價、未明示姓名及圖片不清項目不納入必過題。P78 的十二條箭線在兩版都無答案且互相交叉，管理員逐題核准並重製清楚標記前不建立草稿。完整清單位於 `docs/speaking-content/WORKBOOK_1_PHASE_4_CONTENT_APPROVAL.md`；未建立題庫、TTS、migration、Function 或部署。
- Phase 5 來源審閱已完成：學生版 P60、P70～P71、P73、P75、P79～P80、P87、P90、P100 已與教師版可對應頁面核對，整理為早晨、下午、晚上與虛構家庭樹四個候選關卡。P60／P70／P80／P90 因沒有固定角色配對答案，只列非計分暖身；P79 的舊式稱謂／婚姻分類排除；P100 在去品牌、家庭假設與不自然台詞的改寫核准前暫緩。逐句候選答案、accepted responses、數字／縮寫正規化、隱私與刻板印象護欄已寫入 `docs/speaking-content/WORKBOOK_1_PHASE_5_CONTENT_APPROVAL.md`；未建立題庫、TTS、migration、Function 或部署。
- Phase 6 來源審閱已完成：學生版 P82、P84、P89、P92、P94、P96、P109 已與教師版可對應頁面核對，整理為字母冠詞、名詞冠詞、代名詞 Be 動詞、`in/on/under` 與 `here/there` 五個候選關卡。字母冠詞依實際字母名稱開頭音判定；P84 不自然末題、P89 外貌評價及 P92／P94 的高難度、羞辱性／家庭假設句均排除。逐題答案、accepted responses、位置箭頭複核與兒童容錯護欄已寫入 `docs/speaking-content/WORKBOOK_1_PHASE_6_CONTENT_APPROVAL.md`；未建立題庫、TTS、migration、Function 或部署。
- Phase 7 來源審閱已完成：學生版 P99、P101～P106、P108 已與教師版 P90～P96、P98 核對，整理為工作／地點、工作／地點／身分、Who／Where、疑問詞與教材角色年齡五個候選關卡。`What are you?` 的自然 adapted 版本需管理員核准；P99、P103、P104 的錯誤選項、純抄寫與不適合兒童的羞辱／外貌內容均排除。逐題問答、accepted responses、數字正規化與個資護欄已寫入 `docs/speaking-content/WORKBOOK_1_PHASE_7_CONTENT_APPROVAL.md`；未建立題庫、TTS、migration、Function 或部署。
- Phase 8 來源審閱已完成：學生版 P111～P114、P117～P119 已與教師版 P101～P104、P107～P109 核對。P111 整理八題指示詞候選；P112 前六題與 P114 的遠近資訊不足，管理員逐題核准前不建立；P113 純抄寫排除。P117～P119 只作技能覆蓋參考，最終挑戰改由後端從學生可用、已核准且已發布的前置口說題建立 12 題不可變 round snapshot，不直接匯入外貌／家庭假設或錯誤干擾句。完整規則位於 `docs/speaking-content/WORKBOOK_1_PHASE_8_CONTENT_APPROVAL.md`；至此 Phase 0～8 來源審閱完成，但仍未建立新題庫、TTS、migration、Function 或部署。
本次口說關卡返回層級修正（2026-09-15，正式站發布）：

- 修正小關卡頂端返回箭頭、A–Z／拼讀／圖片題離開、一般題最後完成及通關彈窗硬編碼返回口說根目錄的問題。現在只要題組含教材資料，就會回到該 Workbook 的關卡列表；只有舊資料缺少教材識別時才安全回到全部教材。未修改進度、判分、解鎖、Firebase、Supabase、migration 或 Edge Function。

本次口說關卡列表樣式修正（2026-09-15，正式站發布）：

- Workbook 關卡列表取消滑鼠 hover 的位移、陰影與變色，避免孩子誤以為滑過即代表選取；整體列表外框圓角由 24px 收斂為 5px。鍵盤 `focus-visible` 外框保留，鎖定、完成與可挑戰狀態，以及學生逐關解鎖、老師／管理員預覽權限均未變更。無 Firebase、Supabase、migration 或 Edge Function 變更。

本次播放器專注修正（2026-09-15，正式站發布）：

- 修正第一版仍可點擊 48px 音樂圖示重新播放教材的專注漏洞。學生進入口說大挑戰的教材列表、關卡列表或任何小關卡時，教材音檔會立即暫停，MusicPlayer 與播放入口完整隱藏，也不再為播放器預留底部空間；曲目與目前時間仍保留，離開口說範圍後才恢復播放器。手機版一般頁面的教材摘要與上一首／播放／下一首控制鍵仍採同一垂直對齊基準。無 Firebase、Supabase、R2、migration、Edge Function 或權限邏輯變更。

本次口說列表版面改善（2026-09-15）：

- Workbook 關卡列表移除重複的大型頁首、獨立返回卡與第二個 Workbook 標題，合併為同一列的「全部教材／教材名稱與解鎖提示／完成進度」精簡工具列；手機窄版只保留返回箭頭但維持 44px 觸控範圍。關卡分類與第一張關卡更早進入首屏，完成、可挑戰與鎖定狀態仍沿用既有後端資料及逐關解鎖規則。桌面、平板與手機共用相同資訊層級，沒有修改 Firebase、Supabase、migration、Edge Function 或教材權限。

本次正式發布（2026-09-15，口說大挑戰互動與教材層級）：

- 口說大挑戰改為先選 Workbook、再查看該教材的關卡與主題；教材與單一關卡都有可返回的網址。學生在口說範圍內不再看到會遮住內容的浮動「今日作業」，但 Navbar／更多選單的作業入口與既有權限規則維持不變。非 A–Z 關卡改為先啟用麥克風、再依說話音量顯示錄音光暈與清楚的送出評分動作；A–Z 的既有自動流程沒有變更。所有進入教材或小關卡的路由會回到頁面頂端。關卡頂端與完成結果僅在後端回傳實際獎勵資料時顯示 XP，避免前端誤導學生。PR #133 已合併至 `main` commit `a08db53`，Netlify production deploy `6aa8b4c5c17405000800f42a` 已 ready。無 migration、無 Edge Function、無權限邏輯變更；相關 React 測試 28/28、Production build 與 `git diff --check` 通過。

本次口說列表 UI 調整（2026-09-15）：

- 學生口說大挑戰的「遊戲規則」改為預設收合，只保留一列清楚的查看按鈕；學生需要時點擊才展開「選一關、看題目、開口說」三步驟，再次點擊可收起。控制項提供 `aria-expanded`、鍵盤 focus、展開方向提示及手機至少 44px 的觸控範圍；老師與管理員唯讀預覽仍不重複顯示學生規則。PR #131 已合併；Netlify production deploy `6aa8ad75fddd040009e58e8b` 已 ready，正式站載入 `main.3f972ae0.js`／`main.1b4a1697.css` 並確認摺疊元件結構存在。無 migration、無 Edge Function 變更。

本次正式修正（2026-09-15）：

- 修正 P14～P17 第一題發音已由 `pronunciation-coach` 依兒童容錯判定通過後，`speaking-challenge` 在保存完成進度時又用舊版嚴格轉寫規則重判，造成 409 並讓學生看到「口說大挑戰暫時無法開啟」的問題。完成服務改讀取最近一次由伺服器保存的 `answer_match`，不接受前端傳入正誤值，因此兒童容錯判定與進度保存一致，漏字／多字／換序仍不會通過。PR #129 已合併；`speaking-challenge` v25 為 ACTIVE，OPTIONS 200、未登入 POST 401。無 migration、無前端變更，P21／P22 維持未發布。

本次正式發布（2026-09-15）：

- Workbook 1 P14～P17 看字拼讀的兒童容錯判定：保留字母數量與順序必須完全正確、漏字／多字／換序仍不通過；當 Azure 整句轉寫不可靠時，後端會改核對所有候選中的逐字母對齊結果，以平均清楚度 45、單字母最低 20 作為兒童發音容錯。逐字母已對齊但分數不足或資料不完整時標記為「系統沒有聽清楚」，不算學生答錯、不跳題也不保存完成，並使用練習提示音請學生把字母稍微分開再試。A–Z 關卡、題庫答案、Firebase／教材 entitlement、原始錄音不保存與費用限制均維持不變；無 migration。`pronunciation-coach` v16 已 ACTIVE，OPTIONS 200、未登入 POST 401；Netlify production deploy `6aa8a57ed61b3671e6165931` 已 ready，正式站載入 `main.e78a7fcf.js` 並確認新版判定標記存在。P21／P22 維持未發布。

本次正式發布（2026-09-14，release integration）：

- 正式站 release branch `integration/production-speaking-membership` 同時包含 Workbook 1／A–Z 口說大挑戰與學生會員頁修正：學生端不再顯示「等級晉級」入口，舊 `/student/level` 安全導回排行榜；有效在校英文班學生的「方案與功能」頁保留既有權限與 AI Premium 狀態，但不顯示延續使用、功能加購、付款／訂閱管理、續訂或到期取消按鈕。英文班外的會員與離校生付款流程維持不變。未重新執行 migration、未重新部署 Edge Function，P21／P22 維持未發布。

本次進行中（2026-09-14，固定測試站與正式站已部署，待登入學生驗收）：

- 為避免後續學生導覽部署覆蓋 Workbook 1 口說前端，已從目前 `main` 建立 `integration/workbook1-speaking-recovery`，並整合 `codex/workbook1-speaking-challenges` 的完整前端與測試歷史。衝突只在學生 Navbar 與文件：保留已正式發布的排行榜起點、教材載入穩定化與頂部頭像直達我的設定，同時保留口說詳細關卡隱藏頂端 Logo Header 的專注模式。固定測試站 deploy `6aa7d7d6395dbb8889ddfc18` 與正式站 deploy `6aa7d93973f9c37439632e1c` 均已 ready，首頁與口說大挑戰路由 HTTP 200；共用 Supabase 已登記的 additive migrations 與 ACTIVE Speaking Edge Functions 不會重跑或先行部署；P21／P22 仍保持未發布。

本次進行中（2026-09-14，尚未部署）：

- 分支 `fix/academy-membership-ui`：學生端已移除「等級晉級」導航入口與獨立頁面；舊 `/student/level` 網址安全導回排行榜，鎖定教材不再指向已移除的頁面。有效在校英文班學生的「方案與功能」頁保留已取得權限與 AI Premium 狀態，但不顯示「延續使用與功能加購」、付款／訂閱管理、續訂、到期取消或加購按鈕；英文班外的會員與離校生原有付款、到期與自助訂閱流程維持不變。未修改 Firebase、Supabase、Stripe、membership 後端或權限判定。

本次正式發布（2026-09-14）：

- 學生 Navbar 的「我的教材／教材」入口在 Firebase 登入後或重新整理時固定保留；學生登入起點、Logo 與 Navbar 第一格改為排行榜，並移除重複首頁入口；頂部姓名／頭像直接前往「我的設定」。PR #121 已合併 main，正式站部署與首頁、`/student/dashboard`、`/student/leaderboard`、`/student/settings` HTTP 驗收皆成功。

本次進行中（2026-09-13）：

- 口說大挑戰專注模式與手機帳號捷徑：進入任何 `/student/speaking-challenges/:questionSetId` 小關卡後，頂端 Logo Header 與其保留空間直接收起，關卡的返回／名稱／進度列改貼齊頂端；回到口說大挑戰列表才恢復完整導覽。學生手機右上角姓名首字頭像由開啟抽屜改為直接前往「我的資料與頭像設定」，底部「更多」保留原抽屜及所有功能。沒有改動角色、會員、Firebase、Supabase、發音、音檔或任何後端邏輯；相關 Navbar、關卡與 A–Z 元件測試通過，待 Production build、推送與固定測試站視覺驗收。
- Workbook 1「00 A–Z 大小寫挑戰」手機版版面收斂：A–Z 首頁移除重複的大型耳機圖示與標題，改由返回箭頭、關卡名稱與「先聽完／已聽完可挑戰」狀態組成精簡關卡列；字母卡仍為 5 欄大小寫配對，並保留現有的大字、導聽亮起、單一主音檔與開始／重新聽操作。往下捲動時，僅 A–Z 關卡列接替並置頂，學生 Navbar 會暫時收起，避免兩個固定列重疊或佔用太多手機高度；桌面、其他口說關卡、Firebase、Supabase、音檔與自動收音／判分流程不變。新增 UI 契約測試、`WorkbookOneFoundationChallenge` 22／22、Production build 與 `git diff --check` 通過，功能 commit `fdaa04d` 已推送。固定測試站 deploy `6aa791f688403eb94697ca5f` 已 ready，首頁與 `/student/speaking-challenges/7` 回應 HTTP 200；待以已登入學生帳號完成 412px／桌面視覺與真實麥克風驗收。
- Workbook 1 A–Z 學生體驗第二批（固定測試站已部署，正式站未部署）：手機介紹頁改為每列五張大字 `Aa`～`Zz`，大小寫均清楚置中；完整播放目前主音檔後，新增 server-only 導聽完成紀錄，綁定學生、題組版本與 audio fingerprint，後續可直接開始，換主音檔會自動要求重新導聽。A–Z 回合新增一次 server-side retry：第一次辨識錯誤顯示「系統剛剛聽到」與同題提示，維持麥克風串流並於三秒後自動再試；第二次錯誤才安全歸零。additive migration `20260914000000_speaking_alphabet_intro_progress.sql` 已套用並登錄至 shared Supabase，所有新資料表與 RPC 僅授權 service role；`speaking-challenge`、`pronunciation-coach` 已部署，無憑證 CORS preflight 均回應 200。固定測試站 deploy `6aa75d48008e5761ae48d44c` 已載入 `main.4fdbfa47.js`。2026-09-14 hotfix 已部署 `speaking-challenge` v22：導聽紀錄查詢補回主音檔完整性驗證所需的私人物件與大小 metadata，修正已核准的 Leda 主音檔被誤判「未完成或已過期」而無法開始播放；`pronunciation-coach` v15 已在字母題型中把 Azure 轉寫的 `0` 或 `zero` 視為 O，避免孩子正確朗讀 O 卻被誤判。教材口說契約 23/23、Edge syntax、production build 與 `git diff --check` 成功；尚待具 Workbook 1 與發音資格學生在真實裝置完成 E2E 驗收。P21／P22 維持未發布。
- Workbook 1 A–Z 字母卡視覺調整：大小寫字母改為在卡片內水平與垂直置中，桌面字級由 19px 放大為 24px、卡片高度提高為 56px；700px 以下手機版字級由 16px 放大為 19px、卡片高度提高為 46px，維持每列七張且不改播放、評分或權限邏輯。`WorkbookOneFoundationChallenge` 20／20 tests、production build 與 `git diff --check` 通過；固定測試站尚待更新後進行視覺驗收。
- Workbook 1 A–Z Leda 自然女聲已核准並套用學生版本：管理員核准時的 500 錯誤確認為 `speaking-tts-manager` 漏引入 `alphabetAudioSequenceValid`，已補上 import、加入契約回歸與安全診斷後部署 v18。使用者已完成人工試聽並選定 Google Chirp 3 HD Leda；server-only 原子 RPC 已將候選 `1c4138c5-597e-44fb-a63b-8b2f2c1ce8f2` 設為 `active`，同步學生 `alphabet_master` sequence，並保留舊 sequence 快照供回復。資料庫 postflight 確認 Leda 主音檔為 36.660 秒／1,759,740 bytes／26 段且 sequence 為 `ready`；固定測試站學生頁已能顯示 `Aa`～`Zz`、可用的「開始聽 A–Z」與鎖定中的「開始挑戰」，不再出現 26 個標準發音未準備錯誤。相關 helper／題庫契約 29／29、管理 UI／service 13／13、全 React 54 suites／216 tests、Edge syntax、production build 與 `git diff --check` 通過；本批未合併 `main`、未部署 Netlify 正式站，P21／P22 保持未發布。
- Workbook 1 A–Z 女聲品質修正待部署固定測試環境：因既有 26 個 Autonoe 獨立字母音檔在 I、J、K、L、N、R、S、V、Z 出現語調、情緒或音量不一致，改為 Google Neural2-F 在單一請求中連續念完 A–Z，固定 0.82 倍速、音高與音量，並用 26 個 server timepoint 保留分段播放。新音檔先存為私人 R2 候選，不會碰目前學生版本；管理員必須完整播放到結尾並再次確認，後端重新驗證固定模板、版本、voice、26 段 manifest 與 R2 大小後，才原子切換且保存舊 sequence 快照供緊急人工回復。舊的逐字母組裝 API 已停止對外使用，草稿發布與學生讀取同時相容現行 legacy sequence 與經核准的新 candidate。新增 server-only additive migration `20260913180000_speaking_alphabet_audio_candidates.sql`，PGlite 成功驗證原子切換及版本錯誤整筆回滾；相關 helper 5／5、題庫契約 23／23、管理 UI／service 13／13、全 React 54 suites／216 tests、Edge syntax、production build 與 `git diff --check` 通過。尚未套用 migration、部署 Function 或固定測試站，也尚未產生／核准真實候選；P21／P22 保持未發布。
- Workbook 1 A–Z 自動語音挑戰已部署固定測試環境：分支 `codex/workbook1-speaking-challenges` checkpoint `3b771c2` 已推送，介紹頁字母格改為 `Aa`～`Zz`，且只有介紹頁可以播放單一 A–Z 主音檔。正式挑戰移除指定字母提示音、手動開始／停止錄音與送出按鈕；同一輪只取得一次麥克風串流，以瀏覽器本機音量偵測逐題切出短音訊，自動送評並前進，完成、失敗、切到背景或離開時關閉。回到列表前新增「本輪紀錄不會存檔」確定／取消對話框。管理員已完成缺少的女聲來源並重建主音檔；資料庫 postflight 確認題組 `id=7` 的 `alphabet_master` sequence 為 `ready`、26／26 段皆符合 Autonoe 女聲 policy、單一 voice、44.367 秒、2,129,644 bytes。`speaking-tts-manager` v13 與 `speaking-challenge` v18 均為 ACTIVE；後者 OPTIONS 回應 200、無憑證 POST 正確回應 401。全前端 54 suites／216 tests、題庫契約 22／22、Edge Function syntax、production build 與 `git diff --check` 已通過。固定測試站已具備本批前端；尚待具 Workbook 1 與發音資格的學生在真實手機完成單一主音檔播放、持續麥克風、自動切段送評、答錯重來與離開確認 E2E。本批未合併 `main`、未部署 Netlify 正式站；P21／P22 仍保持未發布。
- Workbook 1 單一 A–Z 主音檔已發布至固定測試環境：分支 `codex/workbook1-speaking-challenges` checkpoint `9ead34d` 已推送。共用 Supabase 已套用 server-only additive migration `20260913170000_speaking_alphabet_audio_sequences` 與原子 claim migration `20260913173000_claim_speaking_alphabet_audio_sequence`；管理端將既有 26 個私人 R2 字母 WAV 一次組成 42.327 秒、字母間隔 800ms 的單一主音檔（2,031,724 bytes），並保存 26 段伺服器時間碼，`provider_requests=0`。學生只取得一個短效 signed URL 與可播放區段，不會每次收聽重新生成，也不會收到私人 object key。題組 `id=7`「00 A–Z 大小寫挑戰」已由管理員發布，26 題完整；`speaking-tts-manager` v12、`speaking-content-manager` v17、`speaking-challenge` v17 均為 ACTIVE，OPTIONS 回應 200、無憑證 POST 回應 401。固定測試站 deploy `6aa672b250d7dc23888fdf2d` 已發布本批前端；P21／P22 仍無正式題組並保持未發布。本批未合併 `main`、未部署 Netlify 正式站；尚待具 Workbook 1 與發音資格的學生完成一次真實播放、分段挑戰、錄音與通關 E2E。
- Workbook 1 基礎口說正式後端已部署、題組尚未發布：經使用者明確授權，正式共用 Supabase 已依序套用並登記 `20260912143926_workbook1_speaking_visual_assets`、`20260913013037_speaking_pronunciation_request_ledger`、`20260913023814_speaking_foundation_round_sessions`、`20260913113000_workbook1_foundation_template_uniqueness` 四個 additive migration。Postflight 確認六張新表均啟用 RLS，`anon`／`authenticated` 無表讀取權，六支新 RPC 均為 `security invoker` 且只允許 `service_role`，12 個索引及兩個 constraint 全部有效；新表與 P21／P22 題組仍為零資料。`pronunciation-coach` v13、`speaking-tts-manager` v10、`speaking-content-manager` v15、`speaking-challenge` v16 均為 `ACTIVE` 且維持 Function 內 Firebase ID Token 驗證；四支 Function 的 OPTIONS 均為 200、無憑證 POST 均為 401。沒有建立題庫、呼叫付費語音／發音評分或上傳 R2；P21／P22 明確保持未發布。本批未合併 `main`、未部署 Netlify 正式站；A–Z／P14–P17 仍須另行建立及人工核准發布後，才能在固定測試站進行真實麥克風 E2E。
- Workbook 1 基礎口說闖關：分支 `codex/workbook1-speaking-challenges` 從 `origin/main` commit `02f0b442` 建立，並只套入 Speaking 視覺提示、換題同步與台灣國旗修正 5 個相關 commit。第一個 checkpoint 已完成 A–Z 教學／3 秒辨識關與 P14～P17 四個逐字母拼讀關的管理員 curated draft、完整洗牌、答錯整輪歸零、重聽／重玩及後端精確字母序列比對。第二個 checkpoint 已完成 P21／P22 通用學生端看圖框架、P21 完整問答與 P22 完整句伺服器核對、P22 可見單字點讀，以及尚未套用的私人圖片／互動答案／逐字音檔 additive migration；學生回應不含正確答案或私人 R2 object key，圖片與語音未全部 ready 時後端拒絕發布。第三批新增管理員人工內容清單、逐題私人圖片直傳、檔案簽章驗證、P22 可見單字預先產生語音及中途失敗安全回復；P21／P22 不開放通用題目編輯器，避免顯示句型與後端完整答案不同步。唯讀正式資料核對已確認 P14～P17 的 `book_page_spiral_review_content` 均為 `published` 且已人工核對，共 46 個單字；P17 正式內容只有 one～twelve，因此已移除舊 OCR 草稿多出的 `thirteen`。後端會在建立、沿用與發布時重新比對最新來源版本、題序及答案，來源鎖定題庫不能用通用編輯器修改，並新增未套用的 active template 唯一索引。此來源表的建立 migration 目前已拆至未合併的 PR #120，故 PR #119 在該 schema 進入 `main` 前必須維持 Draft；正式資料雖已有該表，仍不能忽略 Repository migration dependency。學生題庫 catalog、指定題庫與送出發音評分現在都會在讀取答案、簽發私人 R2 網址或呼叫 Azure 前，重新核對該生的逐本教材 entitlement；未授權學生不能取得題目或產生付費請求。另新增尚未套用的 server-only pronunciation request ledger migration，由資料庫以每位學生 advisory lock 原子保留評分額度，將成功、供應商失敗、無法評分與內部失敗全部計入限流，且不保存原始錄音。Repository 及正式來源仍沒有 P21／P22 各題的實際核准圖片、名詞及完整答案，所以尚未建立正式圖片題庫。相關 React 8 suites／31 tests、題庫契約 19／19、教材 entitlement 契約、基礎答案契約與全部 Edge Function 語法已成功；完整 React 回歸與 production build 將在本 checkpoint 提交前重跑。Draft PR #119 的自動 Netlify Deploy Preview 已 ready，但只含前端；Migration 未套用、四支相關 Edge Function 未部署且未產生付費 TTS，因此尚不能作為完整功能測試站驗收。
- Workbook 1 本次安全 checkpoint 驗證：相關 React 12 suites／41 tests、題庫契約 19／19、教材 entitlement 契約、基礎答案契約、全部 Edge Function 語法、production build 與 `git diff --check` 均成功；只有既有 React Router future flag、Node module type、Node deprecation 與 Browserslist 資料提示。未套用 migration、未部署 Edge Function 或測試站。
- Workbook 1 行動版與無障礙補強：一般口說題的固定上一題／下一題列會同時避開學生 Bottom Nav、MusicPlayer 與 iPhone bottom safe area，頁面也預留相同高度，避免最後內容被固定元件遮住。A–Z、P14～P17、P21、P22 與一般題切換時會把焦點移到新題或結果，並用精簡 live status 告知螢幕閱讀器；錄音秒數不再每秒插入 live announcement，手機錄音回聽控制提高到 44px。新增 26 個字母依序播放、中途答錯回第一題、缺音禁止開始、四型 route dispatch、完成服務、焦點與固定倒數讀屏提示測試；目前相關 React 12 suites／50 tests、題庫契約 20／20 均成功。正式來源 migration 已另拆為可獨立審查的 PR #120；PR #119 仍維持 Draft，且本批尚未部署。
- Workbook 1 A–Z 伺服器回合補強：每輪 26 題的順序、目前題號、claim token 與成功／失敗狀態改由 server-only round 保存；同題重複送出會先回 busy，不會重複保留額度或呼叫 Azure。答錯由資料庫將整輪標為失敗，前 25 題不寫一般完成進度，第 26 題正確才在同一交易完成 26 題並沿用既有首度全關獎勵。供應商逾時上限 75 秒，失敗會完成 request ledger 並釋放未使用 claim；付費評分 attempt 與 round 推進改由單一 RPC 交易完成，任一步驟失敗會一起回滾，避免留下無法恢復的孤立 attempt。P21／P22 改採無提示語音評估，送錯後只回傳實際辨識文字，不把完整答案或空格答案交給 Azure 後再洩漏到逐字結果；圖片題自由文字發音提示也不傳到學生端。相關 React 13 suites／68 tests、題庫契約 21／21、回合流程 7／7、PGlite PostgreSQL 8／8、教材 entitlement／基礎答案契約、全部 Edge Function 語法、production build 與 `git diff --check` 均成功；尚未套用 migration、部署 Edge Function 或進行固定測試站真實麥克風驗收，PR #119 仍依賴 PR #120 並維持 Draft。
- Workbook 1 評分重送與測試補強：A–Z atomic assessment 以非空 claim token 唯一索引避免回應遺失後重複建立 attempt；完全相同的重送會回傳既有結果，不同學生、回合、題目、分數、辨識文字、逐字結果或正誤值則 fail closed。付費請求 ledger 完成狀態採最多兩次重試，只在 status 與 error code 都相同時接受既有 terminal 狀態。P14～P17 現以四組獨立硬編碼的 46 個核准單字驗證來源與逐字母答案；P21／P22 測試改為實際串接 `SpeakingPracticeSteps`，並驗證不完整回答不得完成、P22 每個可見 token 的私人音檔對應與播放失敗後可重試。相關 React 14 suites／71 tests、題庫契約 21／21、回合流程 7／7、PGlite PostgreSQL 8／8、教材 entitlement／基礎答案契約、全部 Edge Function 語法及 production build 均成功；migration／Edge Function 尚未部署，PR #119 仍維持 Draft。
- Workbook 1 關卡完整性與錯誤資訊補強：新增 A–Z 答錯後重新聽會再次完整播放 26 個標準音的元件測試；P14～P17 依正式題數 10／12／12／12 題驗證元件洗牌後逐題推進、無遺漏或重複，P21 也驗證多張圖片洗牌後全部只出現一次且最後一題才結束。發音 request ledger 現以隔離 PGlite 實際執行一般題 10 分鐘 12 次、Workbook 1 基礎題 10 分鐘 60 次與 24 小時 160 次上限，並驗證舊紀錄不占額度、未發布或錯題組不建立 reservation。學生 `speaking-challenge` 的 5xx 回應改為固定泛化訊息，不再把 PostgREST／資料庫細節或錯誤代碼送到前端；可處理的 4xx 提示仍保留。相關 speaking React 12 suites／63 tests、完整 React 回歸 53 suites／203 tests、題庫契約 21／21、回合流程 7／7、PGlite 回合 8／8、PGlite ledger 5／5、公開錯誤 3／3、全部 Edge Function 語法、production build 與 `git diff --check` 均成功；migration／Edge Function 尚未部署，PR #119 仍依賴 PR #120 並維持 Draft。
- Workbook 1 學生輸出安全邊界：`speaking-challenge` 現把角色／發音資格檢查與學生題目輸出整理為可執行測試的共用模組，handler 仍會在查詢題庫與簽發私人網址前完成授權。新增測試確認 teacher／admin 示範模式、非法角色、失效方案及缺少發音權限均 fail closed；P21／P22 學生回應不含完整答案、accepted responses 或私人 R2 key，圖片與 P22 可見單字音檔不完整時拒絕輸出，圖片題完成只寫入對應題目的既有完成服務。完整 React 回歸 53 suites／205 tests、題庫契約 21／21、安全邊界 5／5、全部 Edge Function 語法與 production build 均成功。固定 Netlify 測試站 deploy `6aa62f2bd51fa8956846ebf1` 已發布，首頁與 `/student/speaking-challenges` 均回應 200，並載入本次 `main.76c850d3.js`；已登入沙盒在校會員的 412×915 實測無水平溢位，可見按鈕皆至少 44px，底部導覽與「今日作業」相距 14px、沒有重疊。目前 catalog 仍只顯示 Workbook 1 原有 4 個小關卡，證明新的字母／拼讀／P21／P22 尚未因單純前端部署而誤開放；本批未套用 migration、未部署 Edge Function，PR #119 仍依賴 PR #120 並維持 Draft。
- Workbook 1 測試環境 migration 唯讀稽核：共用 Supabase 已登記基礎完成獎勵 `20260907155832`、一般 visual aid `20260910090000` 與 PR #120 的頁面來源 `20260911093000`，且既有 `complete_speaking_challenge_question_v2` 為 `security invoker`。本功能仍缺 `20260912143926_workbook1_speaking_visual_assets.sql`、`20260913013037_speaking_pronunciation_request_ledger.sql`、`20260913023814_speaking_foundation_round_sessions.sql`、`20260913113000_workbook1_foundation_template_uniqueness.sql` 四個 additive migration；部署前 live preflight 已確認六張新表、三個 attempt 欄位、新 RPC 與唯一索引均未部分存在，七組新 active template 沒有重複，且沒有超過 30 秒的長交易或 lock wait。這些條件在真正部署前仍須即時重查；在取得明確授權前不套用，也不部署 `speaking-content-manager`、`speaking-tts-manager`、`speaking-challenge` 或 `pronunciation-coach`。
- Workbook 1 P21／P22 內容核准清單：新增 `docs/speaking-content/WORKBOOK_1_P21_P22_CONTENT_APPROVAL.md`，逐題保留來源、完整問答／句子、accepted responses、學生可見替代文字、圖片權利、資產 readiness 與 E2E 狀態，並明確禁止把 OCR／測試 fixture 當正式內容或把私人 R2 object key、signed URL 寫入文件。P21 九個題位與 P22 九個 OCR 句型均維持「待核准」；第一題 apple 只記錄為使用者描述，仍須以原頁或教師版確認。
- Workbook 1 管理員圖片預覽安全補強：`speaking-content-manager` bootstrap 不再替所有 P21／P22 圖片預先簽發短效網址；管理員展開學生預覽後，必須逐題按鈕載入，後端才以 `question_id` 重新確認題型、題庫狀態與 ready 私人資產，並回傳 15 分鐘圖片網址及替代文字。管理 API 回應統一加入 private no-store 標頭；題庫發布也會比對草稿的 `version` 與 `updated_at`，若核對期間被其他操作更新即回應 409，要求重新整理。跨多張子表的發布仍不是單一資料庫交易，列為後續 P2 強化。固定 Netlify 測試站 frontend-only deploy `6aa647b1f0b721107e3168eb` 已發布，首頁與 `/student/speaking-challenges` 均回應 200 並載入 `main.26d0cecf.js`；本批未部署 Edge Function，因此只能驗證既有前端內容，不能把新圖片預覽或新 Workbook 1 關卡視為完整 E2E。
- Workbook 1 錯誤重試回歸覆蓋：管理頁圖片預覽第一次失敗時不顯示圖片、只顯示泛化提示，並可由同一按鈕重新請求；A–Z 提示音播放失敗後仍鎖住錄音，必須重試並聽完才解鎖；P14～P17 答錯或完成紀錄保存失敗時留在同一單字；P21 保存失敗時也保留原圖；P22 音檔載入錯誤會解鎖單字按鈕並允許重試。三個相關 suites／30 tests 成功。本批只有測試與進度文件，固定測試站應用程式碼不需重新部署。
- 公開首頁折疊版 Navbar 新增常駐「登入」按鈕，使用者在平板與手機寬度不必先打開漢堡選單即可找到登入頁；抽屜內原登入入口仍保留，桌面寬版導覽不變。按鈕維持至少 44px 觸控高度，並補上 hover 與鍵盤 focus 狀態。本批不修改登入流程、Firebase、Supabase、權限、套件或產品資料。

本次正式發布（2026-09-12）：

- 學生兒童友善首頁與導覽第一階段：分支 `codex/student-child-friendly-ui` 基於 `main` commit `bf7a825`。登入後首頁移除「繼續今天的學習」、系統推薦、每日路線與複雜進度，只依現有 active membership／effective access 顯示最多五個大型入口：我的教材、開口說、我的作業、AI 教材與更多功能；首頁不再等待無關的進度統計 API。
- 學生桌面 Navbar 收斂為首頁、我的教材、開口說與更多，通知及帳號留在右側；手機版使用首頁、教材、開口說、更多四格固定底部導覽，通知及頭像留在頂部。發音教練與口說大挑戰統一收進開口說選單，成果、會員、設定、安全與客服依權限收進更多選單；老師與管理員沿用既有 Navbar。
- 412×915 本機實際渲染曾發現底部列受固定 Header 定位影響而出現在頂部，已改用 React portal 放至 `body`，並補上內容、MusicPlayer 與作業捷徑避讓規則。1600×900 與 412×915 的首頁、開口說／更多選單、頁尾可見性、無水平溢位及鍵盤焦點已驗收；iPhone safe area 使用 CSS `env(safe-area-inset-bottom)` 保留空間。
- 固定測試站 Review 發現學生開始播放聽力後，浮動「今日作業」為避開 MusicPlayer 被往上推到內容區；現改為學生播放器顯示期間暫時隱藏該浮動捷徑，作業仍可從首頁卡片與「更多」進入，老師／管理員的「發布作業」不受影響。412px 已登入實測確認播放器、教材內容與底部導覽沒有被捷徑遮擋；測試站 deploy `6aa49a3d940d50bf8b2622e3` 已載入 `main.320b3b35.js`。
- iPhone Chrome 快速捲動收合瀏覽器工具列後，MusicPlayer 與學生底部導覽之間原會露出約 14px 空隙；播放器定位現改為共用底部導覽的 66px 高度與 `max(8px, safe-area)` 下緣公式，普通與迷你播放器都會貼齊導覽列上緣且保留安全區。固定測試站 deploy `6aa4a0f62b404d1a109d9bfb` 已發布；440×956 瀏覽器量測在頁首及快速下滑至 `scrollY=3239` 後都維持 `gap=-2px`（邊框輕微銜接、沒有可見空隙），尚待 iPhone Chrome 實機複驗工具列收合動畫。
- 驗證結果：`User`、`MainNavbar`、`AssignmentShortcut`、`MusicPlayer.visibility` 共 4 suites／20 tests 通過；Production build 與 `git diff --check` 通過。只有既有 React Router future flag／act、Firebase OAuth 測試網域提示、Node deprecation 與 Browserslist 過期警告；未修改 package、Firebase、Supabase、Stripe、migration、Edge Function 或老師／管理員流程。PR #112 已合併至 `main` commit `2030775`；Netlify production deploy `6aa4a567f573770008dad73f` 已為 `ready`，正式首頁路由回應 HTTP 200，並載入包含手機播放器貼齊規則的 `main.047a7c3a.css`。功能分支與固定測試站仍保留供後續複驗。

本次正式發布（2026-09-07）：

- 口說大挑戰、混合作業 V2 與 API 成本控制中心已由 PR #100 合併至 `main` commit `f50d186`。正式 Netlify application deploy `6a9e2e320841ca0008bea010` 已為 `ready`，正式 bundle 為 `main.e25d0f50.js`；首頁、API 成本控制、口說題庫管理、學生口說挑戰及師生作業路由均回應 HTTP 200。正式 Supabase 已套用 additive migration `academy_all_access_assignment_v2`，新增結構與方案功能旗標均已查詢確認；`assignment-manager` v29、`billing-manager` v30、`gamification` v11、`generate-ai-material` v31、`membership-manager` v37、`pronunciation-coach` v10、`speaking-challenge` v7、`speaking-content-manager` v9、`speaking-tts-manager` v7 均為 ACTIVE，七支需登入的服務以未登入請求驗證皆正確回應 401。使用者已在測試站完成四項 AI 示範語音驗收；全前端 47 suites／154 tests、API 成本頁 3/3、Edge Function 語法與契約、production build 及 `git diff --check` 均成功。正式站登入後的麥克風錄音、真實送評與私人 R2 語音播放仍建議再做一次快速抽驗。

先前測試階段紀錄（已由 PR #100 整批正式發布）：

- 口說題庫第三階段：題庫校正與男女聲示範（測試站已部署，正式尚未部署）：checkpoint `5a15dba` 已推送至 `codex/speaking-guided-practice`。示範語音改用 Autonoe 女聲與 Puck 男聲核准池，依 `question_set_id + sort_order` 的奇偶固定交錯；不同題庫的起始性別可不同，但同一題的聲音永遠穩定，不會在學生每次播放時重新隨機或呼叫 TTS。沿用既有 `voice_id`、資產設定雜湊與 `speaking_question_audio`，不需要 migration；管理員手動按「補產生示範語音」後，符合原 Autonoe 設定的題目可直接沿用，需切換男聲的題目才生成 Puck 新資產，舊檔不覆寫。已發布題目的預覽新增女聲／男聲標記及短效私人 R2 試聽。Google Cloud 官方 Chirp 3 HD 清單已核對 Autonoe 為女聲、Puck 為男聲；Edge Function 語法與語音分配契約、題庫契約 13／13、管理頁與服務層 2 suites／9 tests、全前端 46 suites／151 tests、production build 與 `git diff --check` 均成功。`speaking-tts-manager` 已部署至共用測試 Supabase，未登入預覽請求正確回 401；固定測試站 deploy `6a9e21f64d406fd7614665f3` 已為 ready，管理頁回應 200 且載入本次 `main.7e7f123e.js`。本次未自動補產生付費語音，既有題庫仍須由管理員選擇後手動執行。
- Workbook 2 第一個口說大關卡（測試站已部署，正式尚未部署）：checkpoint `7869cf0` 已推送至 `codex/speaking-guided-practice`。已依 120 頁教師版目錄及 P56～P59 實際頁面建立 `docs/speaking-content/WORKBOOK_2_SPEAKING_MAP.md`，先排除描寫格、無圖片脈絡的 `What is this?` 與未確認授權的歌曲。第一個可直接使用的主題選為 P56、P58「我來自哪裡？」，管理員可一鍵建立六題人工精選草稿，練習個人 `I am from [你的國家]`、he／she／they 及 `come from`；不執行 OCR、不呼叫付費出題 AI、不自動發布，並以 `workbook_2_origin_places_v1` 防止重複建立。管理頁與服務層相關 2 suites／8 tests、題庫契約 12／12、全前端 46 suites／150 tests、Edge Function 語法、production build 與 `git diff --check` 均成功。`speaking-content-manager` 已部署至共用測試 Supabase，未登入 POST 正確回 401；固定測試站 deploy `6a9e1cd70e61c484fb0dcbd0` 已發布，管理頁回應 200 且載入本次 `main.26b16b8f.js`。
- 口說直接回答與結構化句型辨識（測試站已部署，正式尚未部署）：commit `e21cb94` 已推送至 `codex/speaking-guided-practice`。學生小關卡已移除個人答案輸入框與「看著念 → 看提示說 → 自己說」三段門檻，預設只顯示問題、直接回答提示與主要錄音操作；中文提示、`My name is _____` 句型、自然範例、TTS 播放與發音提醒只有按「不知道怎麼說？」才展開。前端只送已發布 `question_id` 與 WAV，不再送個人欄位或參考句。後端遇到 `[你的名字]` 等代換欄位時改用 Azure unscripted pronunciation assessment 辨識實際英文，再依伺服器保存的固定句型確認回答；`My name is Amy.`、`My name is Amy Lee.` 可通過，但只說名字或漏掉固定句型不會完成。沒有代換欄位的題目仍使用 scripted assessment，保留遺漏／插入判定。評分結果新增「我聽到」辨識句，維持逐字紅／黃／綠且不顯示數字；句型不符時使用紅色重試提示與重試音效，不會誤播成功音效。沿用既有題庫欄位與評分紀錄表，不需要 migration，也不保存原始錄音。全前端 46 suites／149 tests、Edge Function 語法及契約、production build 與 `git diff --check` 均成功；`pronunciation-coach` v9 為 ACTIVE，OPTIONS 200、未登入 POST 401；固定測試站 deploy `6a9d7c1e78a217165cbd8c52` 已發布，口說路由回應 200 且載入 `main.af8ffbf6.js`。尚待學生以姓名題完成一次真實錄音、句型通過與句型不符的端到端驗收。
- 口說手機單一捲動介面（測試站已部署，正式尚未部署）：commit `af263ee` 已推送至 `codex/speaking-guided-practice`。取消固定 `100svh` 與中央題目卡 `overflow-y: auto`，改為整頁唯一捲動；關卡名稱／進度黏在 Navbar 下方，上一題／下一題固定於底部並保留 safe area。手機版移除最外層完成綠框與陰影，題目改為單一白色資訊面，三階段改為分段控制器，發音提醒收合時固定 44px，降低框中框與雙層滑動的不直覺感。相關 5 suites／12 tests、production build 與 `git diff --check` 均成功；固定測試站 deploy `6a9d489180cd7cc09d79c780` 為 `ready`，口說路由回應 200 且載入 `main.8c20c50a.css`。實際登入 681×919 驗收確認中央題目卡 `overflow-y: visible`、無內層捲動、無水平溢位、可見按鈕皆至少 44px、進度列為 sticky、換題列為 fixed 且浮動「今日作業」不存在；長評分結果與 412×915／iPhone safe area 仍待實機複驗。
- 口說大挑戰手機單屏緊湊版（測試站已部署，正式尚未部署）：commit `b3dd0f1` 與外層捲動修正 `b7650df` 已推送至 `codex/speaking-guided-practice`。在 `760px` 以下把關卡頁改成扣除 66px Navbar 的單一動態視窗工作區，教材標頭縮為返回鍵、單行名稱與進度，題目、三段頁籤、個人答案、示範／提示及錄音器皆降低非必要留白但保留至少 44px 觸控區。一般手機不再整頁上下捲動；極短螢幕或長內容只在題目卡內安全捲動。口說詳細頁隱藏會覆蓋操作區的浮動「今日作業」，返回其他頁即恢復；此頁沒有 MusicPlayer，手機版會移除全站原為播放器保留的 78px 底部空間。相關 5 suites／11 tests、全前端 46 suites／147 tests、追加 2 suites／8 tests、production build 與 `git diff --check` 均成功；固定測試站 deploy `6a9d44d04f3ec48b202c2987` 已發布並載入 `main.ce28586f.js`／`main.28a9b543.css`。實際登入 681×919 驗收確認文件高度等於視窗 919px、無水平溢位、可見按鈕皆至少 44px、底部換題列完整且「今日作業」浮鈕不存在；412×915 與 iPhone safe area 仍待實機複驗。
- 口說大挑戰非數字回饋與音效（測試站已部署，正式尚未部署）：commit `2da6d3a` 已推送至 `codex/speaking-guided-practice`。學生送評後不再看到總分、逐字小分或清楚度／流暢度／完整度／語調數字，只保留綠色「很清楚」、黃色「再練一下」、紅色「慢慢重念」的逐字標記與一項文字建議；三段流程頁籤改顯示「完成」，結束文案改為鼓勵讓更多文字變綠。後端仍保存原始評分，作為顏色門檻、完成紀錄及未來教師報表依據。新增低音量的成功／練習／重試合成提示音，不增加音檔、第三方 API 或費用。瀏覽器無法讀取或修改手機系統音量，因此不強制設為 50%，改在自然示範旁提示用裝置音量鍵調整媒體音量。相關口說元件 3 suites／6 tests、全前端 46 suites／146 tests、production build 與 `git diff --check` 均成功；固定測試站 deploy `6a9cd4398cfa1bf660e0ac84` 已發布且為 `ready`，首頁與口說挑戰路由均回應 200，載入本次 `main.c6e23ac6.js`。尚待用真實手機驗收提示音與 412px 畫面。

本次進行中（2026-09-05，測試環境已部署，正式尚未部署）：

- 口說示範聲線與 Azure 評分格式修正（測試環境已部署，正式尚未部署）：commit `257636e` 已推送。Google Cloud Chirp 3 HD 預設聲線與測試 Supabase Voice Secret 已由 Leda 改為較明亮的 Autonoe，保留國小生使用的 `0.82` 倍速與 LINEAR16 WAV，並以 `elementary-bright-v4` 形成新資產雜湊、不覆寫舊音檔。發音評分確認 Azure 短音訊 REST API 正式格式把 `PronScore`、各細項分數及逐字分數直接放在 `NBest`／`Words`，舊程式卻只讀 SDK 式巢狀 `PronunciationAssessment`，因此把已收到的完整評分誤判成缺資料；新版同時支援扁平與巢狀格式。若服務真的只回傳辨識文字，提示會明確說明不是錄音問題。新增 Azure 兩種格式契約測試；全部 Edge Function 語法與契約、全前端 45 suites／145 tests、production build 及 `git diff --check` 均成功。無 migration；`speaking-tts-manager` v5 與 `pronunciation-coach` v8 均為 ACTIVE，兩者 OPTIONS 200、未登入 POST 401。尚待管理員補產生少量 Autonoe 示範語音，並由學生完成一次真實送評驗收。
- 口說大挑戰單題專注 UI（測試站已部署，正式尚未部署）：commit `29f4875` 已推送至 `codex/speaking-guided-practice`。學生進入題庫後一次只顯示一個小關卡，上方以教材、題數及完成進度取代長頁面題目清單；三段流程收斂為「看著念 → 看提示說 → 自己說」，錄音改成畫面中央的大型主要操作。AI 評分先顯示總分、逐字綠／黃／紅結果與一項練習建議，清楚度、流暢度、完整度與語調移入「查看詳細分析」；前後題按鈕維持 44px 觸控範圍，未完成第三段前不能前往下一題，並補上 760px、480px、safe area 與減少動態偏好。全前端 45 suites／145 tests、production build 與 `git diff --check` 均成功；以 Playwright DOM 版面檢查 1600px、760px、412px 均無水平溢位，最小按鈕 44px，中央錄音按鈕完整在視窗內。固定測試站 deploy `6a9bdca4f058894db9937e94` 已發布，首頁及口說路由均回應 200 且載入 `main.353ab309.js`／`main.082c9212.css`。尚待真實登入帳號完成麥克風、送評、Navbar 與 iPhone safe area 視覺驗收。
- 口說大挑戰引導練習第三階段（測試站已部署，正式尚未部署）：分支 `codex/speaking-guided-practice`／commit `8effebc` 已推送，新增「看著念 → 看提示說 → 不看提示說」三段式流程，須依序送評，只有第三段完成才保存題目完成狀態。完整答案會逐步隱藏為關鍵字與求助提示；含 `[你的名字]` 等代換欄位時，學生先填英文再錄音，前端只送欄位值，`pronunciation-coach` 仍由後端讀取已發布句型、驗證欄位後組成參考句，不接受完整參考文字。此版不新增 migration、不加入自由 AI 對話、不發 XP／AE Points。相關前端 4 suites／8 tests、個人化參考句契約、全部 Edge Function 語法、production build 與 `git diff --check` 均成功；`pronunciation-coach` v6、`speaking-challenge` v5 均為 ACTIVE，固定測試站 deploy `6a9b8558c0e6dacecd6b59df` 已發布，頁面回應 200 且載入 `main.144e3e64.js`，兩個函式的未登入請求均正確回 401。手機版 CSS 已收成單欄並保留 44px 觸控高度，仍待以真實帳號完成 412px 畫面、三次錄音及實際 Azure 個人化送評驗收。
- 口說大挑戰發音評分第二階段（測試站已部署，正式尚未部署）：PR #99／commit `e3bc48f` 已推送，additive migration `20260904161000_speaking_pronunciation_attempts` 已套用共用測試 Supabase，`pronunciation-coach` v5 與固定測試站 deploy `6a9b67cf5bf2ed7f0cdfa90c` 已發布並為 ready，頁面回應 200 且載入本次 `main.3d3158e1.js`。每題可錄音、回聽、轉為 16 kHz 單聲道 PCM WAV，再由 Azure Pronunciation Assessment 顯示整體及逐字結果；後端只接受 `question_id`，自行重新驗證已發布題庫與學生 AI 發音權限。只保存分數、辨識文字與逐字結果，絕不保存原始錄音；每位學生 10 分鐘最多 12 次送評。首次真實送評收到 422，確認 Function 已收到請求；修正版已改為回聽與送評共用同一份 WAV、對偏小麥克風訊號做等比例增益，並依轉檔音量及 Azure `RecognitionStatus` 顯示可判斷的錯誤原因。相關前端 4 suites／8 tests、Edge Function 語法、production build 與 `git diff --check` 均成功；尚待學生重新錄音完成真實端到端評分驗收。
- Google TTS 自然度修正（測試站已部署，正式尚未部署）：朗讀前將 `[你的名字]`、`[你的姓氏]`、`[你的全名]` 等教材代換提示轉為 Amy／Lee 等自然英文例句，清除剩餘中文提示、全形括號與底線；取消強制 24 kHz，改用 Chirp 3 HD 原生輸出取樣率。資產設定加入 `natural-example-v2` 版本且 R2 路徑包含設定雜湊，補產生時會建立並連結新版 MP3，不覆蓋舊檔。`speaking-tts-manager` 已部署，固定測試站 deploy `6a9ad0e3f53e9433fa0e19ca` 回應 200；實際驗收確認語速偏快且 MP3 聽感偏悶，已由上方新版修正取代。
- 管理員 API 成本控制中心整合（測試站已部署，正式尚未部署）：已把原先只存在 `codex/admin-api-cost-dashboard` 的互動式月用量儀表板整合進最新 `codex/speaking-guided-practice`，避免後續口說整包部署再次覆蓋。`/admin/api-usage` 整合 OpenAI AI 教材紀錄、口說 OCR／題庫生成 Token 與 Google Cloud TTS 字元數，顯示總預算進度、月底預估、每日趨勢、成功率及預算／失敗率／單日突增警示；三類自動追蹤資料均採分頁讀取，單月達 50,000 筆安全上限時會以紅色提醒核對供應商帳單。Supabase、Cloudflare R2、Netlify、Firebase Authentication、Resend 與 PAYUNi 維持「外部核對」，未知帳單不誤顯示為零元。本批未新增 migration；checkpoint `bac24d0` 已推送，`generate-ai-material` v30 為 ACTIVE，固定測試站 deploy `6a9e29075056d3b40f6b873d` 已發布，線上成本中心／題庫管理／學生口說路由皆回應 200，bundle `main.e25d0f50.js` 含新版 `COST CONTROL CENTER` 且不含舊版 `OPENAI COST CONTROL`，未登入成本 API 回應 401。前端 47 suites／154 tests、API 成本頁 3/3、Edge Function 語法、Production build 與 `git diff --check` 均成功。
- Google Cloud 自然示範語音（測試環境已部署，正式尚未部署）：additive migration `20260904072331_speaking_question_audio_assets` 已套用共用測試 Supabase，兩張新表已確認啟用 RLS；`speaking-tts-manager` 與更新後的 `speaking-challenge` 已部署且預檢回應 200、未登入請求正確回 401。Google Cloud Service Account 與 `en-US-Chirp3-HD-Leda` Secret 已由管理員設定；固定測試站 deploy `6a9ab6f468dee1a58047c110` 已發布。系統依示範回答、Chirp 3 HD Voice ID 與輸出設定計算 SHA-256，相同內容沿用，否則以 Service Account OAuth 呼叫 Google Cloud Text-to-Speech、驗證回傳檔案並存入私人 R2。發布題庫後會自動產生語音，已發布題庫可補產生；學生端只播放 15 分鐘短效 R2 URL。尚未由已登入管理員實際生成第一批語音，因此 Google OAuth、TTS 回傳與 R2 寫入的完整鏈路仍待少量題目驗收。
- 學生 Navbar 第二次收斂（待重新部署測試站）：在校方案 `academy_internal` 現在可直接補足發音資格，避免既有在校帳號因 `features.pronunciation` 尚未同步而看不到「口說大挑戰」。學生主要列暫時隱藏「英文對話」，並把「方案與功能」移至桌面帳號選單及手機「其他」區；頁面與既有對話資料均未刪除。
- 教材口說大挑戰第一階段（測試站已部署，正式尚未部署）：已建立學生專用路由 `/student/speaking-challenges`，每本教材的已發布題庫成為可進入的小關卡；只有有效且包含 `pronunciation` 的學生能透過新的 Firebase Token 驗證 Edge Function 讀取內容。學生可從桌面及手機導覽進入，查看中文提示、示範回答、瀏覽器朗讀與發音重點，並以「我已開口練習」保存自己的完成紀錄；此階段不保存錄音、不呼叫評分服務、不發 XP／AE Points。新增 additive migration 的進度表已套用共用 Supabase，RLS 已啟用並撤銷前端直接存取；`speaking-challenge` 已部署，固定測試站 deploy `6a9a69e41d38b3fe87999032` 已發布。下一階段才把題目接入錄音、AI 示範與逐字評分。
- 發布流程可靠性修正：專案不再依賴電腦上可能過期的全域 CLI。`package.json` 新增 `release:preflight`（checkpoint 前）及 `release:deploy-preflight`（部署前）檢查功能分支、未提交檔案、遠端 upstream、ahead／behind 與 Firebase Token 驗證設定；測試站的 `deploy:speaking-test` 固定使用 Supabase CLI `2.116.0` 與 Netlify CLI `27.4.3`。發布檢查會在 Git worktree 中自動讀取該工作樹的 Git metadata，不需要修改全域 `safe.directory`，避免誤把已推送分支判成沒有 upstream。本機 OCR 暫存目錄 `/tmp/` 已忽略，不會被誤加入 commit。每次發布順序為：完成修改 → `npm run release:preflight` → commit／push → `npm run release:deploy-preflight` → 執行對應部署命令；若工具或 Git 狀態不符合，會先停止並指出原因。
- Workbook 1 代表小關卡第二階段：管理員頁新增 P18～P20「我的名字與自我介紹」人工範例，可一鍵建立四題可編輯草稿，不執行 OCR 或付費 AI；後端只允許管理員、只接受啟用中的 `Workbook_1`，並依 `workbook_1_name_intro_v1` 防止重複建立。題庫新增學生視角內容預覽，顯示問題、求助提示、示範句與發音重點，仍沿用逐題儲存及二次確認發布。`speaking-content-manager` 已部署至共用 Supabase，固定測試站 deploy `6a9a5d43979279aa3dc61679` 已為 ready；`/admin/speaking-content` 回應 200，無登入函式請求回應 401。學生錄音、AI 朗讀與逐字發音評分尚未接上，正式 `main` 與正式站未變更。
- Workbook 1 口說內容盤點第一階段：已依真實 119 頁學生版 PDF 建立逐頁分類表 `docs/speaking-content/WORKBOOK_1_SPEAKING_MAP.md`，區分可直接轉換、需教師確認、純書寫略過與歌曲限制；底線及空白框統一視為回答欄位，不再當成 OCR 題目文字。另完成第 18～20 頁「我的名字與自我介紹」代表小關卡草案，包含 AI 提問、提示朗讀、錄音回放及評分建議。此批只有內容規劃文件，尚未匯入題庫、執行 AI 生成或部署；圖片答案與學生版缺少的標準答案仍須以教師版或人工核對。
- 整本教材 R2 直傳 CORS 修正：2026-09-04 12:10～12:11 Edge Function 日誌顯示兩次 `create_book_upload` 均回 201，隨後均由 `discard_document_upload` 回 200，且沒有 `confirm_book_upload`；前端同時顯示 `Failed to fetch`，確認資料庫限制、Firebase Token 與 Supabase 建立工作正常，失敗點為測試站瀏覽器對 R2 的預簽 `PUT`。現有 R2 CORS 範本缺少 `https://alanenglish-student-test.netlify.app`，已補入並把瀏覽器網路錯誤改為明確 CORS／PUT 提示；失敗工作仍會自動清理，不執行 OCR、不產生 AI 費用。修正 commit `dbd9026` 已推送 PR #97；固定測試站 deploy `6a9a48941d9aab5a586a8b51` 已發布。尚待更新 Cloudflare R2 Bucket 的實際 CORS Policy並用原 53.9MB PDF 重試。
- 整本教材 20MB constraint hotfix：真實 53.9MB／約 115 頁 PDF 在 2026-09-04 10:49～10:50 兩次建立工作時，Postgres 日誌確認被舊 `speaking_source_documents_byte_size_check`（20MB）拒絕；檔案未進入 R2、未執行 OCR、未產生 AI 費用。新增 additive migration `20260904030633_allow_whole_book_document_size`，只讓具有 `chunk_count` 的整本分批文件原檔使用 100MB 上限，單一 Unit／圖片仍為 20MB、每個十頁批次仍為 20MB。遠端已驗證 53.9MB 單一來源判定拒絕、整本來源判定允許，migration history 正確；`speaking-content-manager` v3 為 ACTIVE，已知 constraint 錯誤會改回明確 400 訊息，無憑證請求仍回應 401。修正 commit `193aa7d` 已推送 PR #97，固定測試站 deploy `6a9a3822461ba9f4f84f6406` 已發布，管理頁回應 200 且 bundle 與本機 build 一致。題庫契約 10/10、相關前端 6/6、全部 Edge Function 語法、Production build 與 `git diff --check` 成功；尚待管理員以原 53.9MB PDF 重新上傳，驗證實際 R2 直傳與批次工作建立。
- 整本教材分批 OCR 第一階段：分支 `codex/textbook-speaking-generator`、PR #97、checkpoint `aa56ca7` 已推送。管理員可選擇 100MB／500 頁以內的完整 PDF；瀏覽器使用固定版 `pdf-lib` 在本機每 10 頁切成一批，原檔與批次檔再以短效預簽網址直傳私人 R2，避免整本檔案進入 Edge Function 記憶體。新增 additive migration `20260904021540_speaking_whole_book_ocr_batches` 保存頁碼、批次狀態、重試次數、錯誤碼、模型與 token；migration 已套用共用 Supabase，並驗證新表、RLS、3 個文件欄位、5 個索引及 migration history。每批可獨立 OCR、保留進度、失敗或超過十分鐘的處理可重試，管理員須逐批核准，全部批次核准後整本才完成。`pdf-lib` 已改為操作時才載入的獨立 chunk，避免增加一般學生頁主 bundle；整本分割／服務／管理頁 6/6、題庫契約 9/9、全前端 42 suites／134 tests、Edge Function 語法、Production build 與 `git diff --check` 均成功。`speaking-content-manager` v2 已部署並為 ACTIVE，無憑證請求回應 401；固定測試站 deploy `6a9a305ebdf0e0adecb64f8e` 已發布，`/admin/speaking-content` 回應 200 且 bundle 與本機 build 一致。尚未用真實 115 頁教材執行付費 OCR 或完成人工核准；學生口說關卡、錄音及作業引用仍未完成，正式 `main` 與正式 Netlify 亦未變更。
- 教材 AI 口說題庫第二階段已部署供測試：三筆 additive migration 已套用共用 Supabase，`speaking-content-manager` v2 為 ACTIVE，固定測試站與 PR #97 可開啟；支援 20MB 內 PDF／JPG／PNG／WebP 私人 R2 直傳與單次 OCR，也支援整本 PDF 分批處理、人工核准與題庫草稿。題庫 contract 9/9、整本分割／服務／管理頁測試 6/6、Edge Function 語法與 production build 已通過。單次 OCR 流程保留給單一 Unit／圖片，完整課本改由每 10 頁一批的流程處理。

本次進行中（2026-09-03，尚未部署）：

- 教材 AI 口說題庫第一階段：分支 `codex/textbook-speaking-generator`，承接混合作業 V2 本機 checkpoint。新增 additive migration，保存私人教材來源 metadata、人工核准文字、版本化題庫、口說題目與具 request key 的生成工作；全部新表啟用 RLS，撤銷 `anon`／`authenticated` 直接存取，只允許後端 service role。新增 `speaking-content-manager`，第一版只允許管理員使用核准文字呼叫 AI，結果固定先存草稿；管理員工作台可選教材、Unit、頁碼、程度，貼入核准文字，產生 3～12 題，逐題修改並二次確認發布。題庫 contract 5/5、相關前端 9/9、混合作業 V2 contract 13/13、Edge Function 語法與 production build 已通過；同時修正前一 checkpoint 的學生 V2 作答結果作用域與物件括號錯誤。第一版未套用 migration、未部署 Edge Function／前端。
- 會員權限單純化與混合作業 V2 第一階段：分支 `codex/academy-all-access-assignment-v2`，基準 `origin/main`／`54f99e1`。已建立 additive migration，準備將有效在校英文班方案改為包含全部正式聽力、AI 教材、發音練習、會話、複習及所屬班級作業；教材包附贈 90 天改為可使用全部正式聽力，但不包含 AI、發音及作業。發音權限改用獨立 `pronunciation` feature，並保留舊 AI 方案欄位相容。AI 個人生成額度規劃為每日 5 次／每月 150 次。AI 加購目標改為 NT$299，但本批不先修改價格，必須等新的 Stripe Price 與全站顯示、條款同批切換，避免顯示 299、實收 499。
- 混合作業資料底座與教師端第二階段：舊作業保持 `schema_version = 1`；新增 `multi_activity_v2`、活動項目、教師核准頁面文字、共用 AI 題目快照、發音提示句、學生逐項進度及發音分數紀錄。原始錄音不保存，新表開啟 RLS 且只由驗證 Firebase Token 的 Edge Function 經 `service_role` 存取。`assignment-manager` 已新增頁面來源草稿／發布、V2 唯讀預覽與建立不可變快照 action；每次會重新檢查教師班級、目前班級教材、題組擁有權及已發布頁面文字。教師頁可切換純聽力或混合作業、選取既有 AI 題組與發音提示句。學生 V2 作答、逐項進度、結果報表及完成獎勵尚未接上；因此尚未套用正式 migration、部署或推送，且不得為真實學生啟用 `assignment_v2`。
- AE Points 新資格規則：所有有效學生仍可累積 XP；只有有效在校英文班學生可新增 AE Points 及使用獎品商城。既有合法點數與兌換紀錄保留。資料庫發獎 RPC 會把非在校生的新點數與升等點數歸零，`gamification` 也會拒絕非在校生讀取／兌換商城；前端同步隱藏入口並顯示資格說明，尚未部署。
- 本機驗證：新會員／作業 V2 契約 13/13、作業服務測試 3/3、教材商務契約 37/37、聽力獎勵契約 14/14、12 支 Edge Function 語法與 Production build 均成功；第三階段第一批新增學生端 V2 題組讀取／伺服器快照評分／灰度、班級與活動歸屬驗證，尚待作業專用聽力、發音評分與整份獎勵。部署前必須先盤點仍在扣款中的英文班在校生 AI 加購訂閱，逐筆決定取消／到期不續／退款，避免功能改為學費內含後仍重複收費；不得由 migration 靜默取消 Stripe 訂閱。
- 自主熟練 V3 與大型背景暫停確認已由 PR #96 合併至 `main` commit `54f99e1` 並部署正式站；`record-play` v28 為 ACTIVE。有效聆聽仍需 80% 不重複覆蓋；自主同音檔累計 10 次發 10 XP／1 AE Point，每人每檔終身一次、每日最多 3 檔。總聽力照常累計，但同一 session 只分配給一份尚需該音檔的有效作業，否則才計自主。切換分頁即暫停並顯示大型確認。本機 PGlite 9/9、契約 14/14、全前端 39 suites／119 tests、Edge Function 語法、Production build 與正式發布檢查均成功；仍待真實 iPhone 鎖屏／safe area 長時間驗收。

本次進行中（2026-09-02）：

- 有效聆聽覆蓋率與平板播放器可靠性修正（正式站已部署並驗收）：PR #94 已合併至 `main` commit `9235bbd`，`record-play` v27 為 ACTIVE，Netlify production deploy `6a982ebe0793960007d2ca19` 已為 `ready`。正式畫面原本播放至 `1:40 / 1:41` 卻只有約 64%，原因是前端舊版會把單次超過 3 秒的延遲播放事件整段丟棄，且第一首音檔若 metadata 尚未就緒便不會補建伺服器 session。新版改以音檔前進量對照單調實際時間、在 `canplay`／後續播放事件重試 session、頁面隱藏即暫停；未達 80% 只保存不可發獎診斷，不增加次數、XP、AE Points 或作業進度。播放器自訂樣式改在第三方樣式之後載入，`900px`（含）以下統一使用緊湊排列。正式 P6 實播後資料庫保存 `99.87%`、`eligible_for_count=true`、`count_recorded=true`，畫面正確顯示 `+5 XP` 並自動切換下一首；`412、682、768、810、900、1024px` 均無水平溢位或遮住今日作業，Sidebar 背景鎖定且 z-index 高於播放器，展開播放器可正常操作，Console 無 error／warning。聽力獎勵契約 14/14、coverage 單元 4/4、全前端 37 suites／106 tests、11 支 Edge Function 語法、Production build 與 `git diff --check` 均成功；iPhone safe area 由 CSS `env(safe-area-inset-bottom)` 與契約測試確認，本次 Windows 瀏覽器無法模擬實際瀏海 inset 值。
- 聽力 XP／AE Points、純聽力作業與升等經濟規則（正式站灰度已部署）：PR #92 已合併至 `main` commit `e21ca5f`，Netlify production deploy `6a9818d3a209c400081d7b15` 已為 `ready`，正式首頁與 bundle `main.05a54eba.js` 均回應 200。正式 additive migration `listening_rewards_and_level_up` 已成功套用，`record-play` v26 與 `assignment-manager` v25 均為 ACTIVE；新資料表與 V2 RPC 已確認存在，`anon`／`authenticated` 不可直接執行結算 RPC。本批不使用付費 Supabase branch，目前只為 E3 在校測試帳號 `aeplanacademy` 啟用 `listening_rewards_v2`，其他學生缺少旗標時保持舊流程。新規則把一般總聽力與作業進度建立在同一筆 80% 有效 Session，但作業只累計發布後至截止前的次數；新作業僅允許純聽力，每檔 1～10 次、預設 3 次，整份完成一次性發 30 XP／5 AE Points，舊 AI 作業只保留教師歷史報表。聽力獎勵契約 11/11、商務契約 37/37、全前端 36 suites／102 tests、11 支 Edge Function 語法、Production build、`git diff --check` 與 PR 8 項檢查均成功。尚待使用 `aeplanacademy` 完成真實 80% 播放、防掛機、作業 3 次及獎勵防重的正式帳號驗收。
- 手機 Sidebar 教材辨識度修正（正式站已部署）：PR #90 已合併至 `main` commit `9fbf7fc8`，Netlify production deploy `6a976c3b02e11b00073c9596` 已為 `ready`。深藍色 Sidebar 內的教材書名改為白色高對比文字，並以 Sidebar 專屬選取／滑過樣式覆蓋桌面 Dropdown 的灰字與白底規則；移除每一本教材前方的藍色書本圖片，保留分類標題圖示及鎖定狀態圖示。桌面「我的教材」Dropdown 維持原有書本圖片與淺色選單視覺，不改動教材權限、路由或後端判定。Navbar 6/6、全前端 34 suites／99 tests、Production build 與 `git diff --check` 均成功；正式登入畫面確認 22 本教材全部為白字、藍色書本圖片 0 個，作用中教材為深色半透明底＋白字，Console 無 error／warning。
- Navbar「我的教材」分層選單（正式站已部署）：PR #88 已合併至 `main` commit `c32b4bc1`，Netlify production deploy `6a9768755a15470008a5c8a1` 已為 `ready`。學生桌面版不再一次列出全部書名，改為先顯示教材分類與各分類本數，展開分類後才顯示可用教材；目前所在教材分類及書名會標示作用中。手機 Sidebar 的「我的教材」同步改為可收合分類，避免基本會員可聽全部正式教材後選單過長。維持只顯示後端判定已解鎖教材，不改動教材權限或直接網址的後端驗證。Navbar 6/6、全前端 34 suites／99 tests、Production build 與 `git diff --check` 均成功；正式路由回應 200，production bundle 已確認包含新版分類選單，登入後真實帳號畫面仍待使用者驗收。

本次進行中（2026-09-01）：
- 商品、價格與聽力權限單純化（正式站已部署）：PR #86 已合併至 `main` commit `c7f44d77`，Netlify production deploy `6a96eee37100d00009d91247` 已為 `ready`。NT$299 基本自主學習會員及英文班在校方案改為可使用全部已啟用的正式聽力教材，仍不包含 AI 或跨班作業；教材包附贈 90 天／開通碼等限制型權限才逐本檢查 entitlement。AI 新訂閱統一為 `ai_materials_addon_monthly` NT$499，「AI Premium」維持稱號，重複的一般會員 AI 代碼與兩個舊月費方案改為停用歷史資料。教材包改為單一售價、每次購買固定附贈 90 天，且必須各有一本課本、Workbook、聽力本及一組 Stripe 測試 Product／Price 才能上架；既有只有兩本的 Level 1 測試商品已安全退回草稿，不刪除既有訂單或權限。後台新增課本欄位並依教材分類篩選。正式 additive migration `simplify_products_and_listening_access` 已套用；`content-access` v21、`record-play` v25、`commerce-manager` v11、`billing-manager` v26、`membership-manager` v33 均為 ACTIVE，OPTIONS 健康檢查回應 200。商務契約 37/37、商城契約 13/13、全前端 34 suites／99 tests、Edge Function 語法、Production build 與 `git diff --check` 均成功；正式首頁、教材、商城及會員路由回應 200。正式 Stripe live 商品／Price 仍未建立，網站明示目前為測試付款。
- 當天誤選教材移除介面（正式站已部署）：PR #84 已合併至 `main` commit `e19887e8`，Netlify production deploy `6a96c8293f85f60008d0339c` 已為 ready。班級教材後端原本已能以修正後完整清單移除今天版本的誤選教材；本批補上獨立的「修正後保留的教材」清單與每本「移除」按鈕，預覽會明確說明學生不再透過目前班級版本取得移除教材。自行購買、管理員贈送、開通碼及真正歷史教材的獨立 entitlement 不受影響。正式 E3 已驗收顯示 Workbook 4、Listening 4 的逐本移除按鈕，未點擊移除、預覽或二次確認，E3 資料未因驗收改動。取代誤選教材的元件案例與教材管理頁共 4/4、全前端 34 suites／99 tests、Production build 及 `git diff --check` 均成功。
- 當天教材版本修正（正式站已部署）：PR #82 已合併至 `main` commit `2efcd21e`，additive migration `correct_current_class_materials` 已套用，`commerce-manager` v10 為 ACTIVE，Netlify production deploy `6a96c25547f5b3000760339f` 已為 ready。正式 E3 已由管理員於 2026-09-01 建立第 2 版「2026 秋季」，目前教材仍為 Workbook 3、Super Easy Reading 3；本批新增「修正目前版本」模式，只允許管理員修正台北日期今天建立且目前生效的同一設定，可在同一天重複修正，每次須用最新 `updated_at` 重新預覽與二次確認；同一交易替換教材清單、更新學期名稱並寫入 `corrected` 前後快照，不建立重疊版本、不修改永久 entitlement、不刪除學習紀錄或作業快照。正式站第一次修正預覽以新增 Listening 3 驗證，正確顯示 1 位在校生與 0 份既有有效作業；未按下二次確認，資料庫 `corrected` 稽核筆數仍為 0，E3 正式教材未被修改。當天連續修正兩次的元件測試 1/1、教材管理頁 3/3、商務契約 35/35、全前端 34 suites／98 tests、Edge Function 語法、Production build 與 `git diff --check` 均成功。
- 新學期教材換版精靈（正式站已部署）：PR #80 已合併至 `main` commit `a05d964`。正式 `commerce-manager` 日誌確認原「教材商務服務無法使用」來自 `academy_enrollments` 對 `students` 有多個外鍵時使用模糊 embed，載入查詢已改用明確 `academy_enrollments_student_id_fkey`。管理員頁改為三步驟精靈，換版只允許在台北日期的生效當天執行；預覽會分列全部歷史教材永久保留、下學期教材、相較上一版增減項目、受影響學生與既有作業。正式 additive migration `term_material_rollover_entitlements` 已成功套用，新增的兩個 RPC 為 `security invoker`，`anon`／`authenticated` 均不可執行且只有 `service_role` 可執行；同一交易會盤點截至前一天的全部歷史教材版本、作業快照及有效播放證據，按 enrollment 建立可重複執行的永久 `academy_history` entitlement，再結束舊版、建立新版與 audit。`commerce-manager` v9 為 ACTIVE，OPTIONS 與公開方案 POST 均回應 200；Netlify production deploy `6a96764e8a43f10008bbea78` 已為 ready。正式 E3 唯讀預覽顯示 2 本歷史教材、3 位歷史學生、6 筆預計保留權限、1 位目前在校生及 0 份有效作業，頁面 Console 無 error／warning；依本批授權未按「二次確認並建立版本」，資料庫再次確認今日新增教材版本、換版 entitlement 與換版 audit 均為 0。商務契約 32/32、全前端 34 suites／97 tests、Edge Function 語法、Production build 與 `git diff --check` 均成功。
- 正式站優先發布規則：專案擁有者確認往後一般低至中風險修改在完成本機測試、Production build 與 diff 檢查後，直接 Push 功能分支、建立 PR、合併 `main`、部署相關非破壞性 Edge Function 與 Netlify production，再於正式網址驗收；固定測試站不再是每次發布的必要步驟。資料庫 migration／正式回填、登入與核心權限、付款／Webhook、破壞性操作、大範圍架構或套件改動仍列為重大改動，原則上先走隔離驗證並取得該批明確授權；若專案擁有者針對特定重大改動明確要求直接正式站測試，則依該批授權執行，但不得省略影響說明、回復方案及發布後驗收。本次離校教材永久保留已獲明確授權直接套用正式 Supabase、部署 `commerce-manager`、合併並發布正式 Netlify，不經固定測試站。
- 離校生歷史教材永久保留（正式站已部署）：PR #78 已合併至 `main` commit `59acc294`。Additive migration `preserve_departed_academy_materials` 已以正式版本 `20260901032833` 套用；盤點整合每段 enrollment 期間重疊的班級教材版本、班級作業教材及伺服器播放進度，離校 RPC 會在同一交易內建立永久 `academy_history` `student_book_entitlements`、以排定生效日結束 enrollment，並記錄保留教材清單。正式回填實際建立 4 筆永久 entitlement，影響 2 位既有離校生、共 2 本不同教材；永久欄位 4/4 正確，重複來源 0 筆，超出 enrollment 結束日的盤點資料 0 筆。管理員離校預覽會列出永久保留教材，學生設定頁會獨立顯示來源。NT$299「基本自主學習會員」只恢復已擁有教材的聽力、會話與複習功能，不要求重買實體書、不贈送新教材；正式方案再次確認 `assignments=false`、`requires_book_entitlement=true`，作業仍只允許有效在校 enrollment。`commerce-manager` v8 已部署為 ACTIVE，OPTIONS 與公開方案 POST 均回應 200；Netlify production deploy `6a96474608ff4ffb646d3849` 已發布，正式首頁、學生設定及離校管理路由均回應 200，正式 bundle `main.1dbd8689.js` 與本機建置一致且包含 `academy_history`。商務契約 28/28、學生設定 7/7、所有 Edge Function 語法、Production build 與 `git diff --check` 均成功；固定測試站依新發布規則未部署。
- 已完成測試範圍確認：專案擁有者確認登入與 Session、`authService`／`AuthContext`／Login、`ProtectedRoute`／角色首頁導向、一般會員／在校生／離校生的教材與作業權限回歸，以及 MusicPlayer 80% 聆聽、防 Seek／重播小段／加速作弊、單一 session 冪等與 teacher／admin 不累計等項目均已完成。後續規劃不得再把這四組當成尚未開始的下一項工作；本條為既有完成狀態註記，並非本輪重新執行全部測試。
- 學生首頁作業誤警告修正：正式 Edge Function 日誌確認離校＋AI 方案帳號的首頁 6 項資料中，只有 `assignment-manager` 依權限規則回傳預期的 403，其餘聽力、複習、AI、會話與教材目錄皆為 200。前端改以 `effective_access.features.assignments` 判斷是否載入作業；離校生、一般會員與試用會員直接使用空作業結果，不再把「沒有作業權限」誤顯示成資料更新異常，在校生若作業服務真的失敗仍會保留警告。相關 3 個 test suites／9 個案例、Production build 與 `git diff --check` 均成功。PR #76 已合併至正式 `main` commit `c566a6e`，Netlify production deploy `6a9636a75aa88400082aef23` 已發布且為 `ready`；正式離校＋AI 方案帳號已驗收首頁不再顯示誤警告，仍顯示無新作業、AI Premium 與自主學習內容，Console 無 error／warning。
- 舊會員方案文字與邏輯稽核：分支 `codex/fix-departed-ai-addon` 已推送並建立 PR #75。「全方位月訂閱」與「聽力月訂閱」確認來自早期 `all_access_monthly`／`listening_monthly` 方案及 `allcover`／`listeningonly` 學生欄位，舊會員紀錄只保留歷史相容，不再出現在現行方案卡、管理員可選方案、開通碼、手動授權或新帳號預設值。學生會員中心、首頁與帳號管理改以有效 grant 判定目前方案；只有舊紀錄而沒有現行有效權限時顯示「歷史會員權限（待轉換）」，避免把舊名稱誤認為仍可購買的商品。三支未被現行前端使用的舊建帳／更新 API 已部署為 `410 Gone`，引導使用目前的 `academy-student-manager`／`membership-manager` 流程。AI 商品、付款與帳務名稱統一為「AI 教材與發音練習」NT$499／月；`AI Premium` 則保留為有效 AI 加購會員的高級稱號，不是另一個方案或價格。稱號已加入學生首頁帳號卡、Navbar／手機選單、會員中心、我的設定及 AI 教材額度卡，未加購者不顯示。學生設定頁會把相同方案代碼的多筆歷史授權整理為一筆：有效方案優先，否則顯示結束日期最新的一筆；原始 grant 歷史資料不刪除。現行程式碼全域掃描只剩歷史方案辨識清單，以及與方案無關的 `student_listening_monthly` 聆聽統計表名稱；舊 migrations 與過往狀態紀錄保留原文作為稽核歷史。7 組相關前端測試共 35/35、14 支 Edge Function／共用模組語法檢查、Production build 及 `git diff --check` 均成功。`membership-manager` v32、`billing-manager` v25、`create-user` v18、`create-student` v18、`update-user` v17 均已部署為 ACTIVE，OPTIONS 回應 200，三支舊 API 的 POST 回應 410。固定測試站 deploy `6a963106ce55f0052cd49578` 已發布；具 AI 權限的既有在校沙盒帳號已在線上驗收首頁、設定頁、會員頁與手機選單的 AI Premium 稱號，商品名稱仍為「AI 教材與發音練習」，桌面與 412×915 無水平溢位且 Console 無 error／warning。PR #75 已合併至正式 `main` commit `bcc5c9a`，Netlify production deploy `6a9632a4d114460b95a71322` 已發布並完成正式站驗收。

本次進行中（2026-08-31）：

- 學生設定方案狀態修正：`codex/fix-departed-ai-addon` 已納入 PR #75 並部署固定測試站。離校生會從最近一次 enrollment 顯示實際離校日；「基本會員與 AI 方案」不再混入歷史 `academy_internal` 在學權限，已到期／撤銷方案也不再誤顯示續訂日。AI 加購名稱與權限提示統一為「AI 教材與發音練習」，明確包含 AI 教材生成及發音練習。學生首頁帳號卡也改以有效 grant 判斷主方案，不再被舊 `membership.plan` 誤標為舊版方案。正式站已建立一組離校＋基本會員＋AI 教材與發音練習沙盒帳號，驗證會員中心、AI 教材、發音練習及無新作業權限皆正確；正式站設定頁與首頁仍待 PR #75 合併並部署後複驗。會員中心、學生設定及方案標籤共 18/18 測試、Production build 與 `git diff --check` 均通過。
- 離校已到期會員摘要：PR #73 已合併至正式 `main` commit `30d8829c`。會員頁在有效 grant 已結束後改用會員紀錄的 `current_period_end`、`access_ends_at` 或 `trial_ends_at` 顯示實際結束日；已到期且歷史資料沒有日期時顯示「已結束」，不再誤顯示「無期限」。既有 Playwright 導覽與三種學生權限測試已整合，並新增離校且方案已到期的專用驗收情境；好友、戰績、PK 與合作賽則只加入 P2 未來規劃，尚未開始實作。會員中心 9/9、Navbar 5/5 通過；Playwright 桌面／手機共 8 個權限案例可正確載入，Production build 與 `git diff --check` 成功。固定測試站 deploy `6a952b89db316a425c46ba12` 已發布；Netlify production deploy `6a958e6548ca4d5e9ec873b5` 已發布且為 live，正式首頁、會員路由及新版 `main.57d27a85.js` 均回應 200。尚待以離校到期學生登入完成正式畫面驗收。
- 付費試用會員身分同步：分支 `codex/fix-trial-member-identity` 已推送並建立 PR #72；additive migration `promote_paid_trial_members` 已套用正式 Supabase。當 `trial_user` 的 `basic_membership_monthly` 真正啟用／已有付款紀錄，或教材訂單確認為 `paid`，資料庫會自動轉為 `textbook_customer`；更新條件只鎖定 `trial_user`，不覆蓋 `academy_student`、在校／離校紀錄或教材權限。正式回填影響 1 位，套用後 `aeplanbasic` 的資料庫與 effective access 都是 `textbook_customer`，待校正數量為 0；兩個 trigger 均啟用，函式採 `security invoker` 且 `anon`／`authenticated` 無執行權限。固定測試站會員頁重新整理後已驗收「一般會員／基本自主學習會員／使用中」，Workbook 1 與 Listening 1 仍可見。商務契約 23/23、`git diff --check` 與 Production build 已成功；Supabase Advisor 沒有本次 trigger／函式相關提示。PR #72 已合併至正式 `main` commit `306687a`。
- 一般會員教材入口與會員頁排版：PR #70 已合併至正式 `main` commit `6a4f9c8`。Navbar 依 `content-access` 回傳結果，只把已解鎖教材加入學生桌面「我的教材」下拉選單及手機 Sidebar；原「教材與功能」入口改名為「方案與功能」。`MembershipCenter` 頂端縮成會員身分、目前方案、使用狀態、到期日／剩餘天數摘要；會員身分分為一般會員、英文班在校生、英文班離校生及七天試用會員，避免三種有效帳號都只顯示「使用中」。已開通功能改為緊湊清單，尚未開通功能集中提示，英文班作業明確標示為在校生專屬；NT$299 基本會員及 NT$499「AI 教材與發音練習」緊接功能清單。永久基礎教材權限不會誤用短期 AI 加購的到期日。相關 2 個 test suites／13 個案例、`git diff --check` 與 production build 已成功；固定測試站 deploy `6a94d846e75f979ceaf03a86` 已驗收。真實離校會員摘要正確同時顯示「英文班離校生」、「基本自主學習會員」及「已取消，期限前可使用」；1600×900 與 412×915 無水平溢位，Console 無 error。PR #71 已合併至正式 `main` commit `2632a9b`，Netlify production deploy `6a94dacf2dd21d00082857d1` 已發布且為 `ready`，正式 bundle 已確認包含會員身分、離校生、我的教材與 AI 教材／發音方案文字；正式站發布閘門已解除。

本次進行中（2026-08-30）：

- 正式站功能升級與 AI 定價：PR #67 已於 2026-08-30 合併至正式 `main` commit `763404f`，完成固定測試站已驗收的商城導覽、跨站入口、會員權限總覽、發音教練、付款取消與相關安全修正，並保留正式站透明高對比 favicon。AI 方案已統一為「AI 教材與發音練習」NT$499／月；在校生可直接加購，一般會員與離校生仍需搭配 NT$299 基本會員，合計 NT$798／月。Additive migrations 與必要 Edge Functions 已先行部署；Netlify production 已載入本次 build 的 `main.046432c2.js` 與 `main.d1e4a911.css`，正式首頁、`/shop`、`/materials` 與 NT$499 方案文字已完成線上驗收。
- 正式站發布閘門：`AGENTS.md` 已新增永久規則，測試站完成驗收後，正式站同步與線上驗收成為唯一優先任務；正式站尚未更新前不得直接開始新產品功能，只能修正發布阻擋問題。本批整合已完成 GitHub push、PR #67、`main` 合併、Netlify production 與公開頁面驗收，發布閘門已解除。
- Firebase Auth-only 清理：PR #69 已於 2026-08-30 合併至正式 `main` commit `29ca1a25`。Firebase 控制台維持 Spark 免費方案與 Email／密碼 Authentication；前端只初始化 `initializeApp`＋`getAuth`，正式路由與導覽已移除 Firebase 清理後台，教材連結只使用 Supabase，不再匯入 RTDB，未被正式 App 引用的 RTDB／Firestore／Firebase Storage 舊元件也已移除；Firebase ID Token 驗證、Supabase 資料與 Cloudflare R2 音檔流程保持不變。30 個 test suites／79 個案例、`link-manager` 語法檢查與 production build 均成功，主要 JavaScript gzip 由約 456.92 kB 降為 370.04 kB。固定測試站 deploy `6a944334c6d91a9f3937a64a` 已發布並完成首頁、商城、教材與登入狀態巡覽；正式 `link-manager` v9 已部署為 `ACTIVE`，OPTIONS 健康檢查回應 200；Netlify production deploy `6a9448c6638a360008338f33` 已發布並載入 `main.d167ed12.js`。遠端 `legacy-cleanup` Function 尚未刪除，若要移除仍須另行明確同意。

本次進行中（2026-08-29）：

- 商城導覽易用性：重整桌面與手機版商城 Header，商城核心操作優先顯示，聽力平台與公開網站移至次要／其他服務區；手機版改為品牌、購物車與分組選單，補上目前路由反白、明確功能說明、背景捲動鎖定、遮罩與 Escape 關閉。相關 4 份測試共 9 個案例、`git diff --check` 與 Production build 已成功；桌面 1280px 與手機 412px 本機實測無水平溢位，固定 Header 維持 `y=0`。功能 commit `7a98a5e` 已推送至 `codex/test-integration-20260828`，固定測試站 deploy `6a923a68a7bc0ba8e777da80` 已發布並再次確認 412px Header、分組選單與背景鎖定正常；尚未合併 `main` 或部署正式站。
- 測試環境授權規則：功能／測試分支完成相應驗證後可直接 commit、Push 並部署固定測試站 `alanenglish-student-test.netlify.app`，不需逐次詢問；直接修改／合併 `main`、正式站部署與正式資料操作仍須另行確認。
- 導覽列固定偏好：所有具有主要 Navbar／Header 的頁面都應固定在螢幕頂部，內容保留正確頂部空間且不遮住 iPhone safe area。已確認公開首頁 `ShowcaseNavbar` 與登入後平台 `app-header` 使用 `fixed`；商城全路由及 `/materials` 共用的 `commerce-site-header` 原本使用會受根節點 overflow 影響的 `sticky`，本次改為固定定位，並補齊桌面與 412px 手機版內容位移。相關 5 份測試共 11 個案例、`git diff --check` 與 Production build 已成功；本機 412×600 實測 Header 在頁面捲動 193px 後仍維持 `y=0`，內容起點 78px 高於 Header 底部 62px，且沒有水平溢位。功能 commit `3f218b7` 已推送至 `codex/test-integration-20260828`，固定測試站 deploy `6a9233c604c392adbcd6af59` 已發布；尚未合併 `main` 或部署正式站。
- 跨站導覽：商城 Header 在手機版保留網站首頁並新增學習平台入口；公開首頁導覽及登入後桌面／手機選單新增實體教材商城入口，讓公開網站、學習平台與商城可以雙向往返。已由 commit `59f3986` 部署測試站（Netlify deploy `6a917f42b66a63870fe478de`），412px 手機版無水平溢位且導覽按鈕均可見；尚未合併 `main`。
- Sidebar：補齊學生主要功能路由的目前頁面反白，開啟手機 Sidebar 時自動將目前路由捲動至接近中段；教材分類也會依目前教材路由標示 active。
- 公開首頁手機 Sidebar：修正固定 Navbar 層級高於 Offcanvas，導致 Sidebar 品牌與關閉區被蓋住，並讓頂端關閉按鈕固定靠右；待重新建置、推送及部署測試站。
- 商城 Stripe 回跳：修正固定測試站建立 Checkout 後仍被 `PUBLIC_SITE_URL` 導回正式站，造成跨網域商城 Session 不存在並誤顯示「付款不屬於目前帳號」。`store-commerce` 改為讀取瀏覽器 `Origin`，且只允許正式站與固定測試站兩個來源；付款成功與取消都回到原始商城網域，未知來源會被拒絕。Stripe 沙盒實際訂單已由 Webhook 正確標為 `paid`／`preparing`；修正 commit `7e87458` 已推送至 `codex/test-integration-20260828`，`store-commerce` v6 已部署並為 ACTIVE。固定測試站的付款成功與取消回跳已由專案擁有者實測通過。
- 商城取消付款：Stripe 取消回跳會帶入訂單編號並由登入中的商城帳號呼叫後端；後端核對訂單所有權與 Stripe metadata、拒絕已完成付款、使仍開啟的 Checkout Session 失效、釋放保留庫存，再將付款狀態記為獨立的 `cancelled` 且不出貨。歷史訂單與管理後台會以紅色顯示「已取消付款」，既有等待付款訂單也提供明確的取消按鈕。Additive migration `20260828145308_store_order_customer_cancelled_status.sql` 已套用並確認兩個 constraint 含 `cancelled`；功能 commit `ab409d0` 已推送至 `codex/test-integration-20260828`，`store-commerce` v7 已部署並為 ACTIVE，固定測試站 deploy `6a91a531770623642d74759a` 已發布。商城契約 13/13、Edge Function 語法、`git diff --check`、Production build、測試站 `/shop/orders` HTTP 200 與 Edge Function OPTIONS 200 均通過；仍待由登入中的商城帳號點擊既有等待付款訂單的取消按鈕，驗收紅色狀態與庫存釋放結果。
- 商城教材自動開通：新增付款商城訂單以已驗證 email 對應新建立的 Firebase 學生帳號，將已付款商品包的 Workbook／聽力本／網站教材寫入教材權限，並建立 90 天網站使用權；商城登入與聽力平台登入仍維持分離。正式套用 migration、部署 Edge Function 與付款端到端驗收尚未完成。

正式網站：<https://alanenglish.com.tw>

GitHub：<https://github.com/hi4u44r306/AlanEnglish>

正式部署分支：`main`

本批開發基準 commit：`54f99e1`（開始本階段實作時的 `origin/main`）

> 本文件只記錄目前開發狀態。永久架構、安全與工作規則請閱讀根目錄 `AGENTS.md`。
> 目前產品、角色、權限與跨功能邏輯請閱讀根目錄 `PROJECT_LOGIC.md`。

## 1. 專案目前階段

### 高對比 Alan English Favicon（2026-08-29）

- PR #63 已合併至 `main` merge commit `5f14988`，Netlify production 已發布。
- 保留原始 AE 流線造型，改為深品牌藍背景、白色 A、黃色 E，並輸出 16px／32px PNG、含 16px／32px／48px 的 ICO、180px Apple Touch Icon 及 192px／512px Web App 圖示。
- `public/ae-icon.jpeg` 保持不變；若正式站效果不理想，可撤回 PR #63 的獨立 favicon 變更完整回復。
- `git diff --check`、Production build（含 4 個公開路由 SEO HTML）與本機瀏覽器引用驗證成功；正式 `favicon-32x32.png` 回應 HTTP 200，SHA-256 與本機新版完全一致，正式頁面載入新版 32px／16px／ICO／Apple Touch Icon，Console 0 errors。
- 白邊修正 PR #65 已合併至 `main` merge commit `7dbe705` 並由 Netlify production 發布：外圍白色畫布改為真正透明，保留白色 A 與原有 AE 圖示；已重新輸出 PNG、ICO、Apple Touch Icon 與 Web App 圖示。`git diff --check` 與 Production build（含 4 個公開路由 SEO HTML）成功；正式 `favicon-32x32.png` 回應 HTTP 200、SHA-256 與本機透明版一致，四個角的 alpha 均為 0。

### UI／UX Playwright 導覽測試（2026-08-28）

- 分支：`codex/playwright-navigation-tests`，尚未 push、建立 PR 或部署。
- 新增 Playwright 桌面 1600×900 與手機 412×915 Chromium 測試，涵蓋公開頁面、公開頁站內連結、舊路由重新導向、正式 404，以及未登入時 34 個受保護路由必須回到登入頁。
- 新增學生、老師與管理員登入後的入口顯示、允許路由及直接輸入未授權網址測試；帳密只接受 Shell 環境變數，沒有專用測試帳密時安全略過，不建立或修改遠端學生資料。
- 新增 `docs/UI_UX_ROLE_ACCEPTANCE.md`，提供訪客、英文班學生、試用者、教材購買者、離校生、老師及管理員的桌面／412px／iPhone Safari 驗收表。
- 驗證結果：Playwright 公開／未登入測試 30 個通過；2026-08-28 再以既有的一般會員、在校生、離校生三個專用測試帳號對正式網站執行學生角色導覽，桌面與 412px 共 18 個案例全部通過。`MainNavbar.test.jsx` 3 個案例通過；Production build 成功。
- 本機 `127.0.0.1` 登入會被既有 Firebase API Key referrer 限制正確拒絕；角色登入測試需設定 `E2E_BASE_URL` 指向允許的 Deploy Preview 或正式網域，不放寬 Firebase 限制。
- 帳密測試會停用 trace、影片、截圖與 HTML 報告，送出登入後立即清空密碼欄，避免失敗快照保存明文；測試結束保留真正的 Playwright exit code再清除環境變數。
- 尚待驗證：老師／管理員專用帳號的 10 個角色案例，以及 iPhone Safari 實機 safe area、鍵盤與音檔行為。

### 三種學生方案 Playwright 權限驗收（2026-08-30）

- 分支：`codex/playwright-entitlement-tests`，基於 `origin/main` commit `9eea338`；尚未 push、建立 PR 或部署。
- 新增一般會員、英文班在校生與英文班離校生的作業、就讀歷史及教材 entitlement 測試，桌面 1600×900 與手機 412×915 共 6 個案例；直接驗證 `assignment-manager`、`commerce-manager`、`content-access` 的回應，不只檢查前端入口是否隱藏。
- 初次正式站結果為 4/6：一般會員與離校生在桌面／手機均無今日作業入口，作業 Edge Function 拒絕回傳新作業；離校生狀態與 `enrollment_history` 仍保留；未授權教材直接輸入網址會回傳 403 `book_entitlement_required`。兩個失敗均因 E3 沒有班級教材設定。
- 經使用者明確同意後，正式 Supabase 建立 E3 班級教材版本 1，自 2026-08-30 生效，教材為 `Workbook_3` 與 `SER_3`，並寫入 class material audit；建立一份 E2E 臨時聽力作業後，以強制至少回傳一份作業的斷言完成驗收（後續整理為 `E2E_REQUIRE_ACADEMY_ASSIGNMENT=true` 開關）。正式站桌面／412px 三種帳號共 6/6 通過後，臨時作業已停用；E3 兩本班級教材設定保留。
- 臨時作業停用後再以最終測試版本執行正式站回歸，桌面／412px 仍為 6/6 通過；此時在校生驗證作業服務成功與班級隔離，教材則驗證 E3 班級教材可開啟。需要再次驗收實際作業顯示時，先建立明確的臨時 fixture 並設定 `E2E_REQUIRE_ACADEMY_ASSIGNMENT=true`。
- 相關 React 測試 6/6 通過；Production build 成功並產生 4 個公開路由 SEO HTML；`git diff --check` 通過。帳密未寫入 Repository，測試後 `test-results` 已清除。

## 已部署：會員續用、班級教材與教材商品包

以下規則已由 PR #50 實作、PR #51 對齊第一版 migration，並由 PR #52 完成授權與商務安全強化；正式 migration、Edge Functions 與 Netlify production 均已部署：

- 教材擁有權與網站使用權分開。購買／兌換教材永久保留教材擁有權與歷史紀錄，另附自兌換日起 90 天網站使用權，且不自動續費。
- 七天試用不需信用卡、不自動續費，只能使用獨立體驗內容，不能查看正式教材或英文班作業。
- 基本會員每月 NT$299，可使用全部正式聽力教材、情境會話與智慧複習，不包含實體教材、英文班作業或 AI Premium；「AI 教材與發音練習」為 NT$499／月獨立加購。
- 教材來源採疊加式 ledger：在校班級、自購、管理員贈送、開通碼與試用互不覆蓋。班級固定 E1、E3、E5、E7。
- 離校不是停用帳號；班級來源與新作業於生效日結束，自購／贈送教材、XP、AE Points、等級、歷史作業與進度保留。已付款月費與 AI 使用至 `current_period_end`。
- 月費支援 Customer Portal、本期結束取消、到期前恢復與付款失敗；Checkout 前必須有有效家長 Email。通知事件、學生收件匣、去重鍵與 Email 佇列已納入實作，寄送沿用既有 Resend adapter，未設定 provider 時保留待送。
- 班級教材設定與教材商品包分開管理。商品包必須各有一本課本、一本 Workbook、一本聽力本、單一售價及 Stripe 測試 Product／Price 才能上架。
- 三本組合教材包目前單一售價為 NT$1,380，不另設會員價；既有缺課本的 Level 1 沙盒商品退回草稿，補齊課本並重新核對內容後才能上架。正式收款仍須另建 Stripe live 商品與 Price。
- 目前不建立年費。累積月費續訂率、取消原因與客服資料後，才評估年費的折扣、退款、教材升級與客服成本條件。

Alan English 已從舊 React／Firebase 網站修復，進入 Firebase Authentication、Supabase、Cloudflare R2 與 Netlify 的產品化階段。

目前已完成：

- 基本登入與角色分流
- Firebase Auth 與 Supabase 學生資料對應
- 教材及音檔基本播放
- Cloudflare R2 私有音檔搬移
- 學生類型與疊加式會員權限
- 英文班分班週期
- 英文班學生帳號建立
- 英文班學生邀請式帳號建立（已部署）
- 英文班學生帳號名稱＋登入卡流程（已部署）
- Firebase 忘記／修改密碼與客服案件流程（已部署）
- AI 教材額度卡顯示每日及每月重新計算倒數（已部署）
- 首次登入與全站 Session 同時載入資料時共用請求，避免成功後被競態登出
- 公開產品首頁
- 會員方案展示
- 固定 Navbar
- 手機 Sidebar 第一版
- 作業頁固定迷你播放器

最近完成：

- PR #60：Navbar 的重複「建立音檔／管理音檔」入口已合併為「音檔管理」，管理員桌面與手機選單新增 `/admin/links` 的「新增連結」入口；已合併至 `main` commit `b293a125`，Netlify production deploy `6a9044db755e5800084fe0fb` 已發布且為 `ready`。
- PR #57：商城驗證信重寄、驗證完成頁與 Stripe Checkout locale 修正已合併至 `main` commit `2fead503`；Netlify production deploy `6a9022d207447f0008a03b45` 已發布且為 `ready`。正式 `/shop/register` 已顯示重新寄送入口，失效驗證連結會進入 `/shop/verified` 提示頁；仍待以新的可收信沙盒地址完成收信、驗證、重新登入與 Stripe 沙盒付款端到端驗收。
- PR #55：公開 `/shop` 獨立教材商城已合併至 `main` commit `96b7877` 並正式發布。商城商品與程度推薦可匿名瀏覽，購物車保存於瀏覽器；結帳、寄送資料與歷史訂單使用獨立 Supabase Auth 商城帳號，不讀取或覆蓋聽力平台 Firebase Session，同一 Email 可分別註冊。新增商城訂單／地址／商品快照／狀態歷程／配送方式資料模型、有限庫存原子保留與逾時釋放、Stripe Hosted Checkout、簽章 webhook 付款核對、全額退款、客戶訂單／物流查詢，以及 Firebase 管理員出貨與運費設定。正式 migration `storefront_orders` 與 `store_order_foreign_key_indexes` 已套用；`store-commerce` v1、`commerce-manager` v4、`stripe-webhook` v19 均為 ACTIVE，商品目錄遠端呼叫回傳 200。11 個商城契約、22 個教材商務契約、10 支 Edge Function 語法檢查、Production build 與 Netlify Deploy Preview 均成功；Netlify production deploy `6a8fdd817ae3a3d38f4c6e7c` 已發布，正式 `/shop`、登入、購物車、訂單、管理員訂單與 sitemap 路由皆回傳 200。仍需由管理員確認退換貨／隱私條款、Supabase 驗證信 redirect、Stripe Webhook 事件訂閱，並完成 Stripe 沙盒端到端付款。
- PR #54：網站使用手冊、教材商品頁導覽與正式根路徑懸浮 Header 已完成；一次性教材 Checkout 不再被 `sync` 誤判為月費訂閱，付款成功頁會核對登入學生、Stripe Customer、purchase、package 與 Checkout Session 後顯示教材付款結果並返回教材頁。`commerce-manager` v3、`billing-manager` v20 均為 ACTIVE，後者無登入請求仍回傳 401；22 個教材商務契約測試、`git diff --check` 與 Production build 通過。Netlify production deploy `6a8fb5de1cfd58cc7c08cda3` 已發布至 `alanenglish.com.tw`。
- PR #50／#51／#52：會員續用、班級教材與教材商品包已合併至 `main`；安全稽核修正教材 Checkout webhook、離校生班級教材存取、會員教材價方案代碼、已上架商品包完整性、離校生恢復與 Stripe 訂閱取消／恢復、家長 Email 驗證及到期通知排程。正式 migration `20260827013903_membership_commerce_authorization_hardening.sql` 已套用並驗證函式、三個 trigger 及角色權限；`record-play` v21、`content-access` v17、`billing-manager` v19、`stripe-webhook` v18、`guardian-email` v14、`commerce-manager` v2、`notification-manager` v2 均為 ACTIVE 且維持 `verify_jwt=false`。20 項商務 contract、9 支 Edge Function 語法檢查、3 份前端測試共 10 項及 Production build 均成功；Netlify production deploy `6a8f95142703d100093c816b` 已發布 `558437c` 且為 `ready`。
- PR #48：離校生會員 grant 同步錯誤已修正並合併至 `main` commit `86e519e`；additive migration `20260826163017_fix_membership_grant_plan_sync.sql` 讓 Stripe 會員保留實際方案與來源，並停止舊版在校會員鏡像產生第二份 `academy_internal` 權限，在校資格只由 `academy_enrollments` 管理。Migration 已套用正式 Supabase，7 筆有效／暫停中的錯誤 grant 已整理，整體有效不一致數量為 0。`aeplanalumni` 已確認為無有效在校 enrollment、有效 `basic_membership_monthly` Stripe 方案，作業權限為 false、AI 權限為 false，可再選購離校生 NT$99 AI 加購。會員中心測試 5/5、Production build 與 `git diff --check` 通過；Netlify Production deploy `6a8f1813ccd0757e9a9d75a6` 已發布且為 ready。
- PR #21：AI 加購付款按鈕載入狀態、AI Premium 啟用卡、每月續訂日與 Navbar／手機 Sidebar 徽章；已合併並部署正式 Netlify。
- `membership-manager` v19：只回傳 AI 加購的續訂日期與週期結束取消狀態，不回傳 Stripe 識別碼或任何金鑰；已部署且為 ACTIVE。
- PR #23：在校生會員名稱與 iPhone 日期欄位寬度修正；已合併至 `main` 並完成 Netlify 正式部署。
- `membership-manager` v20：修正無期限英文班權限被顯示為剩餘 0 天；已部署且為 ACTIVE。

進行中：

- `codex/pronunciation-coach-mvp`：AI 發音教練第一階段已完成本機原型，新增登入後 `/student/pronunciation` 與桌機／手機導覽入口，先提供「日常問候」4 個國小生朗讀關卡。學生可聽慢速示範、錄製最多 12 秒語音、回聽後送出；瀏覽器會轉為 16 kHz 單聲道 PCM WAV，後端會再次檢查實際 WAV 標頭，只接受固定關卡與正確音檔格式，重新驗證 Firebase 帳號、有效會員及既有 `ai_materials` 權限，再由 Azure Speech Pronunciation Assessment 回傳整體、正確度、流暢度、完整度、自然語調與逐字綠／黃／紅結果。原始錄音不寫入資料庫或 Storage。`AZURE_SPEECH_KEY`、`AZURE_SPEECH_REGION` 與 `AZURE_SPEECH_ENDPOINT` 已由專案擁有者保存至 Supabase Secrets，且名稱已完成唯讀確認；程式以區域建立 Azure 官方 Speech-to-Text 端點，不會將金鑰傳到前端。目前尚未部署 `pronunciation-coach`、建立持久用量紀錄或調整 NT$299 方案，因此尚未產生本功能的語音 API 費用，也未完成真實錄音端到端驗收。前端 3 份測試共 5 個案例、Edge Function TypeScript 本機打包、`git diff --check` 與 Production build 均成功；尚未 commit、push、建立 PR 或部署。
- `codex/link-edit-track-order`：教材連結管理新增名稱與 URL 編輯、HTTP(S) 格式驗證與管理員後端 update contract；公開連結改為分類內依名稱自然升冪，音檔管理頁依 `sort_order`、頁碼／檔名與 id 穩定升冪。2 份測試共 4 個案例、`link-manager` TypeScript 語法檢查、`git diff --check` 與 Production build 已成功；尚未 push、建立 PR、部署 Netlify 或重新部署 `link-manager`。
- `codex/seo-public-foundation`：SEO 第一階段已在隔離工作樹完成但尚未推送或部署。品牌首頁改為 `/`，教材音檔入口固定為 `/links`，`/home` 與 `/showcase` 在 Netlify 回傳 301 至 `/`；`/`、`/links`、`/shop`、`/materials` 的 build 會產生各自獨立 title、description、canonical 與社群分享 metadata。其他登入、付款、會員、後台與未知路由首次 HTML 回應統一使用 `noindex,nofollow` 且不輸出 canonical，sitemap 只列四個公開可索引頁。本機 Netlify 模擬已確認四頁皆為 200 且 canonical 正確、兩個舊首頁為 301、私人／未知路由為 noindex；SEO 合約 4/4、相關元件 6/6 與 Production build 成功。下一階段才新增方案、功能、家長／老師與商品詳情內容頁，部署後才提交 Search Console。
- `codex/store-email-verification-resend`：商城註冊頁新增真正呼叫 Supabase `auth.resend` 的「重新寄送驗證信」，成功請求有 60 秒冷卻，提示不洩漏帳號是否存在或是否已驗證；新驗證信導向獨立 `/shop/verified`，成功時顯示「謝謝，已完成驗證」與 5 秒倒數，清除目前商城 session 後回到原結帳目的地的商城登入頁，過期／已使用連結則提供登入與重寄入口。Supabase Auth 已允許正式站與固定測試站的 `/shop/login`、`/shop/verified` 共 4 個 Redirect URLs。商城 Checkout 500 已由 Edge Function log 確認為 Stripe locale 誤用 `zh_TW`，修正為 `zh-TW` 後 `store-commerce` v2 已部署並為 ACTIVE；失敗訂單仍安全標為 failed／cancelled、不會出貨。驗證／重寄前端測試 4/4、商城契約 11/11、`git diff --check` 與 Production build 成功。功能 commit `d43af95` 已推送並建立 PR #57，兩個 Netlify Deploy Preview 皆通過；固定測試站 deploy `6a8ffd01012805d73b60bf2d` 已發布且為 `ready`，已確認 `/shop/verified` 的失效提示、重寄入口與 `/shop/register` 重寄按鈕。正式 `main` 尚未合併／發布，需使用者再次明確授權；另待以未驗證的可收信沙盒地址完成「重寄、收信、驗證完成頁、重新登入、Stripe 沙盒結帳」端到端驗收。Supabase 專案目前仍使用預設寄信服務；正式開放一般學生收信前必須設定既有 Resend 或其他自訂 SMTP，且不得把 SMTP 密碼提交到 Git。
- PR #47：學生手機版 Header 將通知與漢堡按鈕整合為右側操作群組，修正通知貼近 Logo、漢堡單獨靠右的不自然間距；已合併至 `main` commit `fca1612`。`MainNavbar` 測試、`git diff --check` 與 Production build 已通過，固定學生測試站 deploy `6a8ef77517662da3aeca86a2` 已發布；仍待手機實機視覺驗收。
- `codex/delete-test-accounts`：後台帳號管理新增管理員專用「永久刪除」入口，Email 帳號需輸入完整 Email，校內帳號則需輸入完整登入名稱確認。Migration `20260826143450_allow_admin_test_account_deletion.sql` 允許清除一般測試資料；後續 `20260826145459_stripe_test_account_cleanup.sql` 增加 Stripe test/live 標記，使測試模式訂閱與付款可在刪除帳號前一併安全清理，正式或無法確認模式的付款、教材購買及啟用碼兌換仍會拒絕刪除。Webhook 與付款同步會保存 Stripe 模式。兩個刪除 migrations 已套用，`academy-student-manager` v20、`billing-manager` v17、`stripe-webhook` v16 為 ACTIVE；v20 僅新增固定測試站來源白名單。三組零付款測試帳號已建立、啟用、登入並驗證目前皆可刪除：一般會員無英文班歷史、在校生保有有效在學、離校生保留已退班歷史。
- `codex/membership-ai-pricing`（功能 commit `e08445a`）：基本自主學習會員為 NT$299／月；一般會員 AI 加購為 NT$129／月，合計 NT$428；英文班在校生與離校生 AI 優惠為 NT$99／月，離校生需搭配基本會員，合計 NT$398。Additive migration `20260826132237_membership_ai_pricing.sql` 已套用；Stripe 沙盒 NT$299／NT$129 Price 已建立並寫回方案，NT$99 沿用既有測試 Price。`membership-manager` v26 已部署正確資格篩選；測試站已驗證一般會員只先顯示 NT$299、在校生只顯示 NT$99、離校生只先顯示 NT$299。NT$299 付款完成後的 NT$129／NT$99 解鎖仍待實際 Stripe 測試付款驗收。19 份前端測試共 52 個案例、8 個純後端資格／Stripe 金額測試、8 支 Edge Function TypeScript 語法解析、`git diff --check` 與 Production build 均成功；固定測試站 deploy `6a8f036f97d14d06abc85be8` 已發布。
- PR #45：預設頭像與完成裁切的自訂照片都必須經過最後確認才會儲存；確認前不呼叫套用／上傳 API，取消預設頭像不變更資料，自訂照片則可返回繼續調整。已合併至 `main` commit `3654e2bc`，Netlify production deploy `6a8ee69aa4ba77000897303a` 已發布且為 ready。相關 `StudentSettings` 3 個測試案例、`git diff --check` 與 Production build 已通過；固定學生測試站已用登入中的學生帳號驗證預設頭像確認／取消流程與 Console，自訂照片仍待手機實機選檔驗收。
- PR #40：生日欄位手機版垂直排列、頭像裁切的 iPhone Touch 支援，以及獨立 `/student/notifications` 通知頁已合併至 `main` commit `5518922c` 並完成 Netlify 正式部署；`membership-manager` v25 已部署且為 ACTIVE。
- PR #42：修正頭像拖移座標回傳欄位錯誤，並讓 Pointer capture 使用數字型 ID、保留舊版 Safari Touch fallback；已合併至 `main` commit `87cf36a4` 並完成 Netlify 正式部署。
- `codex/default-avatars-required-names`：將生日欄位改為年／月／日三個原生選單，避開 iPhone Safari 日期控制項的固有寬度；新增五款遊戲化預設頭像與後端白名單選擇 action，切換預設頭像時移除舊的私人上傳檔，正式站透過 Netlify Image CDN 提供縮圖。新建／CSV 學生與首次登入卡啟用均要求中英文姓名，前後端同步驗證；同時保留 activation／recovery 查詢的明確 `student_id` 外鍵，避免 relation ambiguity 回歸。4 份相關測試共 16 個案例、兩支 Edge Function TypeScript 語法解析、`git diff --check` 與 Production build 均成功；尚待 iPhone Safari 實機視覺驗收、GitHub push、Netlify 與兩個 Edge Functions 部署。
- PR #36：學生「我的設定」頁面已於 2026-08-26 合併至 `main` commit `29e1e567`，並由 Netlify 正式發布。頁面集中顯示／安全管理頭像、中文／英文姓名、班級、等級、XP、AE Points、AI Premium／AI 教材權限與出生年月日；排行榜改為導向設定頁更換頭像。Header／手機 Navbar 新增通知入口與未讀徽章，通知資料表僅供受 Firebase 驗證的 Edge Function 依自己的 `student_id` 讀取與標記已讀。新邀請啟用卡在密碼欄位下新增出生年月日與基本資料預覽。頭像接受 JPG／PNG／WebP，儲存桶與後端上限同步改為 5MB，超過上限且不超過 20MB 的照片會先在瀏覽器縮放／壓縮。`student_profile_notifications` migration 已套用；已確認 `students.date_of_birth` 與 `student_notifications` 存在，後者啟用 RLS 且 `anon`／`authenticated` 無直接 DML 權限。`membership-manager` v24、`academy-student-manager` v15 與 `gamification` v3 已部署且為 ACTIVE，儲存桶限制已確認為 5MB。三個相關 Jest 測試與 Production build 成功，仍需以學生帳號進行桌機、412px 與 iPhone Safari 實機驗收。
- `codex/dark-gamified-sidebar`：學生 Sidebar 已統一為深藍遊戲化視覺，桌機寬視窗不再回退成白色；學生名稱下方新增目前 Lv、總 XP、金色 XP 進度條與距離下一級提示，資料僅讀取既有 `gamification` summary。`MainNavbar` 單元測試與 Production build 已通過，2026-08-25 已直接快轉至 `main` commit `a21146d`；本機未安裝 GitHub CLI，因此未建立 PR，Netlify 自動部署狀態尚未驗證。仍需以登入中的真實學生帳號完成視覺驗收。
- 新建立英文班在校生改用唯一帳號、一次性 QR 啟用卡、兩組復原碼與自行設定密碼；家長 Email 改為選填聯絡資料。
- 重新發登入卡功能已部署：僅管理員可對尚未啟用、使用中的英文班帳號產生新 QR 與兩組復原碼，舊卡會撤銷。`academy-student-manager` v12 的啟用／復原查詢調整曾造成全體學生帳號服務失效，已立即回復為 v13；後續必須先以隔離沙盒資料驗證，再處理 QR 掃碼查詢問題。
- 非英文班帳號的 Firebase 驗證／重設 action link 改由 Edge Function 產生，再使用既有 Resend 寄件網域寄出品牌信件。
- 後台帳號生命週期使用安全停用／恢復；已停用帳號預設從清單隱藏，管理員可切換帳號狀態篩選後恢復。已建立的學生帳號不再提供永久刪除入口，未領取且尚未建立帳號的邀請仍可刪除。
- 後台方案顯示依學生類型與有效權限自動判定，不再讓櫃檯編輯舊版 `allcover`／`listeningonly` 欄位。
- 學生 Dashboard 對尚未購買 AI 教材加購的帳號顯示 AI POWER-UP 宣傳卡；已購買者不顯示。
- 後續階段：使用小批量測試學生驗證 CSV 實際建立、部分失敗與結果下載。

PR #29 預覽部署與後端狀態（`codex/admin-ui-csv-student-import`）：

- 管理 Dashboard 已將 9 欄資訊合併為 6 欄、移除重複快速管理卡與未啟用的 LINE 預留欄位，並降低管理頁字重、提高小字與表單可讀性。
- 學生 Dashboard 已放大今日學習路線的任務進度數字，加入老師作業 XP／AE Points 獎勵提示，並將學習累積卡改為圖示與數據並排，減少手機版空白。
- 發布作業介面已移除需要學生個別加購的 AI 測驗／完整任務包，只保留全體英文班學生可完成的聽力作業；一份作業可跨多本教材累加音檔，並依教材顯示已選頁碼／Unit 摘要。已發布作業可由建立者或管理員安全停用，學生不再看到但既有進度仍保留。`assignment-manager` v18 已於 2026-08-24 部署並為 ACTIVE；前端介面尚未部署 Netlify。
- 學生 Dashboard 的 AI 專屬練習只對有效 AI 權限顯示；未加購者從其他入口進入 AI 教材頁時會回到頁首看到加購卡。既有 AI 類作業也由後端依有效 AI 權限過濾與拒絕提交。
- 智慧錯題複習只使用既有錯題資料與間隔排程，不呼叫生成式 AI、不消耗 AI 額度，因此維持所有具 `review` 權限的學生可用。
- CSV 批次建立學生第一版已完成：範本下載、CSV 解析、伺服器預覽、E1／E3／E5／E7 與 Email 驗證、每批 25 位上限、admin-only 批次建立、逐列成功／失敗、結果下載、request ID 防重複提交與不保存臨時密碼的操作紀錄。
- Additive migration `20260824124647_academy_student_csv_batches.sql` 已於 2026-08-24 套用遠端 Supabase；兩張資料表啟用 RLS，`anon` 無讀取權，`service_role` 可執行伺服器 audit 寫入。
- 管理員帳號清單已改為預設只顯示使用中帳號，並新增 Role、Class、Plan、開通狀態、帳號狀態與是否啟用的組合篩選；停用後從預設清單隱藏，切換為「已停用」即可恢復。已建立學生帳號的永久刪除入口已移除，未領取邀請仍需輸入完整 Email 才能刪除。
- Additive migration `20260824143810_admin_safe_account_deletion.sql` 已套用，RPC 只授權 `service_role`；一次性 Sandbox Test 刪除嘗試未刪除 Firebase 或 Supabase 資料，`20260824154915` 與 `20260824155347` 已依序套用並恢復原本嚴格刪除政策。專案擁有者已設定 `FIREBASE_SERVICE_ACCOUNT_JSON`，未讀取或輸出內容；因產品改採停用隱藏，不再繼續帳號永久刪除流程。
- PR #29 的內容已包含在 PR #30，兩者於 2026-08-25 一併標記為已合併；`main` merge commit 為 `199b02a`，Netlify Production 已發布同一 commit 並為 `ready`。
- 全部 13 份測試檔共 34 個案例通過，Production build 成功，Supabase security advisors 無警告；帳號管理已於本機管理員 Session 驗證預設隱藏、已停用篩選、恢復入口與永久刪除按鈕移除。412px Preview 公開頁／登入導向正常，登入後 CSV 伺服器預覽已用虛構資料驗證且未寫入學生，Console 無錯誤。本機沒有 Deno，Edge Function 的正式型別驗證由 Supabase 部署 bundling 完成。
- 2026-08-25：全站 Router／顯示邏輯稽核、管理員手機卡片、停用帳號標示、Dashboard RWD、權限式作業捷徑與 AI 宣傳判斷已隨 PR #30 合併並部署。
- 2026-08-25：根目錄 `PROJECT_LOGIC.md` 已隨 PR #30 合併，集中記錄身分、疊加式權限、方案、頁面顯示、AI、作業、聽力、帳號生命週期、CSV、付款與 RWD 邏輯。
- 2026-08-25：英文班登入第一階段已隨 PR #30 合併並部署。正式 Supabase migration `20260825125826_academy_student_login_activation` 已成功套用；`membership-manager` v23、`academy-student-manager` v9、`auth-email` v1 均為 ACTIVE，OPTIONS 健康檢查成功。Netlify Production 已發布 `main` commit `199b02a`；首頁、學生啟用與復原路由皆回應 HTTP 200。16 份測試檔共 41 個案例通過，Production build 成功；既有英文班假 Email 帳號尚未轉換，真實寄信收件與垃圾郵件表現尚未驗證。
- 2026-08-25：`codex/student-nav-password` 已推送 GitHub。學生桌面 Navbar 改為常用入口＋完整 Sidebar；英文班首次啟用、復原與帳號安全頁改為學生自訂至少 6 個字元的密碼，並加入小寫鍵盤提示、顯示／隱藏與清楚的長度錯誤。17 份測試檔共 43 個案例、Edge Function TypeScript 語法解析、Production build 與 `git diff --check` 均成功；412px 密碼頁欄位、顯示切換與 Console 已驗收。`academy-student-manager` v10 已部署為 ACTIVE，未修改 migration 或正式資料，OPTIONS 健康檢查回應 204。桌面學生 Navbar 尚未用登入中的真實學生 Session 做視覺驗收；PR 與 Netlify Deploy Preview 尚未建立。
- Supabase CLI `db push --dry-run` 仍會被歷史 migration 時間戳差異阻擋；本次只透過 migration API 套用已確認缺少的新 migration，未將任何正式 migration 標記為 reverted。後續不得直接使用 `db push --include-all` 或盲目 repair。

目前下一個主要開發方向：

1. 以明確標記的沙盒學生驗證「CSV 建立 → 列印登入卡 → 掃碼啟用 → 帳號登入 → 復原碼重設」完整流程
2. 使用專用測試收件地址驗證品牌驗證信／重設信、垃圾郵件分類與寄件網域 SPF／DKIM／DMARC
3. 另行規劃 Supabase migration history 對齊，不修改已正確執行的正式 schema
3. 確認 Resend 寄件子網域的 SPF、DKIM、DMARC 與寄件設定後，以非英文班沙盒 Email 驗證收件匣／垃圾郵件結果
4. 盤點既有英文班假 Email 帳號並產生只讀轉換預覽；未經逐批確認不得改正式帳號
5. MusicPlayer 80% 聆聽與防作弊測試（2026-09-01 由專案擁有者確認已完成）
6. 未來規劃：2D 虛擬角色與外觀寶物商店，使用 AE Points 購買純外觀道具；目前僅記錄構想，尚未建立資料表、扣點流程或前端介面。
7. 未來規劃：Workbook 1 口說 Boss 合作關卡。初步方向為依教材前／後半本拆分 Boss，Boss 顯示已人工核對的教材單字，學生須在 5 秒內朗讀；優先評估 2～4 人非即時好友組隊、共同削減高血量 Boss，避免先引入即時連線與聊天室。
8. 上述遊戲功能開始前，需先確認教材頁碼與單字題庫、AE Points 原子扣點與庫存帳本、隊伍／戰鬥資料模型、未成年安全規則、語音 API 額度與成本，再另立功能分支及 additive migration；未授權前不部署或修改正式資料。

## 2. 目前正式版本

最近完成並合併：

- PR #9：固定 Navbar 與 iPhone 捲動修正
- PR #10：英文班學生帳號建立
- PR #11：公開產品首頁、方案版面、固定播放器與手機 Sidebar
- PR #15：Stripe AI 加購、學生邀請、密碼復原、客服與 AI 額度倒數
- PR #18：修正首次登入 Session 競態並公開 Stripe 沙盒 AI 加購方案

目前已知的正式基準 commit：

```text
87cf36a4
```

接手前仍應執行以下指令確認最新狀態，不可假設上述 commit 永遠不變：

```bash
git switch main
git pull --ff-only origin main
git log -1 --oneline
git status --short
```

Netlify 已確認該版本正式部署為 `ready`。

## 3. 目前架構

### 前端

- React
- Redux
- React Router
- SCSS
- react-h5-audio-player
- Firebase Authentication

### 後端

- Supabase PostgreSQL
- Supabase Edge Functions
- Firebase ID Token 驗證
- Cloudflare R2 私有音檔
- R2 預簽播放網址

### 部署

- GitHub 儲存程式碼
- Netlify 部署 React 網站
- `main` 為正式環境
- Feature branch／Pull Request 用於測試與驗收

## 4. 帳號與權限現況

系統角色：

- `student`
- `teacher`
- `admin`

學生類型：

- `academy_student`
- `textbook_customer`
- `trial_user`

英文班班級：

- E1
- E3
- E5
- E7

在學狀態設計：

- 在學
- 暫停
- 退班
- 畢業

會員權限已改為疊加模式，英文班、教材購買、試用、訂閱及管理員贈送可以同時存在，不應互相覆蓋。

## 5. 目前商業方案

### 七天試用

- 免費七天
- 目前不需要信用卡
- AI 教材共 7 次、每日最多 2 次
- 不提供英文班作業
- 尚需建立不依賴實體教材的七天引導內容

### 教材購買

- 購買教材後提供 90 天非自動續費網站權限
- 權限從兌換日開始
- 到期後可選擇每月 NT$299 的基本自主學習會員
- AI 教材與發音練習不因購書或基本會員自動取得；一般會員可另加購 NT$499／月
- 三本組合教材包一般售價已決定為 NT$1,380；有效會員教材價仍待確認

### 英文班在校學生

- 在校期間免費使用網站
- 英文班月費（金額已於 2026-10-13 依擁有者要求自文件移除）
- 可以收到班級作業
- 不包含 AI 教材生成與發音練習；可加購「AI 教材與發音練習」（NT$499／月、AI 教材每日 5 次、每月最多 150 次且不累積）

### 英文班離校學生

- 保留歷史學習紀錄
- 不再收到新作業
- 可用每月 NT$299 的基本會員繼續使用
- 可另加購「AI 教材與發音練習」NT$499／月；基本會員加 AI／發音合計 NT$798／月

## 6. 已完成的資料庫 Migration

### 第一階段：學生類型及英文班資料

```text
supabase/migrations/20260821161801_phase_01_student_types_and_academy_enrollments.sql
```

內容包括：

- learner type
- 英文班班級
- 中文／英文姓名
- 登入及家長 Email
- 英文班在學紀錄
- 在學狀態
- 舊資料相容

### 第二階段：疊加式會員權限

```text
supabase/migrations/20260821161809_phase_02_additive_membership_access.sql
```

相關共用程式：

```text
supabase/functions/_shared/effective-access.ts
```

### AI 教材加購與試用額度

```text
supabase/migrations/20260823090000_ai_material_addon_access.sql
```

已於正式 Supabase 套用：

- 英文班在學方案不包含 AI 教材生成。
- 新增 `ai_materials_addon_monthly`（NT$99／月、每日 5 次）。
- 七天試用可使用 AI 教材每日 2 次；7 天共 7 次總額度已由 `generate-ai-material` v19 實施。
- 會員後台已拆分核心方案資料與家長週報狀態載入；週報請求失敗不再清空方案及會員資料，且會常駐顯示實際錯誤訊息。已部署正式 Netlify。
- 會員後台方案卡片已調整為桌面 3 欄、平板 2 欄、手機 1 欄，長方案代碼及表單欄位不再溢出卡片；已部署正式 Netlify。
- Stripe 測試環境的 NT$99 recurring Price 已填入 AI 加購方案；經專案擁有者同意，方案已開放給有效在校英文班學生進行沙盒付款測試。
- Additive migration `20260824033104_publish_ai_materials_sandbox_plan.sql` 已套用；方案維持 Stripe 沙盒模式，不會真實扣款。
- `billing-manager` 已修正 TWD 方案金額驗證：網站 NT$99 會以 Stripe 最小金額單位 `9900` 比對，避免誤判價格不一致。
- Checkout、Customer Portal、Webhook 與獨立 `student_access_grants` 授權流程已完成；付款不會覆蓋英文班、教材或其他既有權限。Migration `20260823230023_stripe_additive_subscription_grants.sql` 已套用正式 Supabase。
- AI 加購額度為每日 5 次、台灣時間每月 150 次；每月 150 次只套用 AI 加購，不影響其他完整付費方案。
- 新註冊及既有未轉付費的公開試用會員會使用 `trial_7_day` 方案，讓 7 天內總共 7 次、每日 2 次的限制可以正確辨識；正式資料已校正 3 筆，剩餘不一致為 0。
- 2026-08-24 已部署：`membership-manager` v18、`billing-manager` v14、`stripe-webhook` v14、`generate-ai-material` v21，狀態均為 ACTIVE。
- Supabase 的 Stripe Secrets 已由專案擁有者在 Dashboard 儲存；不得從終端機讀取或顯示其內容。
- Stripe 沙盒 NT$99 訂閱付款、Webhook、AI 權限啟用、教材生成與撤銷後剩餘 0 次已完成端到端驗收；未使用真實付款。
- PR #15 已合併至 `main`，正式合併 commit 為 `38a421f`，Netlify Production 狀態為 `ready`。

### 帳號邀請、Email 與客服（已部署）

- 管理員／老師改為建立 72 小時單次邀請連結，不再產生、顯示或保管學生臨時密碼。
- 學生或家長使用邀請指定的可收信 Email，自行設定密碼；完成 Firebase Email 驗證後才啟用英文班權限。
- 公開註冊頁明確要求可收信 Email，並拒絕 `example.*`、`.invalid` 與 `localhost` 等測試地址。
- 網路購買教材者可自行註冊，登入會員中心後輸入教材兌換碼；英文班在校生仍由工作人員建立邀請，以避免自行選班取得英文班權限。
- 新增 Firebase 密碼重設、登入後修改密碼、公開客服表單與管理員客服案件頁。
- Additive migration `20260824031102_academy_account_invitations_and_support.sql` 已套用；`academy-student-manager` v5、`membership-manager` v18、`support-manager` v1 已部署並為 ACTIVE。
- AI 教材額度卡新增「今日總次數／剩餘」、「本月總次數／剩餘」及台灣時間重新計算倒數。

### 第三階段：分班週期

```text
supabase/migrations/20260822013851_phase_03_academy_placement_cycles.sql
supabase/migrations/20260822015404_phase_03_placement_foreign_key_indexes.sql
```

內容包括：

- 分班週期
- 升級、原班、降級決定
- 班級異動歷史
- 外鍵索引

### 第三階段：英文班學生帳號

```text
supabase/migrations/20260822030358_phase_03_academy_student_accounts.sql
```

相關檔案：

```text
supabase/functions/academy-student-manager/index.ts
src/services/academyStudentService.js
```

已驗證管理員可以建立學生帳號。

## 7. 已更新的 Edge Functions

疊加式權限目前涉及：

```text
membership-manager
content-access
record-play
review-center
learning-activity
learning-progress
assignment-manager
generate-ai-material
academy-student-manager
```

這些 Function 已在先前階段部署；修改前必須先比較本機檔案與目前遠端版本。

不要因為本機有檔案就直接假設遠端版本完全相同。

## 8. 音檔儲存現況

- 音檔已搬移至 Cloudflare R2。
- R2 音檔維持私有。
- 使用預簽網址播放。
- 已確認複製後音檔可播放。
- R2 CORS 已設定正式網域。
- 播放器需要保留 Range Request。
- 原始備份在完整驗收前不得任意刪除。

## 9. 公開首頁現況

首頁 `/` 已改為公開產品 Landing Page，不再直接作為登入頁。

登入頁：

```text
/login
```

公開首頁目前包含：

- 產品主標語
- 功能特色
- 學習方式
- 會員方案
- 方案比較
- 常見問題
- 登入入口
- 七天試用入口

桌面 Navbar 固定於頂部。

登入後 Navbar 在視窗寬度 `1500px` 以下會切換為側邊欄漢堡選單。

側邊欄已移除舊的 `xl` 隱藏類別，確保 `1200px` 至 `1500px` 之間亦可正常開啟。

手機版已有漢堡選單，但仍需要與登入後頁面的 Sidebar 進一步統一視覺及互動。

## 10. MusicPlayer 現況

目前播放器：

- 一般頁面固定在底部
- 部分作業頁使用固定迷你播放器
- 已移除容易拖出畫面外的自由拖曳位置記憶
- 作業捷徑會避開播放器
- 進入作業頁後會隱藏重複的浮動作業捷徑

已完成：

- 桌面與手機播放器第一版
- 真正聆聽不重複區段覆蓋率
- 聽滿 80% 才送出有效完成
- 拖曳與重複小段不列入完整聆聽
- 伺服器 listening session 驗證
- `record-play` Edge Function v16 已部署並為 ACTIVE
- `listening_coverage_sessions` migration 已部署

仍需處理：

- 播放器實機手機視覺驗收
- 字幕與逐字稿
- 播放進度更直覺的提示

## 11. 已完成：MusicPlayer 與 80% 聆聽

### 目標

重新設計播放器，並將播放次數改成學生真正聆聽至少 80% 才算一次。

### 已部署內容

- Migration：`20260822174726_listening_coverage_sessions`
- `music_tracks.duration_seconds`
- `listening_coverage_sessions`
- RLS 已啟用
- `anon`、`authenticated` 無直接讀取權限
- `service_role` 具必要 DML 權限
- `record-play` Edge Function v16
- 無登入請求已驗證回傳 401

### GitHub migration 注意事項

正式 Supabase 部署時追加了明確的：

```sql
revoke all on table public.listening_coverage_sessions from anon, authenticated;
grant select, insert, update, delete on table public.listening_coverage_sessions to service_role;
```

分支中的 migration 原始檔仍需確認是否已同步上述權限。不得直接修改已在正式環境執行的 migration；如需補正，建立新的 additive migration。

### 預期規則

- 真正播放經過的不重複區段才列入覆蓋率。
- 直接拖曳到結尾不能算完成。
- 重複播放同一小段不能冒充完整聆聽。
- 暫停時停止累計。
- 覆蓋率達 80% 才送出有效完成。
- 同一工作階段只增加一次。
- 後端必須驗證資料合理性。
- 管理員與老師播放不計入學生次數。
- noInteraction 防掛機功能必須保留。

### 驗收狀態

- 2026-09-01 由專案擁有者確認已完成：真實學生 Token 的 start／complete、80% 前不增加、80% 後單一 session 只增加一次、Seek／重播小段／加速播放不可作弊，以及 teacher／admin 播放不累計。
- 尚待另行確認：進度 event 是否能即時更新 Playlist 與作業。

## 12. P0 Unit Test 狀態

2026-09-01 由專案擁有者確認以下測試已完成，不再列為下一個待辦：

- `authService`、`AuthContext`、Login 與登入 Session。
- `ProtectedRoute`、`RoleHomeRedirect` 與角色隔離。
- 一般會員、在校生、離校生的教材與作業權限回歸。
- MusicPlayer session、80%、Seek、重播小段、加速、冪等、noInteraction 與 teacher／admin 不累計。

其餘 P0 項目仍依實際程式與測試紀錄個別確認，不因本次註記自動視為完成。

### 現有測試基準

- 分支：`feature/listening-coverage`
- 目前只有 2 份測試檔、共 5 個案例。
- `FreeTrialSignup.test.jsx` 有一個 `/` 與實際 `/login` 不一致的舊預期，先確認後修正。
- `musicAdminService` 已呼叫 `book_status`、`delete_book_tracks`、`archive_book`、`restore_book`、`delete_book`，但目前 `music-admin` Function 沒有對應 action；先建立 contract test，測試應先失敗以證明問題存在。

### P0 實作順序

1. `authService`、`AuthContext`、Login（已完成）
2. `ProtectedRoute`、`RoleHomeRedirect`（已完成）
3. `edgeFunctionClient` 與所有 service action/body contract
4. Redux actions 與 `musicReducer`
5. MusicPlayer 純函式：coverage merge、covered seconds、time、clamp
6. MusicPlayer component：session、80%、Seek、加速、冪等、noInteraction（已完成）
7. membership／trial／activation code／effective access（一般會員／在校生／離校生教材與作業權限回歸已完成；其餘項目另行確認）
8. assignment mission pack 完成規則
9. AI 額度、選擇題、90 分通過、教材庫
10. Supabase RLS／GRANT／RPC／migration integration tests

### 第一批完成標準

- 不改功能，只建立可重複執行的測試基礎。
- `npm test -- --watchAll=false` 成功。
- `npm run build` 成功。
- 2026-08-23：新增會員加購顯示／防重複付款與 Checkout Session 欄位 contract 測試；2 個測試檔、2 個案例皆通過，Production build 成功。
- P0 核心規則有正常、邊界、未授權與失敗路徑。
- 不為了讓測試通過而降低 Firebase、Supabase 或角色權限。

### P1 後續順序

1. Conversation 9 關、語音 timeout 與 Demo 不寫入
2. 智慧複習、連續答對 3 次與排程
3. 等級、升級考試與排行榜
4. Dashboard、週報與家長 Email
5. 英文班帳號與 E1／E3／E5／E7 規則
6. 音檔上傳、R2 搬移與 rollback
7. Navbar、Guided Tour、TTS component tests
8. Playwright responsive、Stripe、Storage 與完整 Production E2E

### P2 好友、戰績與社交競賽（第一階段本機完成，尚未部署）

2026-09-08 已在分支 `codex/p2-friends-profile`（基準 commit `401a78b`）完成第一階段本機實作：新增 additive migration、`student-social` Edge Function、好友與戰績頁、前端服務、路由及 Navbar 入口。尚未建立 checkpoint、Push、套用遠端 migration、部署 Edge Function 或部署 Netlify。

第一階段採用的安全規則：

1. 只允許有效方案的學生使用；Edge Function 驗證 Firebase ID Token，並重新查詢學生角色、帳號狀態及有效方案。
2. 學生先建立 2～20 字暱稱，系統另產生不可推測的 `AE-XXXXXXXX` 好友碼；搜尋只接受完整暱稱或完整好友碼，不提供模糊列舉。
3. 好友邀請需由對方接受；支援拒絕、刪除好友、封鎖、解除封鎖及檢舉。封鎖會立即移除既有好友關係。
4. 對好友只顯示暱稱、粗略在線狀態、等級與總 XP；不顯示 Email、班級、生日、家長資料或精確登入時間。戰績與在線狀態皆可改為不公開。
5. 在線狀態由登入後全站 Navbar 每 60 秒更新，對外只顯示「在線／最近在線／離線／未公開」。
6. 搜尋每 15 分鐘最多 30 次、好友邀請每小時最多 5 次、檢舉每日最多 3 次；敏感操作寫入後端稽核表。

本機驗證：好友服務與頁面測試、Navbar 測試、社交安全契約 4/4、Edge Function 語法檢查及 Production build 均通過；完整前端為 53 suites／178 tests 通過。尚未以兩個真實學生帳號驗證邀請、在線狀態、封鎖與跨帳號隱私。

最新本機修正：搜尋結果新增直接「封鎖」入口，避免學生必須先成為好友才可保護自己；已補上 UI 測試，尚未推送或部署。

下一步：驗證搜尋結果封鎖後，再由使用者決定是否 Push、部署測試站，最後才評估建立 PR、合併 `main` 與部署正式網站。檢舉與隱私切換可在取得獨立雲端資料異動授權後補做。PK 賽與合作型比賽仍留在第二、三階段，不在本次範圍。

第一階段「好友與戰績」已包含：

1. 使用不暴露 Email、生日、家長資料或真實班級的方式搜尋／邀請好友；採好友邀請、接受或拒絕的雙向確認流程，不允許單方面直接追蹤。
2. 提供好友名單、待處理邀請、解除好友、封鎖與檢舉；封鎖後雙方不得查看戰績、傳送邀請或發起比賽。
3. 好友戰績預設只顯示安全的學習摘要，例如頭像、顯示名稱、等級、XP、學習連續天數、已完成任務及未來比賽紀錄；不得顯示 Email、生日、家長聯絡方式、登入時間或其他敏感個資。
4. 戰績只能使用後端已驗證的學習、作業與遊戲結果統計，前端不得自行提交或竄改勝敗、XP、AE Points 或完成數。
5. 提供「誰可以看我的戰績」隱私設定，至少區分只有自己與好友可見；管理員依安全及客服需要保留稽核能力。
6. 好友邀請、搜尋與檢舉需有頻率限制、重複邀請防護、通知去重及管理稽核，並考慮國小學生使用情境與騷擾防護。

第二階段「PK 賽」候選方向：

- 可先評估非同步答題 PK，再決定是否需要即時對戰；題目難度、題數、時間與計分必須公平，斷線、逾時、重複送出與作弊情境需由後端裁定。
- 邀戰只能在好友或明確允許的配對範圍內進行，對方必須接受；必須可以拒絕、封鎖及關閉邀戰通知。
- 勝敗、連勝、對戰次數與排行榜展示方式仍待確認；不得先承諾扣除或押注 AE Points，也不得讓獎勵機制鼓勵付費優勢。

第三階段「合作型比賽」候選方向：

- 好友可組隊完成共同答題、聽力或班級任務，評分以共同目標、每位成員的有效貢獻及完成品質為主。
- 需防止單一成員代打或掛機，並清楚顯示個人貢獻、團隊進度、任務期限與獎勵規則。
- 是否支援跨班、公開隊伍、老師建立活動及家長可見報告仍待產品確認。

第一階段已固定完整暱稱／好友碼搜尋、安全戰績欄位、雙向邀請、封鎖、檢舉、頻率限制、additive migration、RLS 與 Firebase Token 驗證 Edge Function；前端不能直接讀取所有學生資料。PK 採非同步或即時、計分與獎勵、合作賽組隊限制，以及老師／家長介入方式，留待第二階段開始前確認。

## 13. 已知注意事項

- Netlify 正式部署只追蹤 `main`。
- Pull Request 若不是以 `main` 為 base，可能不會產生預期的 Deploy Preview。
- Firebase API Key 有 HTTP referrer 限制。
- Netlify Preview 網域可能因未加入 Firebase 允許清單而無法登入。
- 不要為測試方便將 Firebase API Key 改為完全不限制。
- Windows 顯示 LF 將改成 CRLF 通常不是程式錯誤。
- Browserslist 過期提示目前不是 build 失敗。
- Node deprecation warning 目前不是 build 失敗。
- 不得直接修改已執行的 migration。
- 不得覆蓋使用者未提交的本機修改。
- AI 教材加購方案已填入 Stripe 測試 Price，沙盒付款與 Webhook 已驗收；目前已公開給有效在校英文班學生測試。
- AI 教材學生額度以台灣時間每月 1 日重新計算；老師與管理員維持獨立額度。
- 帳號邀請／客服 migration 與 `academy-student-manager`、`membership-manager`、`support-manager` 已部署；兩張新表均啟用 RLS，且 `anon`／`authenticated` 無直接讀取權限。
- 本輪環境沒有安裝 `react-scripts`，因此登入競態的 2 個新增測試尚未在本機執行；PR #18 Deploy Preview 與 Netlify Production build 均已成功。
- AI Premium UI 的 3 個會員中心測試已加入；本機環境缺少 `react-scripts`，未直接執行測試。PR #21 Deploy Preview 與 Netlify Production build 均成功，正式部署 commit 為 `43e5982`。
- 2026-08-25 PR #29：帳號管理改採停用後預設隱藏與篩選恢復，新增 Role／Class／Plan／開通狀態／帳號狀態／是否啟用篩選；已建立帳號不再顯示永久刪除。Sandbox Test 刪除嘗試安全失敗且資料未變更，遠端嚴格刪除政策已恢復。13 份測試檔共 34 個案例與 Production build 均成功；PR 尚未合併 `main` 或部署正式 Netlify。

## 14. 下一個 Codex 對話建議提示詞

```text
請先閱讀根目錄 AGENTS.md 與 docs/PROJECT_STATUS.md。

使用「極度節省流量模式」接手 Alan English：

1. 不得重新掃描或閱讀整個專案。
2. PROJECT_STATUS.md 已提供的內容視為可信基準，不要為確認而重讀相同檔案。
3. 每次只處理一個 P0 測試群組。
4. 先用 rg 定位符號，再只讀命中的直接相關區段；禁止無目的讀完整大檔。
5. 已讀過的檔案在同一任務內不得重複讀取，除非修改後驗證差異。
6. 優先使用 git diff、git status、rg 與精準行段，不輸出大量 build log。
7. 不要讀取 mp3、圖片、SCSS、map、zip 或 node_modules，除非測試明確需要。
8. 不要同時重構功能與建立測試；測試先忠實記錄現有規則。
9. 發現現有 bug 時先建立可重現的 failing test，回報後再修正。
10. 每完成一批，只回報修改檔案、測試數、通過結果、發現問題與下一批。

本次從 P0 第一批開始：
- authService
- AuthContext
- ProtectedRoute
- RoleHomeRedirect
- edgeFunctionClient
- Redux actions／musicReducer

最低必要讀取範圍：
- docs/PROJECT_STATUS.md
- AGENTS.md
- package.json 的 scripts/dependencies 區段
- 本批測試直接對應的原始檔
- 現有 2 份測試檔只各讀一次

在修改 GitHub、部署 Function、執行 migration、Push 或合併前仍須取得使用者明確同意。
```

## 15. 極度節省流量工作協定

桌面版 Codex 必須長期遵守：

- 一個任務只讀一組相關檔案，不做全專案 review。
- 若 `PROJECT_STATUS.md` 已寫出狀態，不再重新查證歷史完成項目。
- 建立簡短的已讀檔案清單，避免同一輪重複讀取。
- 大檔先 `rg -n` 找函式，再用 `sed` 讀必要行段。
- 測試失敗只讀第一個相關錯誤，不重跑多次相同指令。
- Build 成功只記錄成功，不貼完整輸出。
- 不自動更新依賴、Browserslist 或 lockfile。
- 不讀未使用的 legacy 頁面，除非目前 Router 或 import chain 真的引用。
- 工作完成後只更新本文件發生變化的段落，不重寫整份文件。

## 16. 每次任務完成後如何更新本文件

只更新以下內容：

- 最後更新日期
- 正式基準 commit
- 本次完成功能
- 測試結果
- 已知問題
- 下一個優先任務
- 尚未部署內容

不要把完整對話、完整程式碼或大量終端機輸出貼進本文件。

## 本次完成（2026-09-16，手機側欄退場方向修正，已部署）

- 修正手機右側功能選單在按關閉或選擇頁面後，退場途中短暫切換為底部抽屜、造成畫面向下縮的問題。側欄現在會維持原本的右側定位直到退場動畫完成，再清除目前選單內容；教材與開口說的底部選擇面板仍維持原有方向。新增 Navbar 回歸測試，確認右側選單關閉期間的 `placement` 不會改變。相關 React 16/16、Production build、release deploy preflight 與 `git diff --check` 已通過；Netlify 正式 deploy `6aaa88486aa71b776fd8408b` 已就緒，正式網域與唯一部署網址皆回傳 `main.c14ed986.js`。本批沒有 migration 或 Edge Function 變更。

## 本次完成（2026-09-16，手機導覽與智慧複習暖載入，已部署）

- 依手機實機錄影確認，Navbar 收合與路由切換約在 0.1～0.2 秒內完成；主要等待來自智慧複習頁的個人化資料請求。手機抽屜現在會先開始收合再切換頁面，開啟「更多」時會預先下載智慧複習頁面程式碼並暖載入學生複習摘要；45 秒記憶體快取會共用同一請求，答題後立即失效，未把個人資料寫死到前端。React 15/15、Production build、release preflight 與 `git diff --check` 通過；功能 commit `2ea23b7` 已推送 `feature/mobile-navigation-performance`。Netlify 正式 deploy `6aaa5a4672094a3fd0c664e2` 已就緒，正式網域與唯一部署網址皆回傳 `main.935090f4.js`。本批沒有 migration 或 Edge Function 變更。

## 本次完成（2026-09-16，學生手機導覽低延遲改版，已部署）

- 手機／平板頂欄改為 Logo、通知與右側功能選單，底欄改為排行榜、教材、開口說與學生頭像；頭像直達我的設定。電腦版保留排行榜、我的教材、開口說及學習功能，右側頭像直達設定並保留登出。修正觸控 click 未提供 `button` 時可能退回瀏覽器整頁載入、導致 AuthProvider 重建及「正在確認登入狀態」畫面的問題；新增站內路由回歸測試。相關 React 16/16、Production build 與 `git diff --check` 通過；正式站 deploy `6aaa625d783a0e66d4618c27` 與固定測試站 deploy `6aaa618b466ab155d35b20d4` 已就緒，兩站皆提供 `main.aad38ac0.js`／`main.aa3bd326.css`。沒有 migration 或 Edge Function 變更；登入後手機實機手感仍待使用者驗收。
## 本次完成（2026-09-14，學生口說固定順序闖關，已部署）

- 學生口說大挑戰固定順序與角色預覽：學生列表改依教材關卡編號排序，完成前一關才會開啟下一關；前端鎖定卡與 `speaking-challenge` 後端網址保護一致，不能透過直接網址跳關。老師／管理員可從 Navbar 的「口說大挑戰預覽」唯讀開啟全部已發布關卡，不會寫入進度或獎勵。手機版口說列表與詳細頁收起 Logo Header，縮小頂部留白；A–Z 介紹頁在超過手機寬度時也採 5 欄大卡片，字級提高至 34–48px，手機版既有 5 欄與尺寸不變。學生專用 Navbar 在 `1100px`（包含 iPad Pro 13 的 `1032px` CSS viewport）以下改用精簡頂欄與底部四入口，避免完整桌面選單截斷帳號控制項；寬螢幕仍維持完整桌面導覽。功能 commit `62ec3c8` 已推送 `feature/speaking-challenge-progression`，stacked PR #127 已更新；Production build 與 `git diff --check` 均成功。共用 Supabase `speaking-challenge` 已部署；正式站 deploy `6aa81e7089018100ccffaa7f` 已就緒，正式 CSS 確認含新版 `max-width:1100px` 規則。本批沒有 migration，固定測試站沒有再次部署。

## 本次完成（2026-09-15，Workbook 1 口說列表分區，已部署）

- 學生口說列表改在每本教材內分為「入門準備」、「課本練習」及「主題練習」；隱藏 `P14`、`02` 等內部題庫前綴，名稱旁以精確 `source_pages` 顯示「配合第幾頁」。A–Z 保持第一關；課本練習按實際頁碼排序並逐關解鎖；三個跨頁主題在完成入門後可自由開啟，不會阻擋課本頁序。管理員題庫原始名稱與來源資料不變，沒有 migration 或資料更新。React 17/17、progression contract 5/5、Edge Function syntax／Speaking contracts、Production build 與 `git diff --check` 已通過；共用 Supabase `speaking-challenge` v24 為 ACTIVE，Netlify 正式 deploy `6aa826c655d8dd39a2b60728` 已發布，正式站 JS／CSS hash 與本次 build 一致。固定測試站未重新部署，P21／P22 仍未發布。

## 本次完成（2026-09-15，口說大挑戰遊戲規則，已部署）

- 學生口說大挑戰列表上方新增兒童易讀的三步驟遊戲規則：「選一關、看題目、開口說」，並說明通關打勾、下一關解鎖與主題練習自由選擇。規則只顯示於學生列表，老師／管理員唯讀預覽不重複顯示；沒有修改判分、麥克風、Firebase、membership、entitlement、migration 或 Edge Function。相關 React 18/18、Production build 與 `git diff --check` 已通過；Netlify 正式 deploy `6aa892f3697a3b5b9ae0521e` 已發布，正式站 JS／CSS hash 與本次 build 一致，線上 JS 已確認包含遊戲規則標記。

## 進行中（2026-09-15，口說大挑戰互動與教材層級）

- 將口說大挑戰改為教材第一層、關卡第二層，並以獨立教材網址支援返回操作；學生所有口說頁隱藏浮動「今日作業」，Navbar 的作業入口維持。非 A–Z 題目改為明確啟用麥克風後立即收音、聲音偵測光暈及送出評分；A–Z 自動收音流程不變。關卡資訊列和通關畫面會只使用伺服器回傳的實際獎勵資料，不在前端自行發放 XP。尚未完成測試、build、push 或部署。

## 歷史進行中（2026-09-14，Navbar 角色入口稽核完成，尚未部署）

- 學生／老師／管理員 Navbar 角色稽核：學生桌面版補上右上角明確「登出」按鈕，保留頭像直達「我的設定」；學生手機版仍在「更多」抽屜提供登出。老師與管理員的桌面帳號選單及手機選單原本都已有登出，本次不改其權限或入口。待相關 React 測試、production build 與 diff check 通過後再推送分支。

## 歷史進行中（2026-09-09，測試站已部署，正式尚未部署）

- 公開教材停售與方案文案統一：公開教材包、平台月費與 AI 加購都已在前端關閉新的購物車／結帳入口；首頁、教材頁與商城改為明確說明「教材包暫未販售」、「公開付款暫停」。公開規劃改為平台 NT$299／月、AI 教材與發音練習加購 NT$299／月；英文班內部方案與費用不公開在網站。未來實體教材恢復販售時，預定以同一個已驗證 Email 領取 90 天網站使用權，但本批不啟用銷售或領取流程。測試 Supabase 已套用並登記 `20260909100000_pause_public_sales_and_update_membership_pricing.sql`，只更新四個方案設定、不變更既有教材包或訂單；`billing-manager` 與 `store-commerce` 已部署停售防護，三種新付款入口的無身分請求皆正確回傳 503。固定測試站公開路由驗收通過；尚待提交、推送、合併與正式部署。

## 本次完成（2026-09-17，手機 Offcanvas 順暢收合，已部署）

- 公開、學生、老師與管理員手機側欄的站內連結改為先關閉 Offcanvas，等 React Bootstrap `onExited` 確認退出動畫完成後才執行 SPA 導覽；避免路由先切換、側欄卡住或直接消失。全站 BrowserRouter 啟用 `v7_startTransition`，lazy 頁面載入期間保留目前 Navbar 與已顯示內容，不再以全頁「頁面載入中」取代整個 App Shell。新增學生 lazy route、學生側欄與管理端側欄的導覽時序測試；相關 React 17/17、Production build 與 `git diff --check` 通過。412×915 本機登入學生流程已確認點擊後先留在原網址、退出完成才進入新網址，且沒有顯示全頁載入 fallback；瀏覽器驗收環境啟用 reduced motion，因此實際 300ms 動畫視覺仍須在一般手機設定下複驗。PR #159 已合併至正式 `main` commit `2ad1caf`；Netlify production deploy `6aab6eb1ea89a7cb2b8be06d` 已 live，正式網域回應 200 並載入 `main.63e4809e.js`。正式站 412×915 管理員流程確認側欄退出前網址維持原頁、退出後進入報告頁、Navbar 全程存在且沒有全頁 fallback；Console 沒有本次正式站錯誤。本批沒有 migration、Edge Function、權限或資料異動。
