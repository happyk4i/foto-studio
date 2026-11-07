import { MarketingLayout } from "@/components/templates/marketing-layout";

export default function MarketingRootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <MarketingLayout>{children}</MarketingLayout>;
}
