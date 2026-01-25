import dbConnect from "@/lib/mongodb";
import Ticket from "@/lib/models/Ticket";
import GuildConfig from "@/lib/models/GuildConfig";
import Link from "next/link";
// import { getServerSession } from "next-auth"; // If needed check permissions again

async function getStats(guildId: string) {
    await dbConnect();
    const totalTickets = await Ticket.countDocuments({ guildId });
    const openTickets = await Ticket.countDocuments({ guildId, closed: false });
    const closedTickets = await Ticket.countDocuments({ guildId, closed: true });

    // Ensure config exists
    let config = await GuildConfig.findOne({ guildId });
    if (!config) {
        config = await GuildConfig.create({ guildId });
    }

    return { totalTickets, openTickets, closedTickets, config };
}

export default async function GuildDashboard({ params }: { params: Promise<{ guildId: string }> }) {
    const { guildId } = await params;
    const { totalTickets, openTickets, closedTickets } = await getStats(guildId);

    return (
        <main className="min-h-screen bg-gray-900 text-white p-10">
            <div className="flex justify-between items-center mb-10">
                <h1 className="text-4xl font-bold">Dashboard</h1>
                <Link href="/dashboard" className="text-gray-400 hover:text-white">Back to Servers</Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                <div className="bg-gray-800 p-6 rounded-xl">
                    <h3 className="text-xl text-gray-400">Total Tickets</h3>
                    <p className="text-4xl font-bold">{totalTickets}</p>
                </div>
                <div className="bg-green-900/50 p-6 rounded-xl border border-green-700">
                    <h3 className="text-xl text-green-300">Open Tickets</h3>
                    <p className="text-4xl font-bold text-green-400">{openTickets}</p>
                </div>
                <div className="bg-red-900/50 p-6 rounded-xl border border-red-700">
                    <h3 className="text-xl text-red-300">Closed Tickets</h3>
                    <p className="text-4xl font-bold text-red-400">{closedTickets}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Link href={`/dashboard/${guildId}/panels`} className="block p-6 bg-indigo-600 rounded-xl hover:bg-indigo-500 transition">
                    <h2 className="text-2xl font-bold mb-2">Manage Panels</h2>
                    <p>Create and edit ticket panels.</p>
                </Link>
                <Link href={`/dashboard/${guildId}/transcripts`} className="block p-6 bg-gray-700 rounded-xl hover:bg-gray-600 transition">
                    <h2 className="text-2xl font-bold mb-2">Transcripts</h2>
                    <p>View history of closed tickets.</p>
                </Link>
                <Link href={`/dashboard/${guildId}/tickets`} className="block p-6 bg-green-700 rounded-xl hover:bg-green-600 transition">
                    <h2 className="text-2xl font-bold mb-2">Active Tickets</h2>
                    <p>Manage currently open tickets.</p>
                </Link>
            </div>
        </main>
    );
}
