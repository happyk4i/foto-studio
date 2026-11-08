import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { driveList, hasDriveKey, type DriveFile } from "@/lib/drive";
import { downloadPhoto, openGallery, pickPhoto, unpickPhoto } from "@/lib/queries";
import { type GallerySession } from "@/lib/types";

export function SeleksiPage() {
  const { kode = "" } = useParams();
  const code = kode.toUpperCase();

  const [pin, setPin] = useState("");
  const [session, setSession] = useState<GallerySession | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function unlock(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const found = await openGallery(code, pin);
      if (!found) {
        setMessage("Kode atau PIN salah.");
        return;
      }
      setSession(found);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Gagal membuka galeri.");
    } finally {
      setLoading(false);
    }
  }

  if (!session) {
    return (
      <div className="grid min-h-dvh place-items-center px-5">
        <div className="w-full max-w-[380px]">
          <img src="/logo-mark.png" alt="Mutu Studio" width={40} height={37} className="size-10 object-contain" />
          <h1 className="mt-4 text-[21px] font-extrabold tracking-[-0.02em] text-ink">Galeri seleksi foto</h1>
          <p className="mt-1 text-[13.5px] text-ink-soft">
            Masukkan PIN dari studio untuk melihat dan memilih foto Anda.
          </p>

          <form onSubmit={unlock} className="mt-5 space-y-3">
            <label className="block">
              <span className="text-[12.5px] font-bold text-ink">Kode galeri</span>
              <input
                value={code}
                readOnly
                className="mt-1 min-h-11 w-full rounded-[var(--radius-md)] border border-line bg-surface-muted/60 px-3 font-mono text-[14px] text-ink"
              />
            </label>
            <label className="block">
              <span className="text-[12.5px] font-bold text-ink">PIN</span>
              <input
                value={pin}
                onChange={(event) => setPin(event.target.value)}
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                required
                className="mt-1 min-h-11 w-full rounded-[var(--radius-md)] border border-line bg-surface px-3 text-[16px] tracking-[0.3em] text-ink"
              />
            </label>

            <Button type="submit" block size="lg" disabled={loading}>
              {loading ? "Membuka…" : "Buka galeri"}
            </Button>
          </form>

          {message && <p className="mt-3 text-[13px] text-error">{message}</p>}
        </div>
      </div>
    );
  }

  return <Gallery code={code} pin={pin} session={session} onSession={setSession} />;
}

