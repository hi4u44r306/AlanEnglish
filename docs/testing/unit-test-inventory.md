# 全站單元測試盤點清單

- 建立日期：2026-12-11
- 分支：第一輪 `test/full-unit-coverage`（PR 690，2026-12-11 已上線）；第二輪 `test/full-unit-coverage-round2`
- 目的：使用者回報「按鈕按了沒反應」、「播放器按暫停卻還在響」。本文件列出全站需要測試的單元、每個單元的互動、要測的情境，以及目前是否有測試。
- 測試工具：Jest ＋ React Testing Library（`CI=true npx react-scripts test --watchAll=false <路徑>`）。

## 一、共通情境清單（每個有互動的單元都要套用）

| 類別 | 要測的情境 |
| --- | --- |
| 基本 | 每個按鈕按了都有看得到的結果（換頁、開關選單、送出、播放） |
| 快速連按 | 連按 2～3 次：不重複送出、不同時出兩個聲音、最後狀態與最後一次操作一致 |
| 載入中被點擊 | 載入中按鈕停用或忽略；載入完成／失敗後按鈕恢復 |
| 網路錯誤 | 服務回傳錯誤或斷線：顯示錯誤訊息、按鈕恢復、可重試 |
| 切換頁面／卸載 | 離開頁面時聲音停止、麥克風關閉、計時器清除、不再更新已卸載的畫面 |
| 切換曲目／題目 | 前一個聲音先停，不會兩個同時出聲；舊的非同步結果不能蓋掉新的 |
| 背景分頁 | `visibilitychange` 為 hidden 時暫停；回來不自動亂播 |
| 手機觸控 | 觸控與點擊都有效；Sidebar／全螢幕播放器鎖定背景捲動並在關閉時還原 |
| 鍵盤 | Enter／Space／Escape 可操作與關閉 |
| 權限 | 學生／老師／管理員、英文班／網購／試用者看到的入口正確（試用與網購看不到作業） |
| 空資料與邊界 | 沒資料、欄位缺少（例如曲目沒有 id）、0、負數、NaN 都不當掉 |

## 二、第一優先：播放器與聲音

| 單元 | 互動 | 要測的情境 | 測試檔 | 狀態 |
| --- | --- | --- | --- | --- |
| `fragment/MusicPlayer.jsx` | 播放、暫停、上一首、下一首、拖曳進度、速度、重複播放、字幕、全螢幕、注意力確認、背景分頁暫停 | 教材卡片暫停→真的停；卡片播放→真的播；快速連按；掛載不重複播放；換曲途中不先播舊曲；口說挑戰中不出聲；背景分頁不出聲；iPhone 擋下播放時按鈕改回「播放」；離開頁面停止聲音；播完存紀錄期間離開／換曲／進口說不再自動播；存紀錄失敗仍可接下一首；手機全螢幕播放／暫停／上下首繞圈／Escape／捲動還原；曲目缺 id 不當掉；80% 有效聆聽、noInteraction、session 建立 | `MusicPlayer.controls.test.jsx`（新）、`MusicPlayer.noInteraction.test.jsx`、`MusicPlayer.sessionStart.test.jsx`、`MusicPlayer.visibility.test.jsx` | 有，全部通過 |
| `fragment/Containerfull.jsx` | 把 Redux 播放狀態傳給播放器、口說頁暫停播放器 | 口說／單字島頁 `pausePlayback`；播放狀態傳入 | `Containerfull.speaking-player.test.jsx` | 有 |
| `fragment/MusicCard.jsx` | 卡片播放／暫停 | 新曲目→設定曲目＋播放；目前曲目→切換暫停／播放；沒有音檔不能按；快速連按 | 新增測試檔 | 有，全部通過 |
| `fragment/Playlist.jsx` | 曲目清單、口說情境 | 載入／空／錯誤；口說情境與離開時送出暫停 | 新增測試檔 | 有，全部通過 |
| `Pages/ListeningTTSPlayer.jsx` | AI 教材語音播放、暫停、重播、速度、原文 | 暫停後重播；離開頁面不再出聲；舊語音事件不能改掉新狀態 | 新增測試檔 | 有，全部通過 |
| `fragment/LessonVideoDialog.jsx` | 影片對話框 | X／Escape／背景關閉時影片暫停、捲動還原；卸載時停止 | 新增測試檔 | 有，全部通過 |
| 口說錄音與播放元件（`SpeakingQuestionClip`、`SpeakingPronunciationRecorder`、`SpeakingReviewPractice`、`PronunciationCoach`、`AlphabetAutomaticRecorder`、`BasicReading`、`TrialLesson`） | 播放題目、錄音、停止、送出 | 停止真的停；連按不重疊；卸載時停止聲音與麥克風；換題先停；播放被擋；麥克風被拒；服務錯誤 | 子代理 B | 有，全部通過 |
| `ConversationPractice`、`TextbookSpeakingChallenge`、`WorkbookOne*Challenge` | 會話與口說挑戰的播放、錄音 | 同上 | 子代理 C | 有，全部通過 |

## 三、導覽與外框（「按鈕沒反應」）

| 單元 | 要測的情境 | 負責 |
| --- | --- | --- |
| `StudentNavbar`、`MainNavbar`、`ShowcaseNavbar`、`AssignmentShortcut`、`MaterialsNavigator` | 每個選項都會換頁；各角色與學生類型看到的入口正確 | 子代理 D |
| `MobileOffcanvasScrollGuard`、手機 Sidebar | X、遮罩、Escape、返回、換頁自動關閉；背景捲動鎖定與還原（含開著時卸載） | 子代理 D |
| `GuidedTour`、`StudentMakeup`、`RouteScrollToTop`、`GuardedBrowserRouter` | 下一步／略過／完成；換頁捲到頂端 | 子代理 D |

