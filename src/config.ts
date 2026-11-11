import { config as loadDotenv } from "dotenv";

export interface AppConfig {
    discordToken: string;
    clientId: string;
    guildId?: string;
    nodeLinkHost: string;
    nodeLinkPort: number;
    nodeLinkPassword: string;
    nodeLinkSecure: boolean;
    idleDisconnectSeconds: number;
}

export function loadConfig(): AppConfig {
    loadDotenv({ override: false });

    const requiredKeys = [
        "DISCORD_TOKEN",
        "CLIENT_ID",
        "NODELINK_PASS",
    ] as const;
    const missingKeys = requiredKeys.filter((key) => !process.env[key]?.trim());

    if (missingKeys.length > 0) {
        throw new Error(`Missing required environment variable(s): ${missingKeys.join(", ")}`);
    }

    const nodeLinkHost = process.env.NODELINK_HOST?.trim() || "127.0.0.1";
    const nodeLinkPort = Number(process.env.NODELINK_PORT ?? "3000");
    if (!Number.isInteger(nodeLinkPort) || nodeLinkPort < 1 || nodeLinkPort > 65535) {
        throw new Error("NODELINK_PORT must be an integer between 1 and 65535.");
    }

    const secureValue = process.env.NODELINK_SECURE?.toLowerCase() ?? "false";
    if (secureValue !== "true" && secureValue !== "false") {
        throw new Error('NODELINK_SECURE must be either "true" or "false".');
    }

    const idleDisconnectValue = process.env.IDLE_DISCONNECT_SECONDS ?? "300";
    const idleDisconnectSeconds = Number(idleDisconnectValue);
    if (!/^\d+$/.test(idleDisconnectValue.trim()) || !Number.isSafeInteger(idleDisconnectSeconds) || idleDisconnectSeconds > 2147483) {
        throw new Error("IDLE_DISCONNECT_SECONDS must be an integer between 0 and 2147483.");
    }

    return {
        discordToken: process.env.DISCORD_TOKEN!,
        clientId: process.env.CLIENT_ID!,
        guildId: process.env.GUILD_ID?.trim() || undefined,
        nodeLinkHost,
        nodeLinkPort,
        nodeLinkPassword: process.env.NODELINK_PASS!,
        nodeLinkSecure: secureValue === "true",
        idleDisconnectSeconds,
    };
}
