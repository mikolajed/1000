import { cookies } from "next/headers";
import { redirect } from "next/navigation";
export default async function Home() {
  const locale = (await cookies()).get("scorebook-locale")?.value === "en" ? "en" : "pl";
  redirect(`/${locale}/games`);
}
