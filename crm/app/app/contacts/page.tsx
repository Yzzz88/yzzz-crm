import { loadAuthUser } from "@/lib/auth/server";
import type { Metadata } from "next";
import { ContactsListClient } from "./_client";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const user = await loadAuthUser();
  return { title: user?.idioma === "zh-CN" ? "联系人" : "Contatos" };
}

export default function ContactsPage() {
  return <ContactsListClient />;
}
