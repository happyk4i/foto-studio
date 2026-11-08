import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { driveList, hasDriveKey, type DriveFile } from "@/lib/drive";
import { openGallery, pickPhoto, unpickPhoto } from "@/lib/queries";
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
          <span className="grid size-9 place-items-center rounded-full bg-primary text-[14px] font-extrabold text-on-primary">
            M
          </span>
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
  // -1 = tanpa batas unduh
  const [remaining, setRemaining] = useState(
    session.download_limit === 0 ? -1 : session.download_limit - session.picks.length,
  );

  const picked = new Set(session.picks.map((pick) => pick.file_id));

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
    setBusy(true);
    try {
      if (picked.has(fileId)) {
        const left = await unpickPhoto(code, pin, fileId);
        setRemaining(left);
        onSession({ ...session, picks: session.picks.filter((pick) => pick.file_id !== fileId) });
      } else {
        if (remaining === 0) {
          toast.error("Batas unduh sudah tercapai. Batalkan satu pilihan untuk mengganti.");
          return;
        }
        const left = await pickPhoto(code, pin, fileId, fileName);
        setRemaining(left);
        onSession({
          ...session,
          picks: [...session.picks, { file_id: fileId, file_name: fileName, note: null }],
        });
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan pilihan.");
    } finally {
      setBusy(false);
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
            {remaining === 0 && (
              <p className="mt-2 text-[12px] font-semibold text-warning">
                Batas unduh tercapai. Batalkan salah satu pilihan untuk menggantinya.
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
                disabled={!manualName.trim() || busy || remaining === 0}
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
                          className="aspect-square w-full object-cover"
                        />
                      ) : (
                        <span className="grid aspect-square w-full place-items-center bg-surface-muted text-[12px] text-ink-soft">
                          {file.name}
                        </span>
                      )}
                      {active && (
                        <span className="absolute right-1.5 top-1.5 grid size-6 place-items-center rounded-full bg-primary text-[12px] font-extrabold text-on-primary">
                          ✓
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
                <span className="flex shrink-0 items-center gap-3">
                  {hasDriveKey && (
                    <a
                      href={files?.find((file) => file.id === pick.file_id)?.link ?? "#"}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[12px] font-bold text-primary"
                    >
                      Unduh
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => void toggle(pick.file_id, pick.file_name ?? pick.file_id)}
                    className="text-[12px] font-bold text-error"
                  >
                    Batalkan
                  </button>
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>

      <p className="mt-6 text-[12px] text-ink-soft">
        Galeri ini hanya untuk melihat dan memilih. Foto tidak bisa diunduh dari halaman ini.
      </p>
    </div>
  );
}
