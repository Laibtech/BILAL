import { Reveal } from "@/components/ui/reveal";

export function PageHeading({
  eyebrow,
  title,
  description,
  dark = false,
}: {
  eyebrow: string;
  title: string;
  description: string;
  dark?: boolean;
}) {
  return (
    <section className={`page-heading${dark ? " page-heading-dark" : ""}`}>
      <div className="container">
        <Reveal>
          <p className="eyebrow">{eyebrow}</p>
          <h1>{title}</h1>
          <p className="page-heading-description">{description}</p>
        </Reveal>
      </div>
    </section>
  );
}
