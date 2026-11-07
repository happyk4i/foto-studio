import { SiteFooter } from "@/components/organisms/site-footer";
import { SiteHeader } from "@/components/organisms/site-header";

export function MarketingLayout({
  children,
  isAuthed = false,
}: {
  children: React.ReactNode;
  isAuthed?: boolean;
}) {
  return (
    <>
      <SiteHeader isAuthed={isAuthed} />
      <main>{children}</main>
      <SiteFooter />
    </>
  );
}
