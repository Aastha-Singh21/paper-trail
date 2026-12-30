"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Actions(props: { reference: string; stage: string; onHold: boolean }) {
  const [who, setWho] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  async function send(action: string) {
    const res = await fetch(`/api/orders/${props.reference}`, {
      method: "POST",
      body: JSON.stringify({ action, who, reason, stage: props.stage, onHold: props.onHold }),
    });
    setError(res.ok ? "" : (await res.json()).error);
    if (res.ok) {
      setReason("");
      router.refresh();
    }
  }

  return (
    <div>
      <form onSubmit={(e) => e.preventDefault()}>
        <input placeholder="Your name" value={who} onChange={(e) => setWho(e.target.value)} />
        {props.onHold ? (
          <button onClick={() => send("resume")}>Take off hold</button>
        ) : (
          <>
            <button onClick={() => send("next")}>Move to next stage</button>
            <input placeholder="Hold reason" value={reason} onChange={(e) => setReason(e.target.value)} />
            <button onClick={() => send("hold")}>Put on hold</button>
          </>
        )}
      </form>
      <p role="alert">{error}</p>
    </div>
  );
}