function Gallery({
  code,
  pin,
  session,
  onSession,
}: {
  code: string;
  pin: string;
  session: GallerySession;
  onSession: (next: GallerySession) => void;
}) {
  const [files, setFiles] = useState<DriveFile[] | null>(null);
  const [driveError, setDriveError] = useState("");
  const [manualName, setManualName] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState<{ id: string; name: string } | null>(null);

  const picked = new Set(session.picks.map((pick) => pick.file_id));
  const locked = new Set(session.picks.filter((pick) => pick.downloaded_at).map((pick) => pick.file_id));
  const downloadedCount = session.picks.filter((pick) => pick.downloaded_at).length;
  // Ada foto yang sudah diunduh → daftar pilihan dibekukan (tidak bisa pilih/batalkan lain).
  const frozen = downloadedCount > 0;
  // -1 = tanpa batas unduh
  const remaining = session.download_limit === 0 ? -1 : session.download_limit - downloadedCount;
  const canPickMore = session.download_limit === 0 || session.picks.length < session.download_limit;

  useEffect(() => {
    if (!hasDriveKey) return;
    let alive = true;
    void driveList(session.drive_folder_id).then((result) => {
      if (!alive) return;
      if (result.error) setDriveError(result.error);
      setFiles(result.files);
    });
    return () => {
      alive = false;
    };
  }, [session.drive_folder_id]);

  async function toggle(fileId: string, fileName: string) {
    if (busy) return;

    if (locked.has(fileId)) {
      void reopen(fileId);
      return;
    }
    if (frozen) {
      toast.error("Pilihan sudah dibekukan karena ada foto yang diunduh. Hubungi studio bila perlu diubah.");
      return;
    }

    setBusy(true);
    try {
      if (picked.has(fileId)) {
        await unpickPhoto(code, pin, fileId);
        onSession({ ...session, picks: session.picks.filter((pick) => pick.file_id !== fileId) });
      } else {
        if (!canPickMore) {
          toast.error(`Batas ${session.download_limit} foto sudah dipakai.`);
          return;
        }
        await pickPhoto(code, pin, fileId, fileName);
        onSession({
          ...session,
          picks: [...session.picks, { file_id: fileId, file_name: fileName, note: null, downloaded_at: null }],
        });
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan pilihan.");
    } finally {
      setBusy(false);
    }
  }

  /** Buka/unduh ulang foto yang sudah tercatat (tidak menambah hitungan). */
  async function reopen(fileId: string) {
    const link = files?.find((file) => file.id === fileId)?.link ?? embed;
    const win = window.open("", "_blank");
    try {
      await downloadPhoto(code, pin, fileId);
      if (win) win.location.href = link;
    } catch (error) {
      win?.close();
      toast.error(error instanceof Error ? error.message : "Gagal membuka file.");
    }
  }

  async function commitDownload(target: { id: string; name: string }) {
    const link = files?.find((file) => file.id === target.id)?.link ?? embed;
    const win = window.open("", "_blank");
    setBusy(true);
    try {
      await downloadPhoto(code, pin, target.id);
      onSession({
        ...session,
        picks: session.picks.map((pick) =>
          pick.file_id === target.id ? { ...pick, downloaded_at: new Date().toISOString() } : pick,
        ),
      });
      toast.success("Tercatat diunduh. Pilihan ini terkunci.");
      if (win) win.location.href = link;
    } catch (error) {
      win?.close();
      toast.error(error instanceof Error ? error.message : "Gagal mencatat unduhan.");
    } finally {
      setBusy(false);
      setConfirming(null);
    }
  }

  const embed = `https://drive.google.com/embeddedfolderview?id=${session.drive_folder_id}#grid`;

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Badge intent="primary">{code}</Badge>
          <h1 className="mt-2 text-[22px] font-extrabold tracking-[-0.02em] text-ink">{session.title}</h1>
          <p className="text-[13px] text-ink-soft">
            {session.download_limit === 0
              ? "Unduh tanpa batas"
              : `Batas unduh ${session.download_limit} foto · sisa ${Math.max(0, remaining)}`}
            {session.expires_on ? ` · akses sampai ${session.expires_on}` : ""}
          </p>
          <p className="mt-1 text-[12px] font-semibold text-warning">
            Setelah ada foto diunduh, daftar pilihan dibekukan (tidak bisa pilih/batalkan foto lain).
            Foto yang sama tetap bisa dibuka atau diunduh lagi kapan saja.
          </p>
        </div>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => {
            void navigator.clipboard.writeText(
              session.picks.map((pick) => pick.file_name ?? pick.file_id).join("\n"),
            );
            toast.success("Daftar pilihan disalin.");
          }}
          disabled={session.picks.length === 0}
        >
          Salin daftar pilihan
        </Button>
      </div>

      {(!hasDriveKey || driveError) && (
        <div className="mt-4">
          <div className="overflow-hidden rounded-[var(--radius-lg)] border border-line bg-surface">
            <iframe
              title={session.title}
              src={embed}
              className="h-[520px] w-full border-0"
              loading="lazy"
            />
          </div>
          <div className="mt-3 rounded-[var(--radius-md)] border border-line bg-surface p-3">
            {driveError && (
              <p className="mb-2 text-[12px] text-ink-soft">
                Folder tidak bisa dibaca otomatis ({driveError}). Lihat lewat Drive di atas, lalu tulis
                nama file pilihan Anda.
              </p>
            )}
            <p className="text-[12.5px] font-bold text-ink">Tambahkan foto pilihan</p>
            <p className="text-[12px] text-ink-soft">
              Tulis nama file persis seperti di Drive (contoh: DSC_0142.JPG), lalu tekan Tambah.
            </p>
            {frozen && (
              <p className="mt-2 text-[12px] font-semibold text-warning">
                Pilihan dibekukan karena sudah ada foto yang diunduh.
              </p>
            )}
            {!canPickMore && !frozen && (
              <p className="mt-2 text-[12px] font-semibold text-warning">
                Batas {session.download_limit} foto sudah terpakai.
              </p>
            )}
            <div className="mt-2 flex flex-wrap gap-2">
              <input
                value={manualName}
                onChange={(event) => setManualName(event.target.value)}
                placeholder="DSC_0142.JPG"
                className="min-h-10 flex-1 rounded-[var(--radius-md)] border border-line bg-surface px-3 text-[13.5px] text-ink"
              />
              <Button
                size="sm"
                disabled={!manualName.trim() || busy || !canPickMore || frozen}
                onClick={() => {
                  const name = manualName.trim();
                  void toggle(name, name);
                  setManualName("");
                }}
              >
                Tambah
              </Button>
            </div>
          </div>
        </div>
      )}

      {hasDriveKey && !driveError && (
        <div className="mt-4">
          {files === null ? (
            <p className="text-[13px] text-ink-soft">Memuat foto…</p>
          ) : files.length === 0 ? (
            <p className="rounded-lg border border-dashed border-line bg-surface/60 p-6 text-[13px] text-ink-soft">
              Folder belum berisi foto.
            </p>
          ) : (
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
              {files.map((file) => {
                const active = picked.has(file.id);
                return (
                  <li key={file.id}>
                    <button
                      type="button"
                      onClick={() => void toggle(file.id, file.name)}
                      aria-pressed={active}
                      className={`relative block w-full overflow-hidden rounded-[var(--radius-md)] border-2 transition-colors ${
                        active ? "border-primary" : "border-transparent hover:border-line"
                      }`}
                    >
                      {file.thumbnail ? (
                        <img
                          src={file.thumbnail}
                          alt={file.name}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          onError={(event) => {
                            const img = event.currentTarget;
                            if (img.dataset.retry) return;
                            img.dataset.retry = "1";
                            img.src = `https://drive.google.com/thumbnail?id=${file.id}&sz=w600`;
                          }}
                          className="aspect-square w-full object-cover"
                        />
                      ) : (
                        <span className="grid aspect-square w-full place-items-center bg-surface-muted text-[12px] text-ink-soft">
                          {file.name}
                        </span>
                      )}
                      {active && (
                        <span className="absolute right-1.5 top-1.5 grid size-6 place-items-center rounded-full bg-primary text-[12px] font-extrabold text-on-primary">
                          {locked.has(file.id) ? "🔒" : "✓"}
                        </span>
                      )}
                      <span className="absolute inset-x-0 bottom-0 truncate bg-ink/60 px-2 py-1 text-left text-[10.5px] text-white">
                        {file.name}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}

      <section className="mt-6" aria-labelledby="pilihan">
        <h2 id="pilihan" className="text-[15px] font-bold text-ink">
          Foto pilihan Anda ({session.picks.length}
          {session.download_limit === 0 ? "" : `/${session.download_limit}`})
        </h2>
        {session.picks.length === 0 ? (
          <p className="mt-2 text-[13px] text-ink-soft">Belum ada foto dipilih.</p>
        ) : (
          <ol className="mt-2 space-y-1.5 text-[13px]">
            {session.picks.map((pick, index) => (
              <li
                key={pick.file_id}
                className="flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-line bg-surface px-3 py-2"
              >
                <span className="text-ink">
                  {index + 1}. {pick.file_name ?? pick.file_id}
                </span>
                <span className="flex shrink-0 items-center gap-2">
                  {pick.downloaded_at ? (
                    <span className="flex items-center gap-2">
                      <Badge intent="success" size="sm">
                        sudah diunduh
                      </Badge>
                      <button
                        type="button"
                        onClick={() => void reopen(pick.file_id)}
                        className="min-h-8 rounded-full border border-line px-3 text-[12px] font-bold text-ink"
                      >
                        Unduh lagi
                      </button>
                    </span>
                  ) : frozen ? (
                    <span className="text-[12px] font-semibold text-ink-soft">dibekukan</span>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirming({
                            id: pick.file_id,
                            name: pick.file_name ?? pick.file_id,
                          })
                        }
                        className="min-h-8 rounded-full bg-primary px-3 text-[12px] font-bold text-on-primary"
                      >
                        Unduh
                      </button>
                      <button
                        type="button"
                        onClick={() => void toggle(pick.file_id, pick.file_name ?? pick.file_id)}
                        className="text-[12px] font-bold text-error"
                      >
                        Batalkan
                      </button>
                    </>
                  )}
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>

      <p className="mt-6 text-[12px] text-ink-soft">
        Foto diambil dari folder Google Drive studio (hanya lihat). Setelah ada foto diunduh,
        daftar pilihan dibekukan — tetapi foto yang sama tetap bisa dibuka atau diunduh lagi.
        Hubungi studio bila perlu mengganti pilihan.
      </p>

      {confirming && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-ink/50 p-4">
          <div className="w-full max-w-[400px] rounded-[var(--radius-lg)] border border-line bg-surface p-5">
            <h2 className="text-[16px] font-bold text-ink">Unduh foto ini?</h2>
            <p className="mt-1 text-[13px] text-ink-soft">{confirming.name}</p>
            <div className="mt-3 rounded-[var(--radius-md)] bg-warning/12 p-3 text-[12.5px] text-ink">
              Setelah Anda klik <strong>Ya, unduh</strong>, foto ini tercatat sebagai diunduh dan{" "}
              <strong>tidak bisa dibatalkan atau diganti</strong>
              {session.download_limit > 0
                ? ` — sisa kuota unduh Anda menjadi ${Math.max(0, remaining - 1)} dari ${session.download_limit}.`
                : "."}
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => setConfirming(null)} disabled={busy}>
                Batal
              </Button>
              <Button size="sm" disabled={busy} onClick={() => void commitDownload(confirming)}>
                {busy ? "Memproses…" : "Ya, unduh & kunci"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
