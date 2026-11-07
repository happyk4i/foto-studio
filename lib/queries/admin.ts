import { createClient } from "@/lib/supabase/server";

export type AdminStudio = {
  id: string;
  slug: string;
  name: string;
  city: string;
  status: "draft" | "published" | "archived";
  price_from: number;
  rating_avg: number;
  review_count: number;
  owner: string | null;
};

export type AdminReview = {
  id: string;
  rating: number;
  body: string | null;
  is_published: boolean;
  created_at: string;
  author: string | null;
  studio: string | null;
  studioSlug: string | null;
};

export type PaymentStatus = "unpaid" | "partial" | "paid";

export type AdminBooking = {
  id: string;
  code: string;
  start_at: string;
  end_at: string;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  total_price: number;
  paid: number;
  payment_status: PaymentStatus;
  notes: string | null;
  studio: { name: string; slug: string } | null;
  package: { name: string } | null;
  customer: { name: string; phone: string | null } | null;
};

export type AdminPayment = {
  id: string;
  amount: number;
  method: "transfer" | "qris" | "tunai" | "edc";
  paid_at: string;
  note: string | null;
  bookingCode: string | null;
  studioName: string | null;
  customerName: string | null;
};

function one<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

export function paymentStatus(total: number, paid: number): PaymentStatus {
  if (paid <= 0) return "unpaid";
  if (paid >= total) return "paid";
  return "partial";
}

export async function getAdminContext() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("role,full_name")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.role !== "admin") return null;
  return { user, profile };
}

export async function getMyRole() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  return (data?.role ?? "customer") as "customer" | "partner" | "admin";
}

export async function listAdminStudios(): Promise<AdminStudio[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("studios")
    .select("id,slug,name,city,status,price_from,rating_avg,review_count,owner_id,profiles!studios_owner_id_fkey(full_name)")
    .order("name");

  if (error) throw error;

  return (data ?? []).map((row) => {
    const owner = (row as unknown as { profiles: { full_name: string | null } | { full_name: string | null }[] | null })
      .profiles;
    return {
      id: row.id as string,
      slug: row.slug as string,
      name: row.name as string,
      city: row.city as string,
      status: row.status as AdminStudio["status"],
      price_from: row.price_from as number,
      rating_avg: Number(row.rating_avg),
      review_count: row.review_count as number,
      owner: (Array.isArray(owner) ? owner[0] : owner)?.full_name ?? null,
    };
  });
}

export type AdminPackage = {
  id: string;
  studio_id: string;
  name: string;
  duration_minutes: number;
  price: number;
  is_active: boolean;
};

export async function listAdminPackages(): Promise<AdminPackage[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("packages")
    .select("id,studio_id,name,duration_minutes,price,is_active")
    .order("price", { ascending: true });

  if (error) throw error;
  return (data ?? []) as AdminPackage[];
}

export async function listAdminReviews(): Promise<AdminReview[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("reviews")
    .select("id,rating,body,is_published,created_at,user_id,studios(name,slug),profiles(full_name)")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) throw error;

  return (data ?? []).map((row) => {
    const r = row as unknown as {
      studios: { name: string; slug: string } | { name: string; slug: string }[] | null;
      profiles: { full_name: string | null } | { full_name: string | null }[] | null;
    };
    const studio = Array.isArray(r.studios) ? r.studios[0] : r.studios;
    const profile = Array.isArray(r.profiles) ? r.profiles[0] : r.profiles;
    return {
      id: row.id as string,
      rating: row.rating as number,
      body: row.body as string | null,
      is_published: row.is_published as boolean,
      created_at: row.created_at as string,
      author: profile?.full_name ?? null,
      studio: studio?.name ?? null,
      studioSlug: studio?.slug ?? null,
    };
  });
}

export type AdminInvoice = {
  code: string;
  status: AdminBooking["status"];
  created_at: string;
  start_at: string;
  end_at: string;
  notes: string | null;
  total_price: number;
  paid: number;
  due: number;
  payment_status: PaymentStatus;
  studio: { name: string; city: string; address: string | null } | null;
  packageName: string | null;
  customer: { name: string; phone: string | null } | null;
  payments: { id: string; amount: number; method: AdminPayment["method"]; paid_at: string; note: string | null }[];
};

export async function getAdminInvoice(code: string): Promise<AdminInvoice | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("bookings")
    .select(
      "code,status,created_at,start_at,end_at,notes,total_price,studios(name,city,address),packages(name),profiles(full_name,phone),payments(id,amount,method,paid_at,note)",
    )
    .eq("code", code)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  const row = data as unknown as {
    studios: { name: string; city: string; address: string | null } | { name: string; city: string; address: string | null }[] | null;
    packages: { name: string } | { name: string }[] | null;
    profiles: { full_name: string | null; phone: string | null } | { full_name: string | null; phone: string | null }[] | null;
    payments: { id: string; amount: number; method: AdminPayment["method"]; paid_at: string; note: string | null }[] | null;
  };

  const payments = (row.payments ?? [])
    .slice()
    .sort((a, b) => a.paid_at.localeCompare(b.paid_at));
  const total = data.total_price as number;
  const paid = payments.reduce((sum, item) => sum + item.amount, 0);
  const customer = one(row.profiles);

  return {
    code: data.code as string,
    status: data.status as AdminBooking["status"],
    created_at: data.created_at as string,
    start_at: data.start_at as string,
    end_at: data.end_at as string,
    notes: data.notes as string | null,
    total_price: total,
    paid,
    due: Math.max(0, total - paid),
    payment_status: paymentStatus(total, paid),
    studio: one(row.studios),
    packageName: one(row.packages)?.name ?? null,
    customer: customer ? { name: customer.full_name ?? "Tanpa nama", phone: customer.phone } : null,
    payments,
  };
}

