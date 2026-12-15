import { notFound, redirect } from "next/navigation";

import { auth } from "@/auth";
import { SendMessageForm } from "@/components/send-message-form";
import { ThreadPoller } from "@/components/thread-poller";
import { db } from "@/lib/db";
import { cn } from "@/lib/utils";

export default async function ConversationPage(
  props: PageProps<"/messages/[conversationId]">,
) {
  const { conversationId } = await props.params;
  const session = await auth();
  if (!session?.user) redirect("/login");

  const conversation = await db.conversation.findUnique({
    where: { id: conversationId },
    include: {
      listing: { select: { id: true, title: true } },
      messages: { orderBy: { createdAt: "asc" }, include: { sender: { select: { name: true } } } },
    },
  });
  if (!conversation) notFound();
  if (conversation.buyerId !== session.user.id && conversation.sellerId !== session.user.id) {
    notFound();
  }

  return (
    <div className="mx-auto flex max-w-lg flex-col gap-4">
      <ThreadPoller />
      <h1 className="text-lg font-semibold">{conversation.listing.title}</h1>

      <div className="flex max-h-[60vh] flex-col gap-2 overflow-y-auto">
        {conversation.messages.map((message) => {
          const isMine = message.senderId === session.user.id;
          return (
            <div
              key={message.id}
              className={cn(
                "max-w-[80%] rounded-lg px-3 py-2 text-sm",
                isMine ? "self-end bg-primary text-primary-foreground" : "self-start bg-muted",
              )}
            >
              {message.body}
            </div>
          );
        })}
      </div>

      <SendMessageForm conversationId={conversation.id} />
    </div>
  );
}
