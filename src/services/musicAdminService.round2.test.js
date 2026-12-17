import * as music from "./musicAdminService";

jest.mock("../components/Pages/supabase-config", () => ({ supabaseUrl: "https://project.supabase.co", supabaseKey: "public-anon-key" }));

const reply = (ok, status, json) => ({ ok, status, json });
const body = () => JSON.parse(fetch.mock.calls[0][1].body);
let user;
beforeEach(() => {
    global.fetch = jest.fn().mockResolvedValue(reply(true, 200, async () => ({ success: true })));
    user = { uid: "fixture-admin", getIdToken: jest.fn().mockResolvedValue("id-token") };
});

test.each([
    [u => music.getMusicAdminBootstrap(u), { action: "bootstrap" }],
    [u => music.createMusicBook(u, { title: "Book" }), { action: "create_book", title: "Book" }],
    [u => music.listMusicTracks(u, 1), { action: "list_tracks", book_id: 1 }],
    [u => music.checkMusicTrack(u, 1, "t1"), { action: "check_track", book_id: 1, track_key: "t1" }],
    [u => music.createMusicUpload(u, 1, "t1", "books/1/t1.mp3"), { action: "create_upload", book_id: 1, track_key: "t1", storage_path: "books/1/t1.mp3" }],
    [u => music.finalizeMusicUpload(u, { upload_id: "x" }), { action: "finalize_upload", upload_id: "x" }],
    [u => music.deleteMusicTrack(u, 7), { action: "delete_track", track_id: 7 }],
    [u => music.updateMusicTrackDisplayName(u, 7, "p.12"), { action: "update_display_name", track_id: 7, display_page: "p.12" }],
    [u => music.getR2AudioStatus(u), { action: "r2_status" }],
    [u => music.prepareR2AudioTest(u), { action: "prepare_r2_test" }],
    [u => music.confirmR2AudioTest(u, "k"), { action: "confirm_r2_test", test_key: "k" }],
    [u => music.migrateR2AudioBatch(u), { action: "migrate_r2_batch", limit: 1 }],
    [u => music.migrateR2AudioBatch(u, 5), { action: "migrate_r2_batch", limit: 5 }],
    [u => music.rollbackR2AudioTrack(u, 7), { action: "rollback_r2_track", track_id: 7 }],
    [u => music.getMusicBookManagementStatus(u, 1), { action: "book_status", book_id: 1 }],
    [u => music.deleteAllBookTracks(u, 1), { action: "delete_book_tracks", book_id: 1 }],
    [u => music.archiveMusicBook(u, 1), { action: "archive_book", book_id: 1 }],
    [u => music.restoreMusicBook(u, 1), { action: "restore_book", book_id: 1 }],
    [u => music.deleteMusicBook(u, 1), { action: "delete_book", book_id: 1 }]
])("payload %#", async (call, expected) => {
    await call(user);
    expect(fetch.mock.calls[0][0]).toBe("https://project.supabase.co/functions/v1/music-admin");
    expect(fetch.mock.calls[0][1].headers.Authorization).toBe("Bearer id-token");
    expect(body()).toEqual(expected);
});

test("error carries details; malformed JSON falls back; signed out never fetches", async () => {
    await expect(music.getMusicAdminBootstrap(null)).rejects.toThrow("請先登入");
    expect(fetch).not.toHaveBeenCalled();
    fetch.mockResolvedValueOnce(reply(false, 409, async () => ({ error: "書本仍有音檔", details: { tracks: 3 } })));
    await expect(music.deleteMusicBook(user, 1)).rejects.toMatchObject({ message: "書本仍有音檔", details: { tracks: 3 } });
    fetch.mockResolvedValueOnce(reply(false, 500, async () => { throw new SyntaxError("x"); }));
    await expect(music.getR2AudioStatus(user)).rejects.toMatchObject({ message: "音檔管理服務暫時無法使用", details: null });
    fetch.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    await expect(music.getR2AudioStatus(user)).rejects.toThrow("Failed to fetch");
});