## 四、表單與管理頁（尚無測試的部分）

| 單元 | 要測的情境 | 負責 |
| --- | --- | --- |
| `ForgotPassword`、`Signup`、`Support`、`AccountSecurity`、`StorePasswordPage` | 空白／格式錯誤提示；連按只送一次；送出中停用；失敗後恢復並顯示錯誤；卸載時請求未完成不當掉 | 子代理 E |
| `ReviewCenter`、`AssignmentCopyEditor`、`AdminCreateStaff`、`RewardsAdmin`、`TeacherAttendance` | 載入／空／錯誤／重試；角色限制；同上表單情境 | 子代理 E |

## 五、服務與工具函式

| 單元 | 要測的情境 | 負責 |
| --- | --- | --- |
| `listeningService`、`learningActivityService`、`edgeFunctionClient`、`contentAccessService`、`learningProgressService`、`membershipService` | 請求內容與 Firebase token；非 2xx 錯誤訊息；斷線；空或壞掉的 JSON；連續重複呼叫 | 子代理 F |
| `musicTrackSort`、`linkSort`、`quotaResetCountdown`、`listeningRewardText`、`microphoneIssue`、`learningStreakBadges` | 0、負數、NaN、null、空陣列、相同排序值、中英數混合標題、跨日與時區 | 子代理 F |

## 六、單元測試無法涵蓋、需要真機或正式站確認的部分

- iPhone Safari 的自動播放限制、鎖定畫面／控制中心的播放鍵、耳機線控暫停。
- 真正的音檔下載、R2 預簽網址過期與 HTTP Range Request。
- 瀏覽器實際把 `<audio>` 從畫面移除時的行為（各瀏覽器略有不同；程式已改成主動暫停）。
- iPhone safe area、實際觸控手勢、Sidebar 與播放器是否互相遮住。
- 語音合成（speechSynthesis）在 Android Chrome 的暫停功能本身不穩定。
- 麥克風權限彈窗與實際錄音品質。

## 七、本次測試結果與找到的 bug

- 新增 48 個測試檔；全站測試 236 組、1,858 項：1,857 項通過、1 項原本就標示略過。沒有測試的原始碼檔從 213 個降到 185 個。
- `CI=true npm run build` 成功；`git diff --check` 乾淨；改過的檔案 ESLint 沒有錯誤也沒有警告。

找到並修好的 bug（每一個都有名稱以 `regression:` 開頭的回歸測試）：

| # | 使用者會遇到的情況 | 檔案 |
| --- | --- | --- |
| 1 | 教材卡片按「暫停」，畫面顯示已暫停，聲音卻繼續；按「播放」沒反應（播放器沒有聽卡片的指令） | `MusicPlayer.jsx`、`Containerfull.jsx` |
| 2 | iPhone 擋下自動播放時，卡片仍顯示「正在聆聽」 | `MusicPlayer.jsx` |
| 3 | 播完一首、正在存紀錄時離開頁面／換曲／進口說挑戰，之後背景自動重播或跳下一首 | `MusicPlayer.jsx` |
| 4 | 播放器卸載時不會主動暫停聲音 | `MusicPlayer.jsx` |
| 5 | 曲目缺少 id 時播放器當掉 | `MusicPlayer.jsx` |
| 6 | 手機全螢幕播放器按播放失敗時沒有提示，按鈕停在「暫停」 | `MusicPlayer.jsx` |
| 7 | AI 教材聽力：暫停後按「重播」沒反應；離開頁面後還會念；連按重播念好幾次；舊語音讓按鈕變回「播放」而無法暫停 | `ListeningTTSPlayer.jsx` |
| 8 | 「聽這題」載入中換題或離開，舊題聲音之後在背景播出，麥克風被鎖住；連按記成兩次 | `SpeakingQuestionClip.jsx` |
| 9 | 快速換題出現假的「請再按一次播放示範」錯誤，舊錯誤留到新題 | `SpeakingReviewPractice.jsx` |
| 10 | 發音教練：連按錄音開兩個麥克風、離開後麥克風仍開、示範語音被錄進去 | `PronunciationCoach.jsx` |
| 11 | 基礎閱讀：連點兩冊時播成前一冊；音檔壞掉時無限重新取網址、看不到錯誤 | `BasicReading.jsx` |
| 12 | 試上課：按下一題或麥克風時上一題示範句還在念 | `TrialLesson.jsx` |
| 13 | 會話練習：連點麥克風開出多個麥克風；離開後麥克風仍開；錄音檔記憶體沒釋放；換題時舊題還在念 | `ConversationPractice.jsx` |
| 14 | 口說挑戰換題後舊示範音檔繼續播，新題跳出錯誤 | `TextbookSpeakingChallenge.jsx`、`WorkbookOnePictureChallenge.jsx` |
| 15 | 連點「開始聽 A–Z」重複建立聆聽紀錄 | `WorkbookOneFoundationChallenge.jsx` |
| 16 | 從選單打開「使用教學」，結束後整頁不能捲動 | `GuidedTour.jsx` |
| 17 | 點名頁第一次讀取失敗時整頁空白，沒有重試 | `TeacherAttendance.jsx` |
| 18 | 老師每換一次班級，「建立學生帳號」按鈕就暫時按不動 | `Signup.jsx` |
| 19 | 倒數計時拿到不正常的數字時顯示 `NaN:NaN:NaN` | `utils/quotaResetCountdown.js` |

