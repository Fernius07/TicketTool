"use client";
import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface Question {
    id: string;
    question: string;
    type: 'short' | 'long' | 'select' | 'multiselect';
    options: string[];
    required: boolean;
}

export default function EditPanel({ params }: { params: Promise<{ guildId: string, messageId: string }> }) {
    const router = useRouter();
    const [guildId, setGuildId] = React.useState<string>("");
    const [messageId, setMessageId] = React.useState<string>("");

    // Panel Details
    const [title, setTitle] = React.useState("");
    const [description, setDescription] = React.useState("");
    const [buttonText, setButtonText] = React.useState("");
    const [emoji, setEmoji] = React.useState("");

    // Form Builder
    const [form, setForm] = React.useState<Question[]>([]);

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
                    setForm(data.form || []);
                    setLoading(false);
                })
                .catch(err => {
                    setError("Failed to load panel data");
                    setLoading(false);
                });
        });
    }, [params]);

    const addQuestion = () => {
        const newQ: Question = {
            id: crypto.randomUUID(),
            question: "New Question",
            type: "short",
            options: [],
            required: true
        };
        setForm([...form, newQ]);
    };

    const removeQuestion = (id: string) => {
        setForm(form.filter(q => q.id !== id));
    };

    const updateQuestion = (id: string, field: keyof Question, value: any) => {
        setForm(form.map(q => {
            if (q.id === id) {
                return { ...q, [field]: value };
            }
            return q;
        }));
    };

    const updateOptions = (id: string, optionsStr: string) => {
        const options = optionsStr.split(',').map(s => s.trim()).filter(s => s !== "");
        updateQuestion(id, "options", options);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setError("");

        try {
            const res = await fetch(`/api/panels/${guildId}/${messageId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    title, description, buttonText, emoji,
                    form // Send the form data
                })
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
            <div className="max-w-4xl mx-auto">
                <div className="flex justify-between items-center mb-10">
                    <h1 className="text-3xl font-bold">Edit Panel & Form</h1>
                    <Link href={`/dashboard/${guildId}/panels`} className="text-gray-400 hover:text-white">Cancel</Link>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">
                    {/* Basic Settings */}
                    <div className="bg-gray-800 p-8 rounded-xl space-y-6 border border-gray-700">
                        <h2 className="text-xl font-bold border-b border-gray-700 pb-2">Panel Settings</h2>
                        {error && <div className="bg-red-500/20 text-red-500 p-4 rounded-lg border border-red-500">{error}</div>}

                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">Panel Title</label>
                            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" required />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">Description</label>
                            <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 h-32 focus:outline-none focus:ring-2 focus:ring-indigo-500" required />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-2">Button Text</label>
                                <input type="text" value={buttonText} onChange={(e) => setButtonText(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-2">Button Emoji</label>
                                <input type="text" value={emoji} onChange={(e) => setEmoji(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                            </div>
                        </div>
                    </div>

                    {/* Form Builder */}
                    <div className="bg-gray-800 p-8 rounded-xl space-y-6 border border-gray-700">
                        <div className="flex justify-between items-center border-b border-gray-700 pb-2">
                            <h2 className="text-xl font-bold">Ticket Form Questions</h2>
                            <button type="button" onClick={addQuestion} className="bg-indigo-600 hover:bg-indigo-500 px-4 py-2 rounded text-sm font-bold">
                                + Add Question
                            </button>
                        </div>

                        <div className="space-y-4">
                            {form.map((q, index) => (
                                <div key={q.id} className="bg-gray-700/50 p-4 rounded-lg border border-gray-600">
                                    <div className="flex justify-between items-start mb-4">
                                        <h3 className="font-bold text-gray-300">Question {index + 1}</h3>
                                        <button type="button" onClick={() => removeQuestion(q.id)} className="text-red-400 hover:text-red-300 text-sm">Remove</button>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                        <div className="col-span-2">
                                            <label className="block text-xs text-gray-400 mb-1">Question Text</label>
                                            <input
                                                type="text"
                                                value={q.question}
                                                onChange={(e) => updateQuestion(q.id, "question", e.target.value)}
                                                className="w-full bg-gray-600 border border-gray-500 rounded px-3 py-2 text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs text-gray-400 mb-1">Type</label>
                                            <select
                                                value={q.type}
                                                onChange={(e) => updateQuestion(q.id, "type", e.target.value)}
                                                className="w-full bg-gray-600 border border-gray-500 rounded px-3 py-2 text-sm"
                                            >
                                                <option value="short">Short Text</option>
                                                <option value="long">Long Text</option>
                                                <option value="select">Select Menu</option>
                                                {/* <option value="multiselect">Multi-Select</option> Not supported well in basic select menus yet, keep simple */}
                                            </select>
                                        </div>
                                        <div className="flex items-center">
                                            <input
                                                type="checkbox"
                                                checked={q.required}
                                                onChange={(e) => updateQuestion(q.id, "required", e.target.checked)}
                                                className="w-4 h-4 rounded bg-gray-600 border-gray-500"
                                            />
                                            <label className="ml-2 text-sm text-gray-300">Required</label>
                                        </div>
                                    </div>

                                    {(q.type === 'select' || q.type === 'multiselect') && (
                                        <div>
                                            <label className="block text-xs text-gray-400 mb-1">Options (Comma separated)</label>
                                            <input
                                                type="text"
                                                value={q.options.join(', ')}
                                                onChange={(e) => updateOptions(q.id, e.target.value)}
                                                placeholder="Option 1, Option 2, Option 3"
                                                className="w-full bg-gray-600 border border-gray-500 rounded px-3 py-2 text-sm"
                                            />
                                        </div>
                                    )}
                                </div>
                            ))}
                            {form.length === 0 && (
                                <p className="text-center text-gray-500 py-4">No questions added. Ticket will open immediately.</p>
                            )}
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={saving}
                        className="w-full py-4 bg-green-600 hover:bg-green-500 rounded-lg font-bold text-lg transition disabled:opacity-50"
                    >
                        {saving ? "Saving Changes..." : "Save Configuration"}
                    </button>
                </form>
            </div>
        </main>
    );
}
