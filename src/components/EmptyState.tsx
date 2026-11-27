export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="ql-empty">
      <h2 className="ql-section-title" style={{ fontSize: '1.35rem' }}>
        {title}
      </h2>
      <p className="ql-page-intro" style={{ margin: '0 auto', maxWidth: '28ch' }}>
        {description}
      </p>
    </div>
  );
}
