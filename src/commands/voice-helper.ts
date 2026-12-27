import { ChatInputCommandInteraction, GuildMember } from "discord.js";

export function isInPlayerVoiceChannel(interaction: ChatInputCommandInteraction, voiceChannelId: string | null): boolean {
    const member = interaction.member as GuildMember;
    return voiceChannelId !== null && member.voice.channelId === voiceChannelId;
}
