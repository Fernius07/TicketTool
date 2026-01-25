import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 bg-gray-900 text-white">
      <h1 className="text-6xl font-bold mb-8">TicketTool</h1>
      <p className="text-xl mb-12">The ultimate Discord Support Ticket System</p>

      <Link href="/dashboard" className="px-8 py-4 bg-indigo-600 rounded-lg text-xl font-semibold hover:bg-indigo-500 transition">
        Get Started
      </Link>
    </main>
  );
}
