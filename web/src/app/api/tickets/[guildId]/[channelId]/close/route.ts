import { NextRequest, NextResponse } from "next/server";
import { Client, GatewayIntentBits } from "discord.js";
import dbConnect from "@/lib/mongodb";
import Ticket from "@/lib/models/Ticket";

const botToken = process.env.DISCORD_TOKEN;
const discordClient = new Client({ intents: [GatewayIntentBits.Guilds] });

export async function POST(
    req: NextRequest,
    { params }: { params: Promise<{ guildId: string, channelId: string }> }
) {
    try {
        await dbConnect();
        const { channelId } = await params;

        if (!botToken) {
            return NextResponse.json({ error: "Bot token not configured" }, { status: 500 });
        }

        // Close via Discord Client
        await discordClient.login(botToken);
        const channel = await discordClient.channels.fetch(channelId).catch(() => null);

        if (channel) {
            // In a perfect world we would trigger the bot's 'close-ticket' button handler logic
            // But for now, we just delete the channel and update DB.
            // Ideally we should use the bot to generate transcript before deleting.
            // This is a "Force Close" action.
            await channel.delete("Closed via Web Dashboard");
        }

        // Update DB
        await Ticket.findOneAndUpdate(
            { channelId },
            { closed: true, closedBy: "Web Dashboard" }
        );

        discordClient.destroy();

        // Redirect back
        // In Next.js App Router API for form action, we usually redirect
        const referer = req.headers.get('referer');
        return NextResponse.redirect(referer || '/dashboard');

    } catch (error) {
        console.error("Error closing ticket:", error);
        return NextResponse.json({ error: "Failed to close ticket" }, { status: 500 });
    }
}
