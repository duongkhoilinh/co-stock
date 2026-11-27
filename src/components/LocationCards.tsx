import type { LocationSummary } from '../types/inventory';

export function LocationCards({ locations }: { locations: LocationSummary[] }) {
  return (
    <div className="ql-loc-rail">
      {locations.map((location) => (
        <article key={location.id} className="ql-loc">
          <p className="ql-loc__count">{location.itemCount} món</p>
          <h3 className="ql-loc__title">{location.label}</h3>
          <p className="ql-loc__desc">{location.description}</p>
        </article>
      ))}
    </div>
  );
}
