"use client";

import { ChevronDown } from "lucide-react";
import { ButtonApp } from "@/components/atoms/button-app";
import { Eyebrow } from "@/components/atoms/eyebrow";
import { SectionHeading } from "@/components/atoms/section-heading";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const FAQS = [
  {
    question: "Apakah saya bisa membatalkan booking?",
    answer:
      "Bisa. Pembatalan gratis sampai 48 jam sebelum jadwal sesi. Setelah itu, studio bisa mengenakan biaya administrasi sesuai kebijakan masing-masing, dan jumlahnya selalu ditampilkan sebelum kamu konfirmasi.",
  },
  {
    question: "Bagaimana cara memilih studio yang cocok?",
    answer:
      "Mulai dari jenis sesimu, lalu bandingkan foto, fasilitas, kapasitas ruangan, dan ulasan pelanggan. Setiap studio punya halaman detail dengan contoh hasil foto dan daftar paket.",
  },
  {
    question: "Apakah harga sudah termasuk fotografer?",
    answer:
      "Di halaman setiap paket tertulis jelas apa saja yang termasuk: durasi, fotografer, properti, dan jumlah hasil edit. Paket tanpa fotografer ditandai “self-service” agar tidak ada kejutan.",
  },
  {
    question: "Bagaimana jika jadwal saya berubah?",
    answer:
      "Kamu bisa mengajukan jadwal ulang dari halaman booking, maksimal 24 jam sebelum sesi. Studio akan mengonfirmasi slot baru lewat email dan notifikasi.",
  },
  {
    question: "Apakah studio sudah terverifikasi?",
    answer:
      "Ya. Sebelum tampil, kami memeriksa alamat, fasilitas, dan konsistensi hasil foto. Studio dengan ulasan bermasalah berulang akan ditinjau ulang atau diturunkan dari daftar.",
  },
];

export function FaqAccordion() {
  return (
    <section id="faq" className="section border-t border-line" aria-labelledby="faq-title">
      <div className="wrap grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Eyebrow>FAQ</Eyebrow>
          <SectionHeading id="faq-title" className="mt-3">
            Pertanyaan yang sering ditanyakan
          </SectionHeading>
          <p className="mt-4 max-w-[34ch] text-[14.5px] leading-relaxed text-ink-soft">
            Belum ketemu jawabannya? Tim kami siap membantu lewat email setiap hari kerja, 09.00–18.00
            WIB.
          </p>
          <ButtonApp href="mailto:halo@studioin.id" variant="secondary" size="md" className="mt-5">
            Hubungi tim Studioin
          </ButtonApp>
        </div>

        <Accordion type="single" collapsible defaultValue="faq-0" className="border-y border-line">
          {FAQS.map((f, i) => (
            <AccordionItem key={f.question} value={`faq-${i}`} className="border-line">
              <AccordionTrigger className="py-4 text-left text-[15px] font-bold text-ink hover:no-underline">
                {f.question}
                <ChevronDown className="size-4 shrink-0 text-primary transition-transform duration-200" />
              </AccordionTrigger>
              <AccordionContent className="pr-8 text-[14px] leading-relaxed text-ink-soft">
                {f.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
