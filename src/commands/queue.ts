import { ChatInputCommandInteraction, SlashCommandBuilder, EmbedBuilder } from "discord.js";
import { MusicBot } from "../index";
import { paginateTracks } from "../music-helpers";

export default {
    data: new SlashCommandBuilder()
        .setName("queue")
        .setDescription("Show the current queue")
        .addIntegerOption(option =>
            option.setName("page")
                .setDescription("Queue page to display")
                .setMinValue(1)
        ),
    async execute(interaction: ChatInputCommandInteraction, client: MusicBot) {
        if (!interaction.guildId) return;

        const player = client.lavalink.getPlayer(interaction.guildId);

        if (!player) {
            return interaction.reply({ content: "There is no player for this guild!", ephemeral: true });
        }

        const current = player.queue.current;
        const page = interaction.options.getInteger("page") ?? 1;
        const queuePage = paginateTracks(player.queue.tracks, page, 10);
        if (!queuePage) {
            const pageCount = Math.max(1, Math.ceil(player.queue.tracks.length / 10));
            return interaction.reply({
                content: `That page does not exist. The queue has ${pageCount} page(s).`,
                ephemeral: true
            });
        }

        const embed = new EmbedBuilder()
            .setTitle(`Queue for ${interaction.guild?.name}`)
            .setColor("Blue")
            .setFooter({ text: `Page ${queuePage.page}/${queuePage.pageCount} - ${queuePage.total} upcoming track(s)` });

        if (current) {
            embed.addFields({ name: "Currently Playing", value: `[${current.info.title}](${current.info.uri})` });
        }

        if (queuePage.tracks.length) {
            embed.addFields({ 
                name: "Upcoming",
                value: queuePage.tracks.map((track, i) =>
                    `${queuePage.startPosition + i}. [${track.info.title}](${track.info.uri})`
                ).join("\n")
            });
        } else if (!current) {
            embed.setDescription("The queue is empty.");
        } else {
            embed.setDescription("There are no upcoming tracks.");
        }

        return interaction.reply({ embeds: [embed] });
    }
};
