import Chat from "@/components/chat/Chat";

export default function Page() {
  return (
    <main className="mx-auto flex h-dvh max-w-xl flex-col overflow-hidden p-4">
      <p className="mb-3 text-sm text-neutral-500">
        Atelier AI · streaming stylist demo by Tanya Goyal · replies are
        AI-generated
      </p>
      <Chat />
    </main>
  );
}
