import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import { MusicBot } from "../index";
import { removeQueuedTrack } from "../music-helpers";
import { isInPlayerVoiceChannel } from "./voice-helper";

export default {
    data: new SlashCommandBuilder()
        .setName("remove")
        .setDescription("Remove a track from the upcoming queue")
        .addIntegerOption(option =>
            option.setName("position")
                .setDescription("Upcoming-track position to remove")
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

        const position = interaction.options.getInteger("position", true);
        const removal = removeQueuedTrack(player.queue.tracks, position);
        if (!removal) {
            return interaction.reply({
                content: `Position must be between 1 and ${player.queue.tracks.length}.`,
                ephemeral: true
            });
        }

        await player.queue.splice(position - 1, 1);
        return interaction.reply(`Removed **${removal.removed.info.title}** from the queue.`);
    }
};
