"use client";
import * as React from "react";
import { useSession, signIn } from "next-auth/react";
import Link from "next/link";
import Image from "next/image";

interface Guild {
    id: string;
    name: string;
    icon: string | null;
    permissions: number;
}

export default function Dashboard() {
    const { data: session, status } = useSession();
    const [guilds, setGuilds] = React.useState<Guild[]>([]);
    const [loading, setLoading] = React.useState(true);

    React.useEffect(() => {
        if (status === "unauthenticated") {
            signIn("discord");
        }

        const sessionAny = session as any;
        if (sessionAny?.accessToken) { // Make sure accessToken is available in session
            fetch("https://discord.com/api/users/@me/guilds", {
                headers: {
                    Authorization: `Bearer ${sessionAny.accessToken}`,
                },
            })
                .then((res) => res.json())
                .then((data) => {
                    if (Array.isArray(data)) {
                        // Filter for Manage Guild (0x20) or Administrator (0x8)
                        // (p & 0x20) === 0x20
                        const adminGuilds = data.filter((g: any) => (g.permissions & 0x20) === 0x20);
                        setGuilds(adminGuilds);
                    }
                    setLoading(false);
                })
                .catch(err => {
                    console.error(err);
                    setLoading(false);
                });
        }
    }, [session, status]);

    if (status === "loading" || loading) return <div className="p-10 text-white">Loading...</div>;

    return (
        <main className="min-h-screen bg-gray-900 text-white p-10">
            <h1 className="text-4xl font-bold mb-8">Select a Server</h1>
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {guilds.map((guild) => (
                    <Link href={`/dashboard/${guild.id}`} key={guild.id} className="block p-4 bg-gray-800 rounded-xl hover:bg-gray-700 transition">
                        <div className="flex items-center space-x-4">
                            {guild.icon ? (
                                <Image
                                    src={`https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.png`}
                                    alt={guild.name}
                                    width={64}
                                    height={64}
                                    className="rounded-full"
                                />
                            ) : (
                                <div className="w-16 h-16 bg-gray-600 rounded-full flex items-center justify-center text-2xl font-bold">
                                    {guild.name.charAt(0)}
                                </div>
                            )}
                            <div>
                                <h2 className="font-semibold text-lg">{guild.name}</h2>
                            </div>
                        </div>
                    </Link>
                ))}
            </div>
        </main>
    );
}
