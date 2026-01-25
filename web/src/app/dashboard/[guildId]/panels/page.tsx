import dbConnect from "@/lib/mongodb";
import Panel from "@/lib/models/Panel";
import Link from "next/link";

async function getPanels(guildId: string) {
    await dbConnect();
    const panels = await Panel.find({ guildId }).lean();
    return JSON.parse(JSON.stringify(panels));
}

export default async function PanelList({ params }: { params: Promise<{ guildId: string }> }) {
    const { guildId } = await params;
    const panels = await getPanels(guildId);

    return (
        <main className="min-h-screen bg-gray-900 text-white p-10">
            <div className="flex justify-between items-center mb-10">
                <h1 className="text-4xl font-bold">Ticket Panels</h1>
                <Link href={`/dashboard/${guildId}`} className="text-gray-400 hover:text-white">Back to Dashboard</Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {panels.map((panel: any) => (
                    <div key={panel._id} className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                        <div className="flex justify-between items-start mb-4">
                            <h2 className="text-xl font-bold">{panel.title}</h2>
                            <span className="text-2xl">{panel.emoji}</span>
                        </div>
                        <p className="text-gray-400 mb-4 h-12 overflow-hidden">{panel.description}</p>
                        <div className="text-sm text-gray-500 mb-4">
                            <p>Channel ID: {panel.channelId}</p>
                            <p>Button: {panel.buttonText}</p>
                        </div>
                        <Link
                            href={`/dashboard/${guildId}/panels/${panel.messageId}`}
                            className="block w-full py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-white text-center font-semibold transition"
                        >
                            Edit Panel
                        </Link>
                    </div>
                ))}

                {panels.length === 0 && (
                    <div className="col-span-full text-center text-gray-500 py-10">
                        No panels found. Create one in Discord using <code className="bg-gray-800 px-2 py-1 rounded">/panel create</code>
                    </div>
                )}
            </div>
        </main>
    );
}