看到但這次沒有修（列為後續）：

- 學生設定抽屜沒有套用 iPhone 背景捲動防護（缺 `ae-mobile-offcanvas`）。
- `/student/makeup` 只檢查會員有效，沒有限定英文班學生，頁面上有作業連結（路由在 `App.jsx`）。
- GuidedTour、StudentMakeup 確認視窗不能用 Escape 關閉。
- 員工／訪客抽屜的 X 按鈕無障礙名稱是英文 "Close"。
- `RewardsAdmin` 刪除與上傳圖片沒有防連點（刪除前有確認，風險低）。
- 「好友與戰績」選單項目只在非學生的選單分支內，學生實際看不到，屬於可刪的死程式碼。

## 八、第二輪（2026-12-17，分支 `test/full-unit-coverage-round2`）

- 範圍：第一輪記下沒修的問題、第一輪沒涵蓋的頁面（單字島、團隊 Boss、管理後台上傳、商店、其餘服務與 hooks），以及第一輪修正周邊的整合測試（真的 Redux＋真的教材卡片＋真的播放器）。
- 新增 49 個測試檔；全站 285 組、2,341 項測試（1 項原本略過，其餘通過）。沒有測試的原始碼檔從 185 個降到 149 個（其中有些是確認沒人使用的舊檔，見下方）。
- `CI=true npm run build` 成功；`git diff --check` 乾淨；改過的檔案 ESLint 零警告。

| # | 使用者會遇到的情況 | 檔案 |
| --- | --- | --- |
| 20 | 離開登入後頁面（回首頁或登出）再回來，播放器自己從頭開始播；卡片還顯示「正在聆聽」 | `MusicPlayer.jsx` |
| 21 | 按「下一首」或自動下一首後，再按播放器暫停，卡片仍顯示「暫停」、注意力計時繼續跑 | `MusicPlayer.jsx` |
| 22 | iPhone 打開學生設定抽屜時，背景頁面還會跟著滑 | `MobileOffcanvasScrollGuard.jsx`、`StudentNavbar.jsx` |
| 23 | 網購者與試用者可以進入補課頁並看到作業連結（後端本來就會擋，資料不會外洩） | `StudentMakeup.jsx` |
| 24 | 使用教學、補課確認視窗不能用 Esc 關閉；補課確認視窗點背景不能關 | `GuidedTour.jsx`、`StudentMakeup.jsx` |
| 25 | 單字島答案送出中就能關掉視窗，剛答對的格子看起來還沒佔領 | `WordIsland.jsx` |
| 26 | 單字島用注音／拼音選字時按 Enter，可能把還沒打完的字送出（只有一次機會） | `WordIsland.jsx` |
| 27 | 老師快速切換班級時，畫面停在 E3 卻顯示 E1 的學生 | `TeacherWordIsland.jsx` |
| 28 | Boss 預覽頁按「關閉音效」後，勝利音樂和金幣聲還會再響約 3 秒；切到別的 App 也還在響 | `TeamBossSpeakingPreview/Preview.jsx` |
| 29 | 從 PDF 擷取圖片失敗後，再選同一個 PDF 完全沒反應 | `SpeakingPdfImageCropper.jsx` |
| 30 | 開啟推播時伺服器設定不完整，學生看到英文錯誤訊息 | `webPushService.js` |
| 31 | 成本提醒服務回傳空內容時，錯誤訊息變成看不懂的程式錯誤 | `costAlertService.js` |
| 32 | 全站錯誤處理本身出錯時會無限重複處理；重複安裝時每個錯誤處理兩次 | `systemReport/globalHandlers.js` |

其他：刪除學生看不到的「好友與戰績」選單死程式碼；員工／訪客抽屜關閉鈕的名稱改為「關閉選單」。

確認沒人使用的舊檔（2026-12-18 已刪除前 7 個；`WordChallenge.jsx` 與 Boss 對戰 hook／service 保留）：`AddMusic.jsx`、`AddMusicV2.jsx`、`LearningLevel.jsx`、`GetHW.jsx`、`WordChallenge.jsx`、`fragment/SearchBar.jsx`、`fragment/BirthdaySelect.jsx`、`fragment/BossChallengeEntry.jsx`，以及只被未使用元件引用的 `useTeamBossBattle.js`、`teamBossGameService.js`、`teamBossReceiptJournal.js`（其中 `useTeamBossBattle` 換場次時不清快取，日後重新啟用前要先修）。

這輪看到但沒修：

- ~~從抽屜按「使用教學」時，抽屜關閉後背景捲動鎖會被解除~~（2026-12-18 已修正）。
- ~~老師單字島頁讀取班級清單失敗時，「重新整理」按鈕維持停用~~（2026-12-18 已修正）。
- 多個服務用 `{ action, ...payload }`，payload 若帶 `action` 會蓋掉原本的動作（目前沒有呼叫端這樣做）。
- 音檔上傳前端沒有檔案大小上限，靠後端擋。

行為提醒（第一輪就有的改變）：口說「先聽本關教材」頁進入與離開時，教材播放器會真的暫停，離開後不會自己恢復。

## 附錄：全站檔案清單（是否已有測試）

以下為第二輪完成後重新產生的清單。「互動點」是檔案中 `onClick`／`onChange`／`onSubmit`／`addEventListener` 出現的次數。「有」表示同名測試檔存在。

