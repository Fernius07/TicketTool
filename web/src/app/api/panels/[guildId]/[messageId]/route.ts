import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Panel from "@/lib/models/Panel";
import { Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from "discord.js";

// Initialize a temporary discord client to update the message
// In a real production app, you might want to use a singleton or a dedicated worker
const discordClient = new Client({ intents: [GatewayIntentBits.Guilds] });
const botToken = process.env.DISCORD_TOKEN;

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ guildId: string, messageId: string }> }
) {
    try {
        await dbConnect();
        const { messageId } = await params;
        const panel = await Panel.findOne({ messageId }).lean();
        if (!panel) return NextResponse.json({ error: "Panel not found" }, { status: 404 });
        return NextResponse.json(panel);
    } catch (error) {
        return NextResponse.json({ error: "Failed to fetch panel" }, { status: 500 });
    }
}

export async function PATCH(
    req: NextRequest,
    { params }: { params: Promise<{ guildId: string, messageId: string }> }
) {
    try {
        await dbConnect();
        const { guildId, messageId } = await params;
        const body = await req.json();

        // 1. Update DB
        const updatedPanel = await Panel.findOneAndUpdate(
            { messageId },
            {
                title: body.title,
                description: body.description,
                buttonText: body.buttonText,
                emoji: body.emoji,
                form: body.form
            },
            { new: true }
        );

        if (!updatedPanel) return NextResponse.json({ error: "Panel not found" }, { status: 404 });

        // 2. Sync with Discord
        if (botToken) {
            console.log("Attempting Discord Sync for panel:", messageId);
            try {
                if (!discordClient.readyAt) {
                    await discordClient.login(botToken);
                }
                const channel = await discordClient.channels.fetch(updatedPanel.channelId);
                if (channel?.isTextBased()) {
                    const message = await channel.messages.fetch(messageId);

                    const embed = new EmbedBuilder()
                        .setTitle(updatedPanel.title)
                        .setDescription(updatedPanel.description)
                        .setColor('Blue');

                    const button = new ButtonBuilder()
                        .setCustomId('create-ticket')
                        .setLabel(updatedPanel.buttonText)
                        .setStyle(ButtonStyle.Primary)
                        .setEmoji(updatedPanel.emoji);

                    const row = new ActionRowBuilder<ButtonBuilder>().addComponents(button);

                    await message.edit({ embeds: [embed], components: [row] });
                    console.log("Discord Sync successful");
                }
            } catch (discordError) {
                console.error("Discord Sync Error:", discordError);
                // We still return 200 because the DB was updated, but the sync failed
            }
        }

        return NextResponse.json(updatedPanel);
    } catch (error: any) {
        console.error(error);
        return NextResponse.json({ error: error.message || "Failed to update panel" }, { status: 500 });
    }
}
