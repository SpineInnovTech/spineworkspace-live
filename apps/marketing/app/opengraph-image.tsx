import { ImageResponse } from "next/og";

export const alt = "SpineWorkspace — Humans govern the business. AI helps the work.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          overflow: "hidden",
          padding: "70px 76px",
          color: "#032D60",
          background: "linear-gradient(145deg, #FFFFFF 0%, #F7FBFF 52%, #EAF4FF 100%)",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            opacity: 0.34,
            backgroundImage:
              "linear-gradient(rgba(1,118,211,.10) 1px, transparent 1px), linear-gradient(90deg, rgba(1,118,211,.10) 1px, transparent 1px)",
            backgroundSize: "52px 52px",
            maskImage: "linear-gradient(to bottom right, black, transparent 72%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: "-120px",
            top: "-160px",
            width: "520px",
            height: "520px",
            display: "flex",
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(1,118,211,.24), rgba(1,118,211,0) 68%)",
          }}
        />

        <div style={{ display: "flex", alignItems: "center", gap: "18px", fontSize: 26, fontWeight: 700 }}>
          <div
            style={{
              width: 50,
              height: 34,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 10,
              color: "white",
              background: "#0176D3",
              boxShadow: "0 10px 28px rgba(1,118,211,.22)",
            }}
          >
            S
          </div>
          SpineWorkspace
        </div>

        <div style={{ position: "relative", display: "flex", flexDirection: "column", maxWidth: 1000 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              alignSelf: "flex-start",
              padding: "9px 16px",
              border: "1px solid rgba(1,118,211,.20)",
              borderRadius: 999,
              color: "#0176D3",
              background: "rgba(255,255,255,.72)",
              fontSize: 17,
              fontWeight: 700,
              letterSpacing: ".12em",
            }}
          >
            GOVERNED SHARED CONTEXT
          </div>
          <div style={{ marginTop: 24, display: "flex", flexDirection: "column", fontSize: 72, fontWeight: 750, letterSpacing: "-.045em", lineHeight: 1.04 }}>
            <span>Humans govern the business.</span>
            <span style={{ color: "#0176D3" }}>AI helps the work.</span>
          </div>
        </div>

        <div
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingTop: 28,
            borderTop: "1px solid rgba(3,45,96,.12)",
            color: "#425466",
            fontSize: 18,
          }}
        >
          <span>Source systems stay authoritative.</span>
          <span>Authority stays with people.</span>
          <span>Context stays with the work.</span>
        </div>
      </div>
    ),
    size,
  );
}