### `src/actions`（0/1 有測試）

| 檔案 | 行數 | 互動點 | 測試 |
| --- | ---: | ---: | --- |
| actions.js | 48 | 0 | — |

### `src/api`（0/1 有測試）

| 檔案 | 行數 | 互動點 | 測試 |
| --- | ---: | ---: | --- |
| Theme.js | 68 | 0 | — |

### `src/app`（3/5 有測試）

| 檔案 | 行數 | 互動點 | 測試 |
| --- | ---: | ---: | --- |
| App.jsx | 282 | 0 | — |
| GuardedBrowserRouter.jsx | 30 | 0 | 有 |
| RouteScrollToTop.jsx | 18 | 0 | 有 |
| SpeakingRecognizerWarmup.jsx | 23 | 0 | 有 |
| routerFuture.js | 3 | 0 | — |

### `src/auth`（4/4 有測試）

| 檔案 | 行數 | 互動點 | 測試 |
| --- | ---: | ---: | --- |
| AuthContext.jsx | 206 | 1 | 有 |
| ProtectedRoute.jsx | 60 | 0 | 有 |
| RoleHomeRedirect.jsx | 29 | 0 | 有 |
| authService.js | 153 | 0 | 有 |

### `src/components/Pages`（103/143 有測試）

| 檔案 | 行數 | 互動點 | 測試 |
| --- | ---: | ---: | --- |
| AIMaterialGenerator.jsx | 568 | 16 | 有 |
| AcademyInviteSignup.jsx | 266 | 9 | 有 |
| AcademyPasswordReset.jsx | 99 | 4 | 有 |
| AcademyStudentCsvImport.jsx | 439 | 9 | 有 |
| AcademyStudentSetup.jsx | 136 | 8 | 有 |
| AccountManagement.jsx | 1238 | 42 | 有 |
| AccountSecurity.jsx | 65 | 4 | 有 |
| AddMusic.jsx | 1554 | 14 | — |
| AddMusicV2.jsx | 647 | 14 | — |
| AddMusicV3.jsx | 826 | 23 | 有 |
| AdminClassMaterials.jsx | 164 | 9 | 有 |
| AdminCreateStaff.jsx | 141 | 9 | 有 |
| AdminMaterialPackages.jsx | 36 | 11 | 有 |
| AdminStoreOrders.jsx | 23 | 3 | 有 |
| AdminStudentLifecycle.jsx | 33 | 3 | 有 |
| AdminSupport.jsx | 51 | 1 | — |
| AlphabetAutomaticRecorder.jsx | 477 | 6 | 有 |
| ApiUsageAdmin.jsx | 91 | 3 | 有 |
| AssignmentCopyEditor.jsx | 85 | 15 | 有 |
| BasicReading.jsx | 336 | 5 | 有 |
| BatchSpeakingDraftAdmin.jsx | 138 | 2 | 有 |
| BillingResult.jsx | 51 | 0 | — |
| CatalogAdmin.jsx | 31 | 1 | — |
| ClassChangeDialog.jsx | 135 | 8 | 有 |
| ConversationPractice.jsx | 3042 | 15 | 有 |
| CostAlertPanel.jsx | 62 | 3 | 有 |
| CostOverview.jsx | 82 | 5 | 有 |
| CostPlainSummary.jsx | 78 | 6 | 有 |
| CostScalePanel.jsx | 47 | 3 | 有 |
| DepartedActivitySummary.jsx | 67 | 0 | 有 |
| DepartedStudentNotice.jsx | 54 | 0 | 有 |
| ForgotPassword.jsx | 119 | 7 | 有 |
| FreeTrialSignup.jsx | 159 | 9 | 有 |
| GetHW.jsx | 44 | 2 | — |
| HandwritingLetters.jsx | 78 | 0 | — |
| Home.jsx | 119 | 0 | — |
| Homework.jsx | 56 | 0 | — |
| InstallGuide.jsx | 299 | 5 | 有 |
| LearningLeaderboard.jsx | 244 | 5 | 有 |
| LearningLevel.jsx | 77 | 3 | — |
| LevelAdmin.jsx | 82 | 2 | 有 |
| LinkAdmin.jsx | 345 | 10 | 有 |
| Links.jsx | 195 | 0 | 有 |
| ListeningTTSPlayer.jsx | 179 | 5 | 有 |
| Login.jsx | 309 | 4 | 有 |
| Logout.jsx | 44 | 1 | — |
| ManagementDashboard.jsx | 475 | 19 | 有 |
| ManualSpeakingDraftAdmin.jsx | 220 | 18 | 有 |
| MaterialCatalog.jsx | 134 | 4 | 有 |
| MembershipAdmin.jsx | 143 | 5 | 有 |
| MembershipCenter.jsx | 359 | 7 | 有 |
| MusicLibraryManager.jsx | 11 | 0 | — |
| News.jsx | 29 | 0 | — |
| NotFound.jsx | 28 | 1 | — |
| ParentGuide.jsx | 57 | 0 | 有 |
| PronunciationCoach.jsx | 263 | 7 | 有 |
| ReviewCenter.jsx | 370 | 5 | 有 |
| Rewards.jsx | 189 | 4 | 有 |
| RewardsAdmin.jsx | 254 | 18 | 有 |
| Search.jsx | 55 | 0 | — |
| SegmentedSpeakingMap.jsx | 151 | 2 | 有 |
| ServiceCostCard.jsx | 41 | 5 | 有 |
| Showcase.jsx | 295 | 0 | 有 |
| Signup.jsx | 757 | 20 | 有 |
| SolvePage.jsx | 21 | 0 | — |
| SpeakingActivityContext.js | 8 | 0 | — |
| SpeakingAdventureSession.jsx | 29 | 0 | — |
| SpeakingAlphabetCostPanel.jsx | 23 | 1 | 有 |
| SpeakingBookCard.jsx | 56 | 1 | — |
| SpeakingChallengeAnimation.jsx | 74 | 2 | 有 |
| SpeakingChallengeLoading.jsx | 32 | 1 | — |
| SpeakingChallengeRules.jsx | 47 | 1 | 有 |
| SpeakingContentAdmin.jsx | 1285 | 69 | 有 |
| SpeakingGuidedSteps.jsx | 122 | 7 | 有 |
| SpeakingHeaderTools.jsx | 8 | 0 | — |
| SpeakingLearningJourney.jsx | 26 | 0 | 有 |
| SpeakingLessonPreparation.jsx | 27 | 0 | 有 |
| SpeakingManualStandardEditor.jsx | 120 | 9 | 有 |
| SpeakingMapEntry.jsx | 61 | 4 | 有 |
| SpeakingPdfImageCropper.jsx | 148 | 4 | 有 |
| SpeakingPictureQuestionSetEditor.jsx | 304 | 28 | 有 |
| SpeakingPracticeSteps.jsx | 269 | 5 | 有 |
| SpeakingPronunciationRecorder.jsx | 367 | 6 | 有 |
| SpeakingQuestionClip.jsx | 108 | 3 | 有 |
| SpeakingQuestionClipReview.jsx | 131 | 6 | 有 |
| SpeakingReviewPractice.jsx | 44 | 3 | 有 |
| SpeakingSelectedImagePreview.jsx | 26 | 0 | — |
| SpeakingVisualAid.jsx | 58 | 0 | 有 |
| StoreAuthPage.jsx | 105 | 5 | 有 |
| StoreCart.jsx | 21 | 2 | 有 |
| StoreCatalog.jsx | 77 | 2 | 有 |
| StoreCheckout.jsx | 59 | 3 | 有 |
| StoreHeader.jsx | 129 | 6 | 有 |
| StoreOrders.jsx | 39 | 1 | — |
| StorePasswordPage.jsx | 51 | 4 | 有 |
| StorePaymentResult.jsx | 23 | 0 | — |
| StoreSalesPaused.jsx | 9 | 0 | — |
| StoreVerificationPage.jsx | 60 | 0 | 有 |
| StudentAssignments.jsx | 891 | 11 | 有 |
| StudentChallenges.jsx | 86 | 0 | 有 |
| StudentMakeup.jsx | 167 | 8 | 有 |
| StudentMaterials.jsx | 24 | 1 | 有 |
| StudentNotifications.jsx | 129 | 4 | 有 |
| StudentOnboarding.jsx | 367 | 15 | 有 |
| StudentProgressOverview.jsx | 156 | 5 | 有 |
| StudentSettings.jsx | 744 | 21 | 有 |
| Support.jsx | 78 | 8 | 有 |
| TeacherAssignments.jsx | 1129 | 41 | 有 |
| TeacherAttendance.jsx | 418 | 32 | 有 |
| TeacherWordIsland.jsx | 198 | 4 | 有 |
| TextbookSpeakingChallenge.jsx | 697 | 16 | 有 |
| TrialLesson.jsx | 168 | 7 | 有 |
| TrialPictures.jsx | 17 | 0 | — |
| UnitProfitCalculator.jsx | 45 | 2 | 有 |
| User.jsx | 134 | 1 | 有 |
| WeeklyLineChart.jsx | 64 | 1 | — |
| WeeklyReport.jsx | 437 | 14 | 有 |
| WeeklyReportOverview.jsx | 41 | 0 | — |
| WeeklyReportParent.jsx | 99 | 0 | 有 |
| WeeklyReportStudent.jsx | 60 | 0 | 有 |
| WeeklyReportUnsubscribe.jsx | 87 | 1 | 有 |
| WeightTracker.jsx | 0 | 0 | — |
| WordChallenge.jsx | 560 | 12 | 有 |
| WordIsland.jsx | 516 | 13 | 有 |
| WordIslandImmersive.jsx | 218 | 13 | — |
| WordIslandMap.jsx | 158 | 5 | 有 |
| WorkbookOneFoundationChallenge.jsx | 486 | 9 | 有 |
| WorkbookOnePictureChallenge.jsx | 309 | 8 | 有 |
| WorkbookOnePictureContentAdmin.jsx | 178 | 13 | 有 |
| assignmentTitle.js | 33 | 0 | 有 |
| assignmentTrackSelection.js | 28 | 0 | 有 |
| classMaterialDisplay.js | 12 | 0 | 有 |
| costPlain.js | 68 | 0 | 有 |
| costPresentation.js | 46 | 0 | — |
| costScale.js | 47 | 0 | — |
| firebase-config.js | 15 | 0 | — |
| speakingBookThumbs.js | 9 | 0 | — |
| speakingCartoonAssets.js | 42 | 0 | — |
| speakingMapJoinAssets.js | 21 | 0 | — |
| speakingUnifiedAssets.js | 27 | 0 | — |
| staffDashboardModel.js | 136 | 0 | — |
| supabase-config.js | 14 | 0 | — |
| theme.js | 74 | 0 | — |