export async function listAdminBookings(): Promise<AdminBooking[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("bookings")
    .select(
      "id,code,start_at,end_at,status,total_price,notes,studios(name,slug),packages(name),profiles(full_name,phone),payments(amount)",
    )
    .order("start_at", { ascending: false })
    .limit(100);

  if (error) throw error;

  return (data ?? []).map((row) => {
    const raw = row as unknown as {
      studios: { name: string; slug: string } | { name: string; slug: string }[] | null;
      packages: { name: string } | { name: string }[] | null;
      profiles:
        | { full_name: string | null; phone: string | null }
        | { full_name: string | null; phone: string | null }[]
        | null;
      payments: { amount: number }[] | null;
    };
    const total = row.total_price as number;
    const paid = (raw.payments ?? []).reduce((sum, item) => sum + item.amount, 0);
    const customer = one(raw.profiles);

    return {
      id: row.id as string,
      code: row.code as string,
      start_at: row.start_at as string,
      end_at: row.end_at as string,
      status: row.status as AdminBooking["status"],
      total_price: total,
      paid,
      payment_status: paymentStatus(total, paid),
      notes: row.notes as string | null,
      studio: one(raw.studios),
      package: one(raw.packages),
      customer: customer ? { name: customer.full_name ?? "Tanpa nama", phone: customer.phone } : null,
    };
  });
}

export async function listAdminPayments(): Promise<AdminPayment[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("payments")
    .select("id,amount,method,paid_at,note,bookings(code,studios(name),profiles(full_name))")
    .order("paid_at", { ascending: false })
    .limit(100);

  if (error) throw error;

  type BookingEmbed = {
    code: string;
    studios: { name: string } | { name: string }[] | null;
    profiles: { full_name: string | null } | { full_name: string | null }[] | null;
  };

  return (data ?? []).map((row) => {
    const booking = one(row.bookings as unknown as BookingEmbed | BookingEmbed[] | null);
    return {
      id: row.id as string,
      amount: row.amount as number,
      method: row.method as AdminPayment["method"],
      paid_at: row.paid_at as string,
      note: row.note as string | null,
      bookingCode: booking?.code ?? null,
      studioName: one(booking?.studios ?? null)?.name ?? null,
      customerName: one(booking?.profiles ?? null)?.full_name ?? null,
    };
  });
}

/** Laporan pendapatan: agregasi dari baris pembayaran, bukan angka manual. */
export async function revenueReport() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("payments")
    .select("amount,method,paid_at,bookings(studio_id,studios(name))")
    .order("paid_at", { ascending: false });

  if (error) throw error;

  type Row = {
    amount: number;
    method: AdminPayment["method"];
    paid_at: string;
    bookings:
      | { studio_id: string; studios: { name: string } | { name: string }[] | null }
      | { studio_id: string; studios: { name: string } | { name: string }[] | null }[]
      | null;
  };

  const byMonth = new Map<string, number>();
  const byStudio = new Map<string, number>();
  const byMethod = new Map<string, number>();
  let total = 0;
  const rows = (data ?? []) as unknown as Row[];

  for (const row of rows) {
    total += row.amount;
    const month = row.paid_at.slice(0, 7);
    byMonth.set(month, (byMonth.get(month) ?? 0) + row.amount);
    byMethod.set(row.method, (byMethod.get(row.method) ?? 0) + row.amount);
    const studioName = one(one(row.bookings)?.studios ?? null)?.name ?? "Tanpa studio";
    byStudio.set(studioName, (byStudio.get(studioName) ?? 0) + row.amount);
  }

  return {
    total,
    count: rows.length,
    months: (() => {
      const now = new Date();
      const slots: { month: string; amount: number }[] = [];
      for (let i = 5; i >= 0; i -= 1) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
        slots.push({ month: key, amount: byMonth.get(key) ?? 0 });
      }
      return slots;
    })(),
    studios: Array.from(byStudio.entries())
      .map(([name, amount]) => ({ name, amount }))
      .sort((a, b) => b.amount - a.amount),
    methods: Array.from(byMethod.entries())
      .map(([method, amount]) => ({ method: method as AdminPayment["method"], amount }))
      .sort((a, b) => b.amount - a.amount),
  };
}

export async function adminStats() {
  const supabase = await createClient();
  const [studios, bookings, reviews, payments] = await Promise.all([
    supabase.from("studios").select("status"),
    supabase.from("bookings").select("status,total_price,start_at"),
    supabase.from("reviews").select("is_published"),
    supabase.from("payments").select("amount,paid_at"),
  ]);

  const s = studios.data ?? [];
  const b = bookings.data ?? [];
  const v = reviews.data ?? [];
  const p = payments.data ?? [];

  const now = new Date();
  const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  return {
    studioTotal: s.length,
    studioPublished: s.filter((x) => x.status === "published").length,
    bookingTotal: b.length,
    bookingPending: b.filter((x) => x.status === "pending").length,
    bookingThisMonth: b.filter((x) => (x.start_at as string).slice(0, 7) === thisMonth).length,
    billed: b
      .filter((x) => x.status !== "cancelled")
      .reduce((sum, x) => sum + ((x.total_price as number) ?? 0), 0),
    revenueTotal: p.reduce((sum, x) => sum + x.amount, 0),
    revenueThisMonth: p
      .filter((x) => (x.paid_at as string).slice(0, 7) === thisMonth)
      .reduce((sum, x) => sum + x.amount, 0),
    reviewTotal: v.length,
    reviewHidden: v.filter((x) => !x.is_published).length,
  };
}
