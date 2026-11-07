type UseCaseCardProps = {
  title: string;
  description: string;
  image: string;
  alt: string;
  href: string;
};

export function UseCaseCard({ title, description, image, alt, href }: UseCaseCardProps) {
  return (
    <article className="group h-full overflow-hidden rounded-lg border border-line bg-surface transition-all duration-200 hover:-translate-y-1 hover:shadow-[var(--shadow-float)]">
      <div className="overflow-hidden">
        <img
          src={image}
          alt={alt}
          width={640}
          height={480}
          loading="lazy"
          className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
      </div>
      <div className="p-5">
        <h3 className="text-[17px] font-bold tracking-[-0.01em]">{title}</h3>
        <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-soft">{description}</p>
        <a
          href={href}
          className="mt-4 inline-flex min-h-9 items-center gap-1.5 text-[13px] font-bold text-primary transition-colors hover:text-primary-hover"
        >
          Cari studio
          <span aria-hidden="true">→</span>
        </a>
      </div>
    </article>
  );
}
