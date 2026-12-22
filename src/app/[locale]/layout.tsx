import { notFound } from "next/navigation";
import { LocaleDocument } from "@/components/common";
import { asLocale } from "@/messages";
export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!["pl", "en"].includes(locale)) notFound();
  return (
    <>
      <LocaleDocument locale={asLocale(locale)} />
      {children}
    </>
  );
}
