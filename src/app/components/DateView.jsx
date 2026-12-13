"use client";
import { useState, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CalendarDaysIcon,
  MoonIcon,
  ClipboardIcon,
  CheckIcon,
  ShareIcon,
  CameraIcon,
} from "@heroicons/react/24/outline";
import { toBlob } from "html-to-image";

const pill =
  "flex-1 min-w-0 rounded-3xl border-t border-white/40 bg-white/10 px-2 py-2 text-center text-xs sm:text-sm font-medium shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)] transition-all duration-300 ease-in-out hover:bg-white/20 focus:outline-none sm:px-3 lg:px-5 flex items-center justify-center gap-2 shrink-0";

const ShareButton = ({ highlighted, onClick }) => (
  <button
    aria-label="Share"
    className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-transparent hover:bg-white/10"
    onClick={onClick}
    title="Share"
    type="button"
  >
    {highlighted && (
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -inset-1 animate-pulse rounded-md border-2 border-white motion-reduce:animate-none"
      />
    )}
    <ShareIcon aria-hidden="true" className="relative z-10 h-4 w-4" />
  </button>
);

const CopyButton = ({ copied, onClick }) => (
  <button
    aria-label={copied ? "Copied" : "Copy to clipboard"}
    className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-md hover:bg-white/10"
    onClick={onClick}
    title={copied ? "Copied" : "Copy to clipboard"}
    type="button"
  >
    {copied ? (
      <CheckIcon aria-hidden="true" className="h-4 w-4" />
    ) : (
      <ClipboardIcon aria-hidden="true" className="h-4 w-4" />
    )}
  </button>
);

