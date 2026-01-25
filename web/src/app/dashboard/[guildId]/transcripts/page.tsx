import dbConnect from "@/lib/mongodb";
import Transcript from "@/lib/models/Transcript";
import Link from "next/link";
// import { getServerSession } from "next-auth"; 

async function getTranscripts(guildId: string) {
    await dbConnect();
    // Sort by newest
    const transcripts = await Transcript.find({ guildId }).sort({ createdAt: -1 }).lean();
    return JSON.parse(JSON.stringify(transcripts));
}

export default async function TranscriptList({ params }: { params: Promise<{ guildId: string }> }) {
    const { guildId } = await params;
    const transcripts = await getTranscripts(guildId);

    return (
        <main className="min-h-screen bg-gray-900 text-white p-10">
            <div className="flex justify-between items-center mb-10">
                <h1 className="text-4xl font-bold">Transcripts</h1>
                <Link href={`/dashboard/${guildId}`} className="text-gray-400 hover:text-white">Back to Dashboard</Link>
            </div>

            <div className="bg-gray-800 rounded-xl overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-700">
                        <tr>
                            <th className="p-4">Ticket ID</th>
                            <th className="p-4">Opened By</th>
                            <th className="p-4">Closed By</th>
                            <th className="p-4">Date</th>
                            <th className="p-4">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {transcripts.map((t: any) => (
                            <tr key={t._id} className="border-t border-gray-700 hover:bg-gray-700/50">
                                <td className="p-4">#{t.ticketId || 'N/A'}</td>
                                <td className="p-4">{t.openerId}</td>
                                <td className="p-4">{t.closedBy}</td>
                                <td className="p-4">{new Date(t.createdAt).toLocaleDateString()}</td>
                                <td className="p-4">
                                    <Link href={`/dashboard/${guildId}/transcripts/${t.ticketId}`} className="text-indigo-400 hover:text-indigo-300">
                                        View
                                    </Link>
                                </td>
                            </tr>
                        ))}
                        {transcripts.length === 0 && (
                            <tr>
                                <td colSpan={5} className="p-8 text-center text-gray-400">No transcripts found.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </main>
    );
}
