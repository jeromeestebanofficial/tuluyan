import { ImageResponse } from "next/og";

export function GET() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        padding: 80,
        color: "#fffdf2",
        background: "#183e33",
      }}
    >
      <span style={{ fontSize: 38 }}>Tuluyan</span>
      <span style={{ fontSize: 78, marginTop: 26 }}>
        Find your next tuluyan.
      </span>
      <span style={{ fontSize: 38, marginTop: 24, color: "#f2d393" }}>
        Bedspaces in Cabanatuan, Nueva Ecija
      </span>
    </div>,
    { width: 1200, height: 630 },
  );
}
