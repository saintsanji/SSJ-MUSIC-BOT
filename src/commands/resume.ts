import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import { MusicBot } from "../index";
import { isInPlayerVoiceChannel } from "./voice-helper";

export default {
    data: new SlashCommandBuilder()
        .setName("resume")
        .setDescription("Resume paused playback"),
    async execute(interaction: ChatInputCommandInteraction, client: MusicBot) {
        if (!interaction.guildId) return;

        const player = client.lavalink.getPlayer(interaction.guildId);
        if (!player?.queue.current || !player.paused) {
            return interaction.reply({ content: "Playback is not paused.", ephemeral: true });
        }
        if (!isInPlayerVoiceChannel(interaction, player.voiceChannelId)) {
            return interaction.reply({ content: "Join my voice channel to control playback.", ephemeral: true });
        }

        await player.resume();
        return interaction.reply("Resumed playback.");
    }
};
