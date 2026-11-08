import { Outlet } from "react-router-dom";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { useSettings } from "@/hooks/use-settings";

export function PublicLayout() {
  const { settings } = useSettings();

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader phone={settings.phone} />
      <main className="flex-1">
        <Outlet />
      </main>
      <SiteFooter
        studio={{
          name: settings.name,
          city: settings.city,
          phone: settings.phone,
          address: settings.address,
        }}
      />
    </div>
  );
}
