"use client";
import { useState } from "react";

export default function Status() {
  const [result, setResult] = useState<{ message?: string; date?: string; error?: string }>({});

  async function check(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const res = await fetch("/api/status", { method: "POST", body: JSON.stringify(data) });
    setResult(await res.json());
  }

  return (
    <main>
      <h1>Where is my order?</h1>
      <form onSubmit={check}>
        <input name="reference" placeholder="Order reference" required />
        <input name="email" type="email" placeholder="Email" required />
        <button>Check status</button>
      </form>
      <p>{result.error ?? result.message}</p>
      <p>{result.date}</p>
    </main>
  );
}
