import { ImageResponse } from "next/og";
import {
  CalendarDaysIcon,
  CameraIcon,
  MoonIcon,
} from "@heroicons/react/24/outline";
import { getDate } from "@/lib/date";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";
export const alt = "Lunar Tracker Hijri date";

const weekdayImageFiles = {
  الأحد: "og-weekday-sunday.png",
  الإثنين: "og-weekday-monday.png",
  الثلاثاء: "og-weekday-tuesday.png",
  الأربعاء: "og-weekday-wednesday.png",
  الخميس: "og-weekday-thursday.png",
  الجمعة: "og-weekday-friday.png",
  السبت: "og-weekday-saturday.png",
};

export default async function Image() {
  const { gregorian, hijri } = getDate();
  const weekdayImage = await readFile(
    join(process.cwd(), "public", weekdayImageFiles[hijri.arDayOfWeek]),
  );
  const weekdayImageSrc = `data:image/png;base64,${weekdayImage.toString("base64")}`;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 0,
        backgroundColor: "#000000",
        color: "#ffffff",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div
        style={{
          width: 448,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <div
          style={{
            width: 408,
            display: "flex",
            justifyContent: "flex-end",
            marginRight: 8,
            marginBottom: 8,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "8px 16px",
              backgroundColor: "rgba(255, 255, 255, 0.5)",
              color: "#000000",
              fontSize: 12,
              fontWeight: 600,
              borderTop: "1px solid rgba(255, 255, 255, 0.2)",
              borderRadius: 8,
            }}
          >
            <CameraIcon
              style={{ width: 16, height: 16, color: "#000000", flexShrink: 0 }}
            />
            <span>View image magic ✨</span>
          </div>
        </div>
        <div
          style={{
            width: 448,
            display: "flex",
            justifyContent: "center",
            padding: 20,
          }}
        >
          <div
            style={{
              width: 408,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: 16,
              border: "1px solid rgba(255, 255, 255, 0.2)",
              borderRadius: 12,
              backgroundColor: "rgba(0, 0, 0, 0.1)",
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                padding: 28,
                marginBottom: 12,
                borderRadius: 12,
                backgroundColor: "rgba(255, 255, 255, 0.1)",
              }}
            >
              <img
                src={weekdayImageSrc}
                width={220}
                height={58}
                alt={hijri.arDayOfWeek}
              />
              <div
                style={{
                  display: "flex",
                  width: 208,
                  height: 1,
                  marginTop: 16,
                  marginBottom: 12,
                  backgroundColor: "rgba(255, 255, 255, 0.5)",
                }}
              />
              <div style={{ display: "flex", fontSize: 120, lineHeight: 1 }}>
                {hijri.hijriDay}
              </div>
            </div>
            <div
              style={{
                width: 344,
                display: "flex",
                flexDirection: "row",
                alignItems: "stretch",
                gap: 8,
                marginBottom: 8,
              }}
            >
              <div
                style={{
                  flex: 1,
                  minWidth: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                  padding: "8px 6px",
                  borderTop: "1px solid rgba(255, 255, 255, 0.4)",
                  borderRadius: 24,
                  backgroundColor: "rgba(255, 255, 255, 0.2)",
                  boxShadow: "inset 0 1px 1px rgba(255, 255, 255, 0.15)",
                  fontSize: 14,
                  fontWeight: 500,
                }}
              >
                <MoonIcon style={{ width: 18, height: 18, flexShrink: 0 }} />
                <span>Hijri</span>
              </div>
              <div
                style={{
                  flex: 1,
                  minWidth: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                  padding: "8px 6px",
                  borderTop: "1px solid rgba(255, 255, 255, 0.4)",
                  borderRadius: 24,
                  backgroundColor: "rgba(255, 255, 255, 0.1)",
                  boxShadow: "inset 0 1px 1px rgba(255, 255, 255, 0.15)",
                  fontSize: 14,
                  fontWeight: 500,
                }}
              >
                <CalendarDaysIcon
                  style={{ width: 18, height: 18, flexShrink: 0 }}
                />
                <span>Gregorian</span>
              </div>
              <div
                style={{
                  flex: 1,
                  minWidth: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 4,
                  padding: "8px 6px",
                  borderTop: "1px solid rgba(255, 255, 255, 0.4)",
                  borderRadius: 24,
                  backgroundColor: "rgba(255, 255, 255, 0.1)",
                  boxShadow: "inset 0 1px 1px rgba(255, 255, 255, 0.15)",
                  fontSize: 14,
                  fontWeight: 500,
                }}
              >
                <MoonIcon style={{ width: 18, height: 18, flexShrink: 0 }} />
                <CalendarDaysIcon
                  style={{ width: 18, height: 18, flexShrink: 0 }}
                />
                <span>Both</span>
              </div>
            </div>
            <div
              style={{
                width: 344,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: 40,
                border: "1px solid rgba(255, 255, 255, 0.15)",
                borderRadius: 12,
                backgroundColor: "rgba(255, 255, 255, 0.1)",
                textAlign: "center",
                fontSize: 16,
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
        </div>
      </div>
    </div>,
    { ...size },
  );
}
