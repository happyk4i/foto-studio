import { Eyebrow } from "@/components/atoms/eyebrow";
import { SectionHeading } from "@/components/atoms/section-heading";
import { UseCaseCard } from "@/components/molecules/use-case-card";
import { IMG, photo } from "@/lib/media";

const USE_CASES = [
  {
    title: "Prewedding",
    description: "Rayakan cerita kalian sebelum hari besar.",
    image: photo(IMG.prewedding, 640),
    alt: "Pasangan pengantin berjalan di antara tamu undangan",
  },
  {
    title: "Wisuda",
    description: "Abadikan pencapaian yang sudah diperjuangkan.",
    image: photo(IMG.graduation, 640),
    alt: "Wisudawan melempar toga ke udara saat matahari terbenam",
  },
  {
    title: "Keluarga",
    description: "Simpan momen hangat bersama orang tersayang.",
    image: photo(IMG.family, 640),
    alt: "Ayah menggendong anak dalam sesi foto keluarga",
  },
  {
    title: "Produk & Brand",
    description: "Tampilkan karya dengan visual yang lebih kuat.",
    image: photo(IMG.product, 640),
    alt: "Gelas minuman dipotret di latar coral untuk katalog produk",
  },
];

export function UseCaseGrid() {
  return (
    <section className="section" aria-labelledby="usecase-title">
      <div className="wrap">
        <div className="max-w-[52ch]">
          <Eyebrow>Untuk momen apa pun</Eyebrow>
          <SectionHeading id="usecase-title" className="mt-3">
            Satu tempat untuk berbagai cerita.
          </SectionHeading>
        </div>

        <ul className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {USE_CASES.map((u) => (
            <li key={u.title}>
              <UseCaseCard {...u} href={`/studio?tipe=${encodeURIComponent(u.title)}`} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
