import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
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
          background: "linear-gradient(135deg, #08080A 0%, #17122B 55%, #0B1B15 100%)",
        }}
      >
        <div
          style={{
            fontSize: 20,
            fontWeight: 700,
            color: "#F59E0B",
            letterSpacing: "0.08em",
            marginBottom: -4,
          }}
        >
          LAWATY
        </div>
        <div
          style={{
            fontSize: 60,
            fontWeight: 900,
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
