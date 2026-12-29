const assert = require("node:assert/strict");
const test = require("node:test");
const {
    getSearchAttempts,
    moveQueuedTrack,
    paginateTracks,
    removeQueuedTrack
} = require("../dist/music-helpers.js");

test("plain text search uses Monochrome, Deezer, SoundCloud, then YouTube", () => {
    assert.deepEqual(getSearchAttempts("artist song", false), [
        "monochrome:artist song",
        "dzsearch:artist song",
        "scsearch:artist song",
        "ytsearch:artist song"
    ]);
});

test("explicit provider searches and links are not rewritten or given fallbacks", () => {
    assert.deepEqual(getSearchAttempts("monochrome:artist song", true), ["monochrome:artist song"]);
    assert.deepEqual(getSearchAttempts("dzsearch:artist song", true), ["dzsearch:artist song"]);
    assert.deepEqual(getSearchAttempts("https://example.com/song", false), ["https://example.com/song"]);
});

test("queue moves use one-based positions and reject invalid positions without mutation", () => {
    const tracks = ["a", "b", "c"];
    assert.deepEqual(moveQueuedTrack(tracks, 1, 3), ["b", "c", "a"]);
    assert.equal(moveQueuedTrack(tracks, 0, 2), null);
    assert.deepEqual(tracks, ["a", "b", "c"]);
});

test("queue removal uses one-based positions and rejects invalid positions", () => {
    assert.deepEqual(removeQueuedTrack(["a", "b"], 2), { tracks: ["a"], removed: "b" });
    assert.equal(removeQueuedTrack(["a", "b"], 3), null);
});

test("queue pagination handles empty queues and invalid pages", () => {
    assert.deepEqual(paginateTracks([], 1, 10), {
        tracks: [],
        page: 1,
        pageCount: 1,
        total: 0,
        startPosition: 0
    });
    assert.equal(paginateTracks(["a"], 2, 10), null);
});