### `src/components/Pages/TeamBossSpeakingPreview`（2/2 有測試）

| 檔案 | 行數 | 互動點 | 測試 |
| --- | ---: | ---: | --- |
| Preview.jsx | 236 | 21 | 有 |
| useLocalRecording.js | 57 | 1 | 有 |

### `src/components/fragment`（24/67 有測試）

| 檔案 | 行數 | 互動點 | 測試 |
| --- | ---: | ---: | --- |
| AEPointCoin.jsx | 12 | 0 | — |
| AddUser.jsx | 57 | 1 | — |
| AdminBirthDateDialog.jsx | 114 | 6 | 有 |
| AssignmentShortcut.jsx | 78 | 0 | 有 |
| BackButton.jsx | 16 | 3 | — |
| BirthdayRewardSettings.jsx | 65 | 4 | 有 |
| BirthdaySelect.jsx | 57 | 5 | — |
| BooktextGame.jsx | 94 | 5 | — |
| BossChallengeEntry.jsx | 21 | 1 | — |
| Brand.jsx | 17 | 0 | — |
| CardGame.jsx | 177 | 2 | — |
| Container.jsx | 19 | 0 | — |
| ContainerGame.jsx | 11 | 0 | — |
| Containerfull.jsx | 257 | 1 | 有 |
| ConversationHintCoach.jsx | 318 | 3 | — |
| ConversationUXGuard.jsx | 142 | 1 | — |
| Copyright.jsx | 10 | 0 | — |
| CountdownTimer.jsx | 40 | 0 | — |
| CountdownTimerUtils.jsx | 45 | 0 | — |
| CurrentPlayingLarge.jsx | 29 | 0 | — |
| Developer.jsx | 44 | 0 | — |
| EditMainNavbar.jsx | 1483 | 13 | — |
| Gamesetting.jsx | 17 | 1 | — |
| GuidedTour.jsx | 339 | 7 | 有 |
| InstallEntry.jsx | 22 | 0 | — |
| LearningStreakCard.jsx | 50 | 1 | 有 |
| LessonVideoDialog.jsx | 181 | 4 | 有 |
| ListeningRewardFeedback.jsx | 98 | 3 | 有 |
| Loginbtn.jsx | 26 | 1 | — |
| MainNavbar.jsx | 383 | 18 | 有 |
| MakeupEntry.jsx | 33 | 0 | — |
| ManagementWorkspace.jsx | 41 | 3 | — |
| MaterialsNavigator.jsx | 129 | 6 | 有 |
| Menu.jsx | 17 | 0 | — |
| MicrophonePermissionHelp.jsx | 6 | 0 | — |
| MobileOffcanvasScrollGuard.jsx | 186 | 4 | 有 |
| MusicCard.jsx | 216 | 2 | 有 |
| MusicCardContainer.jsx | 22 | 0 | — |
| MusicPlayer.jsx | 1797 | 26 | 有 |
| Name.jsx | 11 | 0 | — |
| NicknameChangeNotice.jsx | 21 | 0 | — |
| PlaybackPausedDialog.jsx | 58 | 3 | 有 |
| Playlist.jsx | 281 | 5 | 有 |
| PromotionQuestionsEditor.jsx | 66 | 11 | 有 |
| ReadRefreshStatus.jsx | 11 | 1 | — |
| RecoveryCodeCardHint.jsx | 27 | 0 | — |
| Redirectpage.jsx | 22 | 0 | — |
| SearchBar.jsx | 54 | 3 | — |
| SeoHead.jsx | 35 | 0 | — |
| ShowcaseNavbar.jsx | 140 | 5 | 有 |
| ShowcaseSignedInBar.jsx | 39 | 1 | 有 |
| SpeakingChallengeNudge.jsx | 27 | 1 | — |
| StudentAvatarImage.jsx | 60 | 0 | 有 |
| StudentGrowthCard.jsx | 38 | 1 | — |
| StudentGrowthHeader.jsx | 90 | 6 | 有 |
| StudentLoginCardDownloads.jsx | 91 | 3 | 有 |
| StudentNavbar.jsx | 239 | 11 | 有 |
| StudentSettingsGroup.jsx | 12 | 0 | — |
| TeacherClassPermissions.jsx | 64 | 2 | 有 |
| TeamBossClassProfileCard.jsx | 31 | 3 | — |
| TeamBossContinuousArt.jsx | 43 | 0 | — |
| TeamBossEncounterArt.jsx | 33 | 2 | — |
| TeamBossEncounterFx.jsx | 48 | 1 | — |
| TeamBossNativeArt.jsx | 38 | 0 | — |
| TeamBossNativeBattle.jsx | 120 | 8 | 有 |
| TeamBossRelicBattleDetails.jsx | 20 | 0 | — |
| TeamBossResults.jsx | 13 | 0 | — |

