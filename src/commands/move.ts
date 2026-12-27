import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import { MusicBot } from "../index";
import { moveQueuedTrack } from "../music-helpers";
import { isInPlayerVoiceChannel } from "./voice-helper";

export default {
    data: new SlashCommandBuilder()
        .setName("move")
        .setDescription("Move a queued track to a different position")
        .addIntegerOption(option =>
            option.setName("from")
                .setDescription("Current upcoming-track position")
                .setMinValue(1)
                .setRequired(true)
        )
        .addIntegerOption(option =>
            option.setName("to")
                .setDescription("New upcoming-track position")
                .setMinValue(1)
                .setRequired(true)
        ),
    async execute(interaction: ChatInputCommandInteraction, client: MusicBot) {
        if (!interaction.guildId) return;

        const player = client.lavalink.getPlayer(interaction.guildId);
        if (!player) {
            return interaction.reply({ content: "There is no player for this guild.", ephemeral: true });
        }
        if (!isInPlayerVoiceChannel(interaction, player.voiceChannelId)) {
            return interaction.reply({ content: "Join my voice channel to control the queue.", ephemeral: true });
        }

        const from = interaction.options.getInteger("from", true);
        const to = interaction.options.getInteger("to", true);
        const reordered = moveQueuedTrack(player.queue.tracks, from, to);
        if (!reordered) {
            return interaction.reply({
                content: `Positions must be between 1 and ${player.queue.tracks.length}.`,
                ephemeral: true
            });
        }
        if (from === to) {
            return interaction.reply({ content: `Track ${from} is already at that position.`, ephemeral: true });
        }

        const tracks = player.queue.tracks;
        tracks.splice(0, tracks.length, ...reordered);
        await player.queue.utils.save();
        return interaction.reply(`Moved the queued track from position ${from} to ${to}.`);
    }
};
