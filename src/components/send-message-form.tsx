"use client";

import { useActionState, useEffect, useRef } from "react";

import { sendMessage } from "@/lib/actions/messages";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function SendMessageForm({ conversationId }: { conversationId: string }) {
  const [state, formAction, pending] = useActionState(
    sendMessage.bind(null, conversationId),
    undefined,
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!pending && !state?.error) formRef.current?.reset();
  }, [pending, state]);

  return (
    <form ref={formRef} action={formAction} className="flex gap-2">
      <Textarea
        name="body"
        aria-label="Message"
        placeholder="Type a message..."
        required
        rows={2}
      />
      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
      <Button type="submit" disabled={pending}>
        Send
      </Button>
    </form>
  );
}