### `src/constants`（5/11 有測試）

| 檔案 | 行數 | 互動點 | 測試 |
| --- | ---: | ---: | --- |
| basicReadingCatalog.js | 29 | 0 | — |
| commerceAvailability.js | 2 | 0 | — |
| defaultStudentAvatars.js | 38 | 0 | 有 |
| listeningProgress.js | 5 | 0 | — |
| membershipPlans.js | 94 | 0 | 有 |
| notificationEvents.js | 8 | 0 | — |
| rewardShop.js | 4 | 0 | — |
| speakingLevels.js | 7 | 0 | — |
| studentAvatarCache.js | 241 | 0 | 有 |
| studentNotificationRoutes.js | 25 | 0 | 有 |
| workbookVideoChapters.js | 30 | 0 | 有 |

### `src/data`（0/1 有測試）

| 檔案 | 行數 | 互動點 | 測試 |
| --- | ---: | ---: | --- |
| pronunciationLessons.js | 46 | 0 | — |

### `src/db`（0/1 有測試）

| 檔案 | 行數 | 互動點 | 測試 |
| --- | ---: | ---: | --- |
| music.js | 6683 | 0 | — |

### `src/game/teamBossRpg`（0/22 有測試）

| 檔案 | 行數 | 互動點 | 測試 |
| --- | ---: | ---: | --- |
| battle-sound.js | 51 | 0 | — |
| battle-state.js | 45 | 0 | — |
| boss-phases.js | 28 | 0 | — |
| class-raid-contract.js | 60 | 0 | — |
| class-raid-encounter-contract.js | 43 | 0 | — |
| class-raid-profiles-contract.js | 41 | 0 | — |
| class-raid-read-contract.js | 49 | 0 | — |
| class-raid-staff-read-contract.js | 23 | 0 | — |
| encounter-sound.js | 28 | 0 | — |
| gear-collection-contract.js | 20 | 0 | — |
| journey-contract.js | 14 | 0 | — |
| native-battle-motion.js | 21 | 0 | — |
| receipt-contract.js | 33 | 0 | — |
| relic-battle-contract.js | 31 | 0 | — |
| relic-contract.js | 48 | 0 | — |
| relic-labels.js | 52 | 0 | — |
| relic-progress-contract.js | 65 | 0 | — |
| results.js | 12 | 0 | — |
| skills.js | 23 | 0 | — |
| staff-contract.js | 68 | 0 | — |
| staff-rules-contract.js | 20 | 0 | — |
| teamwork.js | 26 | 0 | — |

