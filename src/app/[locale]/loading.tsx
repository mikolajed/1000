"use client";
import { LoaderCircle } from "lucide-react";
import { useParams } from "next/navigation";
import { asLocale, messages } from "@/messages";
export default function Loading() {
  const t = messages(asLocale(String(useParams().locale)));
  return (
    <main className="loading-screen" aria-busy="true">
      <LoaderCircle className="spin" aria-hidden="true" size={28} />
      <span role="status">{t.loading}</span>
    </main>
  );
}
