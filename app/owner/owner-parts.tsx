import { Copy } from "../../components/language";

export function OwnerHeader({ title }: { title: string }) {
  return (
    <div className="owner-heading">
      <h1>
        <Copy text={title} />
      </h1>
    </div>
  );
}