### `src/game/teamBossRpg/native/bosses`（0/1 有測試）

| 檔案 | 行數 | 互動點 | 測試 |
| --- | ---: | ---: | --- |
| boss-assets.js | 7 | 0 | — |

### `src/game/teamBossRpg/native`（0/2 有測試）

| 檔案 | 行數 | 互動點 | 測試 |
| --- | ---: | ---: | --- |
| native-action-assets.js | 5 | 0 | — |
| native-assets.js | 48 | 0 | — |

### `src/hooks`（11/13 有測試）

| 檔案 | 行數 | 互動點 | 測試 |
| --- | ---: | ---: | --- |
| useCachedStudentAvatarUrl.js | 30 | 2 | 有 |
| useRewardGoal.js | 26 | 0 | 有 |
| useSpeakingAttention.js | 52 | 2 | 有 |
| useSpeakingFocusLock.js | 58 | 0 | 有 |
| useStaffPageQuery.js | 38 | 1 | 有 |
| useStaffView.js | 29 | 1 | 有 |
| useStudentLearningResume.js | 18 | 0 | — |
| useStudentPageQuery.js | 59 | 1 | 有 |
| useStudentWarmup.js | 60 | 0 | 有 |
| useTeamBossBattle.js | 37 | 0 | — |
| useTeamBossSound.js | 33 | 1 | 有 |
| useTrialSpeaking.js | 99 | 0 | 有 |
| useUnsavedChanges.js | 57 | 4 | 有 |

### `src`（0/1 有測試）

| 檔案 | 行數 | 互動點 | 測試 |
| --- | ---: | ---: | --- |
| index.js | 61 | 0 | — |

### `src/pwa`（1/3 有測試）

| 檔案 | 行數 | 互動點 | 測試 |
| --- | ---: | ---: | --- |
| AppLaunchSplash.jsx | 18 | 0 | — |
| StandaloneBackLink.jsx | 15 | 0 | 有 |
| registerServiceWorker.js | 7 | 1 | — |

### `src/reducers`（0/2 有測試）

| 檔案 | 行數 | 互動點 | 測試 |
| --- | ---: | ---: | --- |
| musicReducer.js | 71 | 0 | — |
| reducer.js | 7 | 0 | — |

### `src/services`（38/44 有測試）

| 檔案 | 行數 | 互動點 | 測試 |
| --- | ---: | ---: | --- |
| academyStudentService.js | 459 | 0 | 有 |
| aiMaterialService.js | 145 | 0 | 有 |
| appShellCache.js | 87 | 0 | 有 |
| assignmentService.js | 40 | 0 | 有 |
| attendanceService.js | 30 | 0 | 有 |
| authEmailService.js | 33 | 0 | 有 |
| billingService.js | 12 | 0 | 有 |
| catalogAdminService.js | 12 | 0 | 有 |
| commerceService.js | 23 | 0 | 有 |
| contentAccessService.js | 9 | 0 | 有 |
| costAlertService.js | 18 | 0 | 有 |
| edgeFunctionClient.js | 43 | 0 | 有 |
| gamificationService.js | 158 | 0 | 有 |
| guardianEmailService.js | 9 | 0 | 有 |
| guardianWeeklyUnsubscribeService.js | 15 | 0 | — |
| learningActivityService.js | 82 | 0 | 有 |
| learningProgressService.js | 13 | 0 | 有 |
| linkService.js | 33 | 0 | 有 |
| listeningService.js | 103 | 0 | 有 |
| localSpeakingRecognizer.js | 131 | 0 | 有 |
| membershipService.js | 71 | 0 | 有 |
| musicAdminService.js | 116 | 0 | 有 |
| pdfBookSplitter.js | 117 | 0 | 有 |
| pronunciationCoachService.js | 92 | 0 | 有 |
| reviewService.js | 75 | 0 | 有 |
| speakingChallengeService.js | 46 | 0 | 有 |
| speakingContentService.js | 227 | 0 | 有 |
| staffPageCache.js | 85 | 0 | 有 |
| storeService.js | 28 | 0 | 有 |
| studentCommerceDisplay.js | 37 | 0 | 有 |
| studentLearningResume.js | 109 | 1 | 有 |
| studentPageCache.js | 187 | 3 | 有 |
| studentSocialService.js | 9 | 0 | 有 |
| supportService.js | 28 | 0 | 有 |
| teacherAssignmentDraft.js | 79 | 0 | 有 |
| teamBossGameService.js | 309 | 0 | — |
| teamBossReceiptJournal.js | 115 | 0 | — |
| tourService.js | 32 | 0 | 有 |
| webPushService.js | 101 | 0 | 有 |
| weeklyReportService.js | 41 | 0 | 有 |
| wordChallengeBank.js | 49 | 0 | — |
| wordChallengeLocalProgress.js | 55 | 0 | — |
| wordChallengeService.js | 27 | 0 | 有 |
| wordIslandReportService.js | 18 | 0 | — |

