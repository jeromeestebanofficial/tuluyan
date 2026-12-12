import { ImageResponse } from "next/og";
import { getPublicListing } from "../../../../src/lib/public-listings";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const listing = await getPublicListing((await params).slug);
  if (!listing) return new Response(null, { status: 404 });

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: 72,
        width: "100%",
        height: "100%",
        background: "#e4eadc",
        color: "#162e24",
      }}
    >
      <span style={{ fontSize: 32 }}>
        Tuluyan{listing.id ? "" : " · Fictional na demo"}
      </span>
      <span style={{ fontSize: 68, marginTop: 28 }}>
        {listing.name.slice(0, 100)}
      </span>
      <span style={{ fontSize: 32, marginTop: 22 }}>
        Brgy. {listing.barangay}, {listing.city}
      </span>
    </div>,
    { width: 1200, height: 630, headers: { "Cache-Control": "no-store" } },
  );
}
