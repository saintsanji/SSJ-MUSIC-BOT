const assert = require("node:assert/strict");
const test = require("node:test");
const skipCommand = require("../dist/commands/skip.js").default;

function createContext(player) {
    const replies = [];
    return {
        client: {
            lavalink: {
                getPlayer: () => player
            }
        },
        interaction: {
            guildId: "guild",
            member: { voice: { channelId: "voice" } },
            reply: async (message) => replies.push(message)
        },
        replies
    };
}

test("skip works for a paused current track when the queue is empty", async () => {
    const skipCalls = [];
    const { client, interaction, replies } = createContext({
        queue: { current: { info: { title: "Current track" } } },
        playing: false,
        paused: true,
        voiceChannelId: "voice",
        skip: async (...args) => skipCalls.push(args)
    });

    await skipCommand.execute(interaction, client);

    assert.deepEqual(skipCalls, [[0, false]]);
    assert.deepEqual(replies, ["Skipped **Current track**"]);
});

test("skip requires the user to be in the player's voice channel", async () => {
    const skipCalls = [];
    const { client, interaction, replies } = createContext({
        queue: { current: { info: { title: "Current track" } } },
        playing: true,
        paused: false,
        voiceChannelId: "other-voice",
        skip: async (...args) => skipCalls.push(args)
    });

    await skipCommand.execute(interaction, client);

    assert.deepEqual(skipCalls, []);
    assert.equal(replies[0].ephemeral, true);
});
