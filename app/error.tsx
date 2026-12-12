"use client";

import { useRouter } from "next/navigation";

export default function AppError({ reset }: { reset: () => void }) {
  const router = useRouter();
  return (
    <div className="shell inner-page">
      <section className="panel section-panel" role="alert">
        <h1>Hindi ma-load ang page</h1>
        <p className="muted mt-2">Pakisubukan ulit mamaya.</p>
        <button
          type="button"
          className="button button-primary mt-4"
          onClick={() => { router.refresh(); reset(); }}
        >
          Subukan ulit
        </button>
      </section>
    </div>
  );
}
