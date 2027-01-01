import { ImageResponse } from "next/og";

export const size = {
  width: 192,
  height: 192,
};
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #08080A 0%, #151226 55%, #0B1914 100%)",
          borderRadius: 42,
          border: "4px solid rgba(139, 92, 246, 0.45)",
          position: "relative",
        }}
      >
        <div
          style={{
            fontSize: 22,
            fontWeight: 700,
            color: "#F59E0B",
            letterSpacing: "0.08em",
            marginBottom: -6,
          }}
        >
          LAWATY
        </div>
        <div
          style={{
            fontSize: 64,
            fontWeight: 900,
            background: "linear-gradient(90deg, #A78BFA, #10B981)",
            backgroundClip: "text",
            color: "#FFFFFF",
            lineHeight: 1.05,
          }}
        >
          27
        </div>
      </div>
    ),
    { ...size }
  );
}
