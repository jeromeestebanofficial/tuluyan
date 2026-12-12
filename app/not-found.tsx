import { Copy } from "../components/language";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="shell inner-page">
      <section className="panel section-panel">
        <h1>
          <Copy text={"Hindi makita ang page"} />
        </h1>
        <p className="muted mt-2">
          <Copy
            text={"Maaaring nagbago ang link o hindi na available ang listing."}
          />
        </p>
        <Link href="/" className="button button-primary mt-4">
          <Copy text={"Balik sa search"} />
        </Link>
      </section>
    </div>
  );
}
