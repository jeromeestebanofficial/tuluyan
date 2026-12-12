"use client";

import { Copy } from "../components/language";
import { useRouter } from "next/navigation";

export default function AppError({ reset }: { reset: () => void }) {
  const router = useRouter();
  return (
    <div className="shell inner-page">
      <section className="panel section-panel" role="alert">
        <h1>
          <Copy text={"Hindi ma-load ang page"} />
        </h1>
        <p className="muted mt-2">
          <Copy text={"Pakisubukan ulit mamaya."} />
        </p>
        <button
          type="button"
          className="button button-primary mt-4"
          onClick={() => {
            router.refresh();
            reset();
          }}
        >
          <Copy text={"Subukan ulit"} />
        </button>
      </section>
    </div>
  );
}