### `src/store`（0/2 有測試）

| 檔案 | 行數 | 互動點 | 測試 |
| --- | ---: | ---: | --- |
| StoreContext.jsx | 68 | 0 | — |
| storeSupabase.js | 14 | 0 | — |

### `src/systemReport`（2/9 有測試）

| 檔案 | 行數 | 互動點 | 測試 |
| --- | ---: | ---: | --- |
| RouteErrorBoundary.jsx | 9 | 0 | — |
| SystemErrorBoundary.jsx | 49 | 0 | — |
| SystemReportHost.jsx | 114 | 7 | 有 |
| globalHandlers.js | 64 | 2 | 有 |
| pendingReport.js | 22 | 0 | — |
| reloadGuard.js | 50 | 0 | — |
| reportBus.js | 32 | 0 | — |
| reportClient.js | 52 | 0 | — |
| resume.js | 32 | 0 | — |

### `src/theme`（1/3 有測試）

| 檔案 | 行數 | 互動點 | 測試 |
| --- | ---: | ---: | --- |
| ThemeContext.jsx | 101 | 3 | 有 |
| ThemeRoleBridge.jsx | 9 | 0 | — |
| ThemeSelect.jsx | 31 | 1 | — |

### `src/utils`（41/46 有測試）

| 檔案 | 行數 | 互動點 | 測試 |
| --- | ---: | ---: | --- |
| academyStudentCsv.js | 205 | 0 | 有 |
| academyStudentLoginCards.js | 25 | 0 | — |
| academyStudentLoginCardsDocx.js | 307 | 0 | 有 |
| academyStudentLoginCardsPdf.js | 172 | 0 | 有 |
| adventureAssetWarmup.js | 44 | 0 | 有 |
| assignmentListening.js | 73 | 0 | 有 |
| audioWav.js | 66 | 0 | 有 |
| centerOnLevel.js | 39 | 1 | 有 |
| emailValidation.js | 22 | 0 | 有 |
| focusRate.js | 13 | 0 | 有 |
| installGuide.js | 83 | 2 | 有 |
| learningStreakBadges.js | 35 | 0 | 有 |
| linkSort.js | 25 | 0 | 有 |
| listeningCoverage.js | 61 | 0 | 有 |
| listeningRewardText.js | 23 | 0 | 有 |
| makeupVideo.js | 50 | 0 | 有 |
| microphoneIssue.js | 14 | 0 | 有 |
| musicTrackSort.js | 26 | 0 | 有 |
| nicknameValidation.js | 40 | 0 | 有 |
| pdfjsLoader.js | 10 | 0 | 有 |
| quotaResetCountdown.js | 35 | 0 | 有 |
| retryTransient.js | 17 | 0 | 有 |
| segmentedSpeakingMap.js | 88 | 0 | 有 |
| speakingAdventureMap.js | 123 | 0 | 有 |
| speakingCartoonMap.js | 137 | 0 | 有 |
| speakingChallengeRound.js | 23 | 0 | 有 |
| speakingChallengeSession.js | 11 | 0 | — |
| speakingClientTiming.js | 35 | 0 | 有 |
| speakingFeedbackSound.js | 41 | 0 | 有 |
| speakingGuidedSteps.js | 98 | 0 | 有 |
| speakingListening.js | 42 | 0 | 有 |
| speakingMapJoins.js | 40 | 0 | 有 |
| speakingMapPilot.js | 69 | 0 | 有 |
| speakingPageQuestionMode.js | 20 | 0 | 有 |
| speakingPictureChallenge.js | 21 | 0 | 有 |
| speakingPracticeMode.js | 13 | 0 | 有 |
| speakingReadFailure.js | 9 | 0 | 有 |
| speakingRecordingPolicy.js | 7 | 0 | — |
| speakingWordDiff.js | 65 | 0 | 有 |
| studentLearning.js | 58 | 0 | 有 |
| textQaPrompt.js | 32 | 0 | — |
| videoCoverage.js | 33 | 0 | 有 |
| weeklyReportChart.js | 32 | 0 | 有 |
| wordChallengeAnswer.js | 98 | 0 | 有 |
| wordIsland.js | 88 | 0 | — |
| wordIslandSkins.js | 166 | 0 | 有 |
