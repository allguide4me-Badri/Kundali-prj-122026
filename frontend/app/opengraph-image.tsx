import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";

export const alt = "Grahaved — Vedic wisdom. A clearer view of your sky.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function SocialImage() {
  const mark = await readFile(path.join(process.cwd(), "public", "brand", "grahaved-mark.png"));
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", background: "#f7f7f2", color: "#234c3e", border: "18px solid #234c3e" }}>
      {/* ImageResponse renders HTML images directly, outside the Next.js page renderer. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`data:image/png;base64,${mark.toString("base64")}`} width={180} height={180} alt="" />
      <div style={{ display: "flex", fontSize: 86, letterSpacing: -3, marginTop: 12 }}>Grahaved</div>
      <div style={{ display: "flex", fontSize: 27, color: "#72816e", marginTop: 20 }}>Vedic wisdom. A clearer view of your sky.</div>
      <div style={{ display: "flex", fontSize: 19, letterSpacing: 5, color: "#a27f45", marginTop: 36 }}>GRAHAVED.COM</div>
    </div>, size,
  );
}
