type TestimonialCardProps = {
  quote: string;
  name: string;
  role: string;
  initials: string;
};

export function TestimonialCard({ quote, name, role, initials }: TestimonialCardProps) {
  return (
    <figure className="flex h-full flex-col rounded-lg border border-line bg-surface p-6">
      <span aria-hidden="true" className="font-serif text-[32px] leading-none text-primary/35">
        “
      </span>
      <blockquote className="-mt-2 text-[15px] leading-relaxed text-ink">{quote}</blockquote>
      <figcaption className="mt-6 flex items-center gap-3 border-t border-line pt-5">
        <span
          aria-hidden="true"
          className="grid size-10 shrink-0 place-items-center rounded-full bg-surface-muted text-[13px] font-bold text-primary"
        >
          {initials}
        </span>
        <span>
          <span className="block text-[13.5px] font-bold text-ink">{name}</span>
          <span className="block text-[12px] text-ink-soft">{role}</span>
        </span>
      </figcaption>
    </figure>
  );
}
