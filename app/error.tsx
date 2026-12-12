"use client";

export default function AppError({ reset }: { reset: () => void }) {
  return (
    <div className="shell inner-page">
      <section className="panel section-panel">
        <h1>Hindi ma-load ang page</h1>
        <p className="muted mt-2">Pakisubukan ulit mamaya.</p>
        <button
          type="button"
          className="button button-primary mt-4"
          onClick={reset}
        >
          Subukan ulit
        </button>
      </section>
    </div>
  );
}
