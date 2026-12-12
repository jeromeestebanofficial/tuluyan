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
        Bedspace malapit sa school
      </span>
      <span style={{ fontSize: 38, marginTop: 24, color: "#d7e9dd" }}>
        Sa buong Pilipinas
      </span>
    </div>,
    { width: 1200, height: 630 },
  );
}
