import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import { MusicBot } from "../index";
import { isInPlayerVoiceChannel } from "./voice-helper";

export default {
    data: new SlashCommandBuilder()
        .setName("skip")
        .setDescription("Skip the current song"),
    async execute(interaction: ChatInputCommandInteraction, client: MusicBot) {
        if (!interaction.guildId) return;

        const player = client.lavalink.getPlayer(interaction.guildId);

        if (!player?.queue.current || (!player.playing && !player.paused)) {
            return interaction.reply({ content: "There is nothing playing!", ephemeral: true });
        }
        if (!isInPlayerVoiceChannel(interaction, player.voiceChannelId)) {
            return interaction.reply({ content: "Join my voice channel to control playback.", ephemeral: true });
        }

        const currentTrack = player.queue.current;
        await player.skip(0, false);

        return interaction.reply(`Skipped **${currentTrack?.info.title || "Unknown Title"}**`);
    }
};
