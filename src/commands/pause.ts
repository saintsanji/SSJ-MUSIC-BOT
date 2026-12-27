import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import { MusicBot } from "../index";
import { isInPlayerVoiceChannel } from "./voice-helper";

export default {
    data: new SlashCommandBuilder()
        .setName("pause")
        .setDescription("Pause the current track"),
    async execute(interaction: ChatInputCommandInteraction, client: MusicBot) {
        if (!interaction.guildId) return;

        const player = client.lavalink.getPlayer(interaction.guildId);
        if (!player?.queue.current || (!player.playing && !player.paused)) {
            return interaction.reply({ content: "There is nothing playing!", ephemeral: true });
        }
        if (!isInPlayerVoiceChannel(interaction, player.voiceChannelId)) {
            return interaction.reply({ content: "Join my voice channel to control playback.", ephemeral: true });
        }
        if (player.paused) {
            return interaction.reply({ content: "Playback is already paused.", ephemeral: true });
        }

        await player.pause();
        return interaction.reply("Paused playback.");
    }
};
