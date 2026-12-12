import { Copy } from "../components/language";

export default function Loading() {
  return (
    <div className="shell inner-page" role="status" aria-busy="true">
      <p className="sr-only">
        <Copy text="Sandali, nilo-load ang page…" />
      </p>
      <div className="listing-grid" aria-hidden="true">
        {[0, 1, 2].map((item) => (
          <div className="skeleton-item skeleton-block" key={item} />
        ))}
      </div>
    </div>
  );
}
