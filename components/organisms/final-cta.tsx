import { ButtonApp } from "@/components/atoms/button-app";
import { SectionHeading } from "@/components/atoms/section-heading";
import { IMG, photo } from "@/lib/media";

export function FinalCta() {
  return (
    <section className="section pt-0" aria-labelledby="cta-title">
      <div className="wrap">
        <div className="relative overflow-hidden rounded-xl">
          <img
            src={photo(IMG.sunset, 1600)}
            alt="Siluet orang menikmati matahari terbenam di tepi air"
            width={1600}
            height={900}
            loading="lazy"
            className="absolute inset-0 size-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-background via-background/88 to-background/25"
          />
          <div className="relative px-6 py-14 md:px-12 md:py-20 lg:px-16 lg:py-24">
            <div className="max-w-[30ch]">
              <SectionHeading id="cta-title" size="lg">
                Sudah tahu momen apa yang ingin kamu abadikan?
              </SectionHeading>
              <p className="mt-4 max-w-[38ch] text-[15px] leading-relaxed text-ink-soft">
                Mulai dari studio yang tepat, lalu biarkan sisanya terasa lebih mudah.
              </p>
              <ButtonApp href="/studio" size="lg" className="mt-7">
                Cari Studio Sekarang
                <span aria-hidden="true">→</span>
              </ButtonApp>
              <p className="mt-3 text-[12.5px] text-ink-soft">
                Gratis untuk mencari dan membandingkan. Pembayaran hanya saat booking.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
