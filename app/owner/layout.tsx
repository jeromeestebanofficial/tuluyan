import { OwnerNav } from "./owner-nav";

export default function OwnerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="shell owner-workspace">
      <OwnerNav />
      <div className="owner-workspace-content">{children}</div>
    </div>
  );
}
