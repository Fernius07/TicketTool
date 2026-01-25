import dbConnect from "@/lib/mongodb";
import Ticket from "@/lib/models/Ticket";
import Link from "next/link";

async function getActiveTickets(guildId: string) {
    await dbConnect();
    const tickets = await Ticket.find({ guildId, closed: false }).sort({ createdAt: -1 }).lean();
    return JSON.parse(JSON.stringify(tickets));
}

export default async function ActiveTickets({ params }: { params: Promise<{ guildId: string }> }) {
    const { guildId } = await params;
    const tickets = await getActiveTickets(guildId);

    return (
        <main className="min-h-screen bg-gray-900 text-white p-10">
            <div className="flex justify-between items-center mb-10">
                <h1 className="text-4xl font-bold">Active Tickets</h1>
                <Link href={`/dashboard/${guildId}`} className="text-gray-400 hover:text-white">Back to Dashboard</Link>
            </div>

            <div className="bg-gray-800 rounded-xl overflow-hidden shadow-lg border border-gray-700">
                <table className="w-full text-left">
                    <thead className="bg-gray-700/50">
                        <tr>
                            <th className="p-4">Ticket</th>
                            <th className="p-4">Created By</th>
                            <th className="p-4">Claimed By</th>
                            <th className="p-4">Created At</th>
                            <th className="p-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {tickets.map((t: any) => (
                            <tr key={t._id} className="border-t border-gray-700 hover:bg-gray-700/30 transition">
                                <td className="p-4 font-mono text-indigo-300"><span className="text-gray-500">#</span>{t.ticketId || 'N/A'}</td>
                                <td className="p-4"><span className="bg-gray-700 px-2 py-1 rounded text-sm">{t.starterId}</span></td>
                                <td className="p-4">
                                    {t.claimedBy ? (
                                        <span className="text-green-400 font-semibold flex items-center gap-1">
                                            <span className="w-2 h-2 bg-green-500 rounded-full"></span> {t.claimedBy}
                                        </span>
                                    ) : (
                                        <span className="text-gray-500 italic">Unclaimed</span>
                                    )}
                                </td>
                                <td className="p-4 text-gray-400 text-sm">{new Date(t.createdAt).toLocaleDateString()} {new Date(t.createdAt).toLocaleTimeString()}</td>
                                <td className="p-4 text-right">
                                    <form action={`/api/tickets/${guildId}/${t.channelId}/close`} method="POST">
                                        <button type="submit" className="bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/50 px-4 py-2 rounded-lg text-sm font-semibold transition">
                                            Close Ticket
                                        </button>
                                    </form>
                                </td>
                            </tr>
                        ))}
                        {tickets.length === 0 && (
                            <tr>
                                <td colSpan={5} className="p-12 text-center text-gray-500">
                                    <div className="text-2xl mb-2">🎉</div>
                                    <p>No active tickets found. Good job!</p>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </main>
    );
}
