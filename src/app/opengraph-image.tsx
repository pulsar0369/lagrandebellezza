import { ImageResponse } from "next/og";

export const alt = "La Grande Bellezza Hair & Beauty — Arese, Milano";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Default social card (typographic) until an OG image is uploaded in Settings. */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", background: "#30251F", color: "#F5F0E8", fontFamily: "serif" }}>
        <div style={{ fontSize: 22, letterSpacing: 10, color: "#C9B393", textTransform: "uppercase" }}>Hair &amp; Beauty · Arese</div>
        <div style={{ fontSize: 92, marginTop: 28 }}>La Grande Bellezza</div>
        <div style={{ fontSize: 40, marginTop: 18, fontStyle: "italic", color: "#C9B393" }}>La bellezza è un&apos;arte.</div>
      </div>
    ),
    size,
  );
}