const DateView = ({ gregorian, hijri }) => {
  const [view, setView] = useState("hijri");
  const [copied, setCopied] = useState(false);
  const [copyingShot, setCopyingShot] = useState(false);
  const [copiedShot, setCopiedShot] = useState(false);
  const searchParams = useSearchParams();
  const router = useRouter();
  const highlightShare = searchParams.get("share") === "today";

  const cardRef = useRef(null);
  const dateTextRef = useRef(null);
  const siteUrl = "https://lunartracker-ng.vercel.app";
  const siteName = "LunarTracker";

  const handleCopyImage = async () => {
    if (!cardRef.current) return;

    setCopyingShot(true);

    try {
      const blob = await toBlob(cardRef.current, {
        cacheBust: true,
        pixelRatio: 1,
      });

      if (!blob) throw new Error("Blob generation failed");

      // 2. Write the image directly to the clipboard
      await navigator.clipboard.write([
        new ClipboardItem({ [blob.type]: blob }),
      ]);

      setCopiedShot(true);
      setTimeout(() => setCopiedShot(false), 2500);
    } catch (err) {
      console.error("Failed to copy image to clipboard:", err);
    } finally {
      setCopyingShot(false);
    }
  };
  const getText = () => {
    const visibleText = dateTextRef.current.innerText;
    return `${visibleText} \n\n ©️ ${siteName} (${siteUrl})`;
  };
  const getShareText = () => {
    const visibleText = dateTextRef.current.innerText;
    return `${visibleText} \n\n ©️ ${siteName} \n`;
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(getText());
    setCopied(true);
    setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: siteName,
          text: getShareText(),
          url: siteUrl,
        });
      } else {
        handleCopy();
      }
    } catch (error) {
      if (error.name !== "AbortError") {
        console.error("error sharing:", error);
      }
    } finally {
      if (highlightShare) {
        router.replace("/", { scroll: false });
      }
    }
  };
  return (
    <div className="mb-2">
      <div className="flex justify-end mr-2 mb-2">
        <button
          onClick={handleCopyImage}
          disabled={copyingShot}
          className="flex items-center gap-2 px-4 py-2 bg-white/50 text-black text-xs font-semibold rounded-lg border-t border-white/20 hover:bg-neutral-600 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {copiedShot ? (
            <>
              <CheckIcon className="w-4 h-4 text-emerald-600" />
              <span>Image Copied to Clipboard!</span>
            </>
          ) : (
            <>
              <CameraIcon className="w-4 h-4 text-black" />
              <span>
                {copyingShot ? "Capturing..." : "View image magic ✨"}
              </span>
            </>
          )}
        </button>
      </div>
      <div className="p-5 max-w-md" ref={cardRef}>
        <div className="flex flex-col justify-center items-center bg-black/10 p-4 border rounded-xl border-white/20">
          {/* DateHead */}
          <div className="bg-white/10 p-8 rounded-xl mb-3">
            <div className="text-lg md:textlg font-bold font-notonaskh flex justify-center">
              {hijri.arDayOfWeek}
            </div>
            <div className="-mx-6 h-px bg-linear-to-r from-transparent via-white/50 to-transparent my-4 " />
            <h1 className="md:text-9xl text-4xl flex justify-center">
              {hijri.hijriDay}
            </h1>
          </div>
          {/* DateView */}
          <div className="w-[calc(100%-2rem)]  mx-auto">
            <div className="w-full max-w-full overflow-hidden">
              <div className="flex flex-col">
                <div className="mb-2 grid grid-cols-2 ms:grid-cols-3 w-full items-stretch gap-2 sm:gap-4">
                  <button
                    className={`${pill} ${view === "hijri" ? "bg-white/20" : ""}`}
                    onClick={() => setView("hijri")}
                  >
                    <MoonIcon className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
                    <span className="truncate">Hijri</span>
                  </button>
                  <button
                    className={`${pill} ${view === "gregorian" ? "bg-white/20" : ""}`}
                    onClick={() => setView("gregorian")}
                  >
                    <CalendarDaysIcon className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
                    <span className="truncate">Gregorian</span>
                  </button>
                  <button
                    className={`${pill} ${view === "both" ? "bg-white/20" : ""}`}
                    onClick={() => setView("both")}
                  >
                    <MoonIcon className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
                    <CalendarDaysIcon className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
                    <span className="truncate">Both</span>
                  </button>
                </div>
                {view === "hijri" && (
                  <div className="relative bg-white/10 p-12 rounded-xl border border-white/15 backdrop-blur-3xl">
                    <div className="fixed top-4 right-4 flex items-center gap-2">
                      <ShareButton
                        highlighted={highlightShare}
                        onClick={handleShare}
                      />
                      <CopyButton copied={copied} onClick={handleCopy} />
                    </div>
                    <p ref={dateTextRef}>
                      Today&apos;s date is{" "}
                      <span className="font-bold font-moderno">
                        {gregorian.enDayOfWeek}, {hijri.hijriDay} {hijri.month}{" "}
                        {hijri.year}AH
                      </span>
                    </p>
                  </div>
                )}
                {view === "gregorian" && (
                  <div className="relative bg-white/10 p-12 rounded-xl border border-white/15 backdrop-blur-3xl">
                    <div className="fixed top-4 right-4 flex items-center gap-2">
                      <ShareButton
                        highlighted={highlightShare}
                        onClick={handleShare}
                      />
                      <CopyButton copied={copied} onClick={handleCopy} />
                    </div>
                    <p ref={dateTextRef}></p>
                    <p ref={dateTextRef}>
                      Today&apos;s date is{" "}
                      <span className="font-bold font-moderno">
                        {" "}
                        {gregorian.enDayOfWeek}, {gregorian.gregorianDate.day}{" "}
                        of {gregorian.gregorianDate.monthName}{" "}
                        {gregorian.gregorianDate.year}CE
                      </span>
                    </p>
                  </div>
                )}
                {view === "both" && (
                  <div className="relative bg-white/10 p-12 rounded-xl border border-white/15 backdrop-blur-3xl">
                    <div className="fixed top-4 right-4 flex items-center gap-2">
                      <ShareButton
                        highlighted={highlightShare}
                        onClick={handleShare}
                      />
                      <CopyButton copied={copied} onClick={handleCopy} />
                    </div>
                    <p ref={dateTextRef}>
                      Today&apos;s date is{" "}
                      <span className="font-bold font-moderno uppercase">
                        {gregorian.enDayOfWeek}, {hijri.hijriDay} {hijri.month}{" "}
                        {hijri.year}AH in correspondent to{" "}
                        {gregorian.enDayOfWeek}, {gregorian.gregorianDate.day}{" "}
                        of {gregorian.gregorianDate.monthName}{" "}
                        {gregorian.gregorianDate.year}
                        CE
                      </span>
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DateView;
