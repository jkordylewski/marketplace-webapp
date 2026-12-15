import Link from "next/link";
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { Card, CardContent } from "@/components/ui/card";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/format";

export default async function MessagesInboxPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const conversations = await db.conversation.findMany({
    where: { OR: [{ buyerId: session.user.id }, { sellerId: session.user.id }] },
    include: {
      listing: { select: { id: true, title: true, priceCents: true } },
      buyer: { select: { id: true, name: true } },
      seller: { select: { id: true, name: true } },
      messages: { orderBy: { createdAt: "desc" }, take: 1 },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold">Messages</h1>
      {conversations.length === 0 ? (
        <p className="text-muted-foreground">No conversations yet.</p>
      ) : (
        <div className="flex flex-col gap-2">
          {conversations.map((conversation) => {
            const otherPerson =
              conversation.buyerId === session.user.id
                ? conversation.seller
                : conversation.buyer;
            const lastMessage = conversation.messages[0];

            return (
              <Link key={conversation.id} href={`/messages/${conversation.id}`}>
                <Card>
                  <CardContent className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">
                        {conversation.listing.title} —{" "}
                        {formatPrice(conversation.listing.priceCents)}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        with {otherPerson.name}
                      </p>
                    </div>
                    {lastMessage && (
                      <p className="max-w-xs truncate text-sm text-muted-foreground">
                        {lastMessage.body}
                      </p>
                    )}
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
