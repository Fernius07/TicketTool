import dbConnect from "@/lib/mongodb";
import Transcript from "@/lib/models/Transcript";
import Link from "next/link";
import Image from "next/image";

async function getTranscript(ticketId: string, guildId: string) {
    await dbConnect();
    const transcript = await Transcript.findOne({ ticketId, guildId }).lean();
    if (!transcript) return null;
    return JSON.parse(JSON.stringify(transcript));
}

export default async function TranscriptDetail({ params }: { params: Promise<{ guildId: string, ticketId: string }> }) {
    const { guildId, ticketId } = await params;
    const transcript = await getTranscript(ticketId, guildId);

    if (!transcript) {
        return <div className="p-10 text-white">Transcript not found.</div>;
    }

    return (
        <main className="min-h-screen bg-gray-900 text-white p-10">
            <div className="flex justify-between items-center mb-10">
                <h1 className="text-3xl font-bold">Ticket #{transcript.ticketId}</h1>
                <Link href={`/dashboard/${guildId}/transcripts`} className="text-gray-400 hover:text-white">Back to List</Link>
            </div>

            <div className="bg-gray-800 rounded-xl p-6 space-y-4 max-w-4xl mx-auto">
                <div className="border-b border-gray-700 pb-4 mb-4">
                    <p><span className="text-gray-400">Channel:</span> {transcript.channelName}</p>
                    <p><span className="text-gray-400">Opened By ID:</span> {transcript.openerId}</p>
                    <p><span className="text-gray-400">Closed By ID:</span> {transcript.closedBy}</p>
                </div>

                <div className="space-y-6">
                    {transcript.messages.map((msg: any, i: number) => (
                        <div key={i} className="flex space-x-4">
                            <div className="flex-shrink-0">
                                <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center font-bold">
                                    {msg.authorName ? msg.authorName.charAt(0) : '?'}
                                </div>
                            </div>
                            <div>
                                <div className="flex items-baseline space-x-2">
                                    <span className="font-bold text-indigo-300">{msg.authorName}</span>
                                    <span className="text-xs text-gray-500">{new Date(msg.timestamp).toLocaleString()}</span>
                                </div>
                                <p className="text-gray-200 mt-1 whitespace-pre-wrap">{msg.content}</p>
                                {msg.attachments && msg.attachments.length > 0 && (
                                    <div className="mt-2 text-sm text-blue-400">
                                        {msg.attachments.map((url: string, idx: number) => (
                                            <a key={idx} href={url} target="_blank" rel="noopener noreferrer" className="block underline">Attachment {idx + 1}</a>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </main>
    );
}
