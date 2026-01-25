"use client";
import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function EditPanel({ params }: { params: Promise<{ guildId: string, messageId: string }> }) {
    const router = useRouter();
    const [guildId, setGuildId] = React.useState<string>("");
    const [messageId, setMessageId] = React.useState<string>("");

    const [title, setTitle] = React.useState("");
    const [description, setDescription] = React.useState("");
    const [buttonText, setButtonText] = React.useState("");
    const [emoji, setEmoji] = React.useState("");

    const [loading, setLoading] = React.useState(true);
    const [saving, setSaving] = React.useState(false);
    const [error, setError] = React.useState("");

    React.useEffect(() => {
        params.then(p => {
            setGuildId(p.guildId);
            setMessageId(p.messageId);

            fetch(`/api/panels/${p.guildId}/${p.messageId}`)
                .then(res => res.json())
                .then(data => {
                    setTitle(data.title);
                    setDescription(data.description);
                    setButtonText(data.buttonText);
                    setEmoji(data.emoji);
                    setLoading(false);
                })
                .catch(err => {
                    setError("Failed to load panel data");
                    setLoading(false);
                });
        });
    }, [params]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setError("");

        try {
            const res = await fetch(`/api/panels/${guildId}/${messageId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title, description, buttonText, emoji })
            });

            if (res.ok) {
                router.push(`/dashboard/${guildId}/panels`);
                router.refresh();
            } else {
                const data = await res.json();
                setError(data.error || "Failed to update panel");
            }
        } catch (err) {
            setError("Something went wrong");
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="p-10 text-white">Loading...</div>;

    return (
        <main className="min-h-screen bg-gray-900 text-white p-10">
            <div className="max-w-2xl mx-auto">
                <div className="flex justify-between items-center mb-10">
                    <h1 className="text-3xl font-bold">Edit Panel</h1>
                    <Link href={`/dashboard/${guildId}/panels`} className="text-gray-400 hover:text-white">Cancel</Link>
                </div>

                <form onSubmit={handleSubmit} className="bg-gray-800 p-8 rounded-xl space-y-6 border border-gray-700">
                    {error && <div className="bg-red-500/20 text-red-500 p-4 rounded-lg border border-red-500">{error}</div>}

                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2">Panel Title</label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2">Description</label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 h-32 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            required
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">Button Text</label>
                            <input
                                type="text"
                                value={buttonText}
                                onChange={(e) => setButtonText(e.target.value)}
                                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">Button Emoji</label>
                            <input
                                type="text"
                                value={emoji}
                                onChange={(e) => setEmoji(e.target.value)}
                                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={saving}
                        className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 rounded-lg font-bold transition disabled:opacity-50"
                    >
                        {saving ? "Saving Changes..." : "Save and Sync to Discord"}
                    </button>
                </form>
            </div>
        </main>
    );
}
