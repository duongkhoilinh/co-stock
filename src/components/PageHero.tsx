import type { ReactNode } from 'react';

interface PageHeroProps {
  title: string;
  description?: string;
  actions?: ReactNode;
}

export function PageHero({ title, description, actions }: PageHeroProps) {
  return (
    <section className="ql-hero">
      <h1 className="ql-section-title">{title}</h1>
      {description ? <p className="ql-page-intro">{description}</p> : null}
      {actions ? <div className="ql-hero__actions">{actions}</div> : null}
    </section>
  );
}
