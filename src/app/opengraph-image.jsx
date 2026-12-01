import { ImageResponse } from "next/og";
import { getDate } from "@/lib/date";
import { readFile } from "node:fs/promises"
import { join } from "node:path"; 

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";
export const alt = "Lunar Tracker Hijri date";

export default async function Image() {
    const arabicFont = await readFile(
      join(
        process.cwd(),
        "src/app/fonts/NotoNaskhArabic-VariableFont_wght.ttf",
      ),
    );
  const { gregorian, hijri } = getDate();

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 40,
        backgroundColor: "#000000",
        color: "#ffffff",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: 40,
          border: "1px solid rgba(255, 255, 255, 0.2)",
          borderRadius: 24,
          backgroundColor: "rgba(255, 255, 255, 0.04)",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            padding: "24px 64px 28px",
            marginBottom: 20,
            border: "1px solid rgba(255, 255, 255, 0.15)",
            borderRadius: 16,
            backgroundColor: "rgba(255, 255, 255, 0.1)",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 28,
              fontWeight: 700,
              fontFamily: "Noto Naskh Arabic",
              direction: "rtl",
            }}
          >
            {hijri.arDayOfWeek}
          </div>
          <div
            style={{
              display: "flex",
              width: 240,
              height: 1,
              marginTop: 16,
              marginBottom: 12,
              backgroundColor: "rgba(255, 255, 255, 0.5)",
            }}
          />
          <div style={{ display: "flex", fontSize: 112, lineHeight: 1 }}>
            {hijri.hijriDay}
          </div>
        </div>
        <div
          style={{
            width: "86%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "28px 40px",
            border: "1px solid rgba(255, 255, 255, 0.15)",
            borderRadius: 16,
            backgroundColor: "rgba(255, 255, 255, 0.1)",
            textAlign: "center",
            fontSize: 30,
            lineHeight: 1.4,
          }}
        >
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
            }}
          >
            <span>Today's date is</span>
            <span style={{ fontWeight: 700 }}>
              {gregorian.enDayOfWeek}, {hijri.hijriDay} {hijri.month}{" "}
              {hijri.year}AH
            </span>
          </div>
        </div>
      </div>
    </div>,
    {
      ...size,
      fonts: [
        {
          name: "Noto Naskh Arabic",
          data: arabicFont,
          weight: 400,
          style: "normal",
        },
      ],
    },
  );
}
