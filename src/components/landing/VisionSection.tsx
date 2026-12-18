"use client";

import type { CSSProperties } from "react";
import { BellRing, CalendarClock, Clapperboard, FileText, GalleryHorizontal, HelpCircle, Mic, Newspaper, Send, Sparkles } from "lucide-react";
import { usePreferences } from "@/components/PreferencesProvider";
import { LANDING_EN } from "@/lib/i18n/translations";
import { LIVE_FORMATS, NOT_OPERATIONAL, VISION_FORMATS } from "./content";

const ICONS: Record<string, typeof FileText> = {
  video: Clapperboard,
  post: FileText,
  carousel: GalleryHorizontal,
  audio: Mic,
  brief: Newspaper,
  quiz: HelpCircle,
  publish: Send,
  sync: BellRing,
  voice: Sparkles,
};

const WEEK_AR = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس"];
const PLANNED = [0, 2, 4];

export function VisionSection() {
  const { lang } = usePreferences();
  const isEn = lang === "en";
  const en = LANDING_EN.vision;
  const formats = isEn
    ? en.formats.map((f) => ({ ...f, status: en.statusLabel }))
    : VISION_FORMATS;
  const live = isEn ? en.liveFormats : LIVE_FORMATS;
  const week = isEn ? en.week : WEEK_AR;
  const notOperational = isEn ? en.notOperational : NOT_OPERATIONAL;

  return (
    <section id="vision" className="lp-section lp-vision" aria-labelledby="vision-title">
      <div className="lp-container">
        <header className="lp-head lp-head--center" data-reveal>
          <p className="lp-eyebrow">{isEn ? en.eyebrow : "الرؤية"}</p>
          <h2 id="vision-title" className="lp-title">
            {isEn ? en.title : "من خبر واحد… إلى حملة كاملة"}
          </h2>
          <p className="lp-lead">
            {isEn
              ? en.lead
              : "اللي شغال في الاستوديو الحي الحين، ووين رايحين بنبضة بعده."}
          </p>
        </header>

        <div className="lp-vision__map">
          <div className="lp-vision__source" data-reveal>
            <strong>{isEn ? en.liveTitle : "متاح الحين في الاستوديو الحي"}</strong>
          </div>
          <ul className="lp-formats" data-stagger aria-label={isEn ? en.liveTitle : "الصيغ المتاحة الحين"}>
            {live.map((f, i) => {
              const Icon = ICONS[f.id] ?? FileText;
              return (
                <li key={f.id} style={{ "--i": i } as CSSProperties}>
                  <Icon aria-hidden="true" />
                  <div>
                    <h3>{f.title}</h3>
                    <p>{f.text}</p>
                  </div>
                  <span className="lp-badge lp-badge--available">{isEn ? en.liveLabel : "متاح"}</span>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="lp-vision__map">
          <div className="lp-vision__source" data-reveal>
            <span className="lp-vision__pulse" aria-hidden="true" />
            <strong>{isEn ? en.visionTitle : "التالي ضمن الرؤية"}</strong>
            <span>{isEn ? en.sourceSubtitle : "مصدر معتمد بعد مراجعتك"}</span>
          </div>
          <ul className="lp-formats" data-stagger aria-label={isEn ? en.formatsAria : "صيغ المحتوى المستقبلية"}>
            {formats.map((f, i) => {
              const Icon = ICONS[f.id] ?? FileText;
              return (
                <li key={f.id} style={{ "--i": i } as CSSProperties}>
                  <Icon aria-hidden="true" />
                  <div>
                    <h3>{f.title}</h3>
                    <p>{f.text}</p>
                  </div>
                  <span className="lp-badge lp-badge--future">{f.status}</span>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="lp-campaign" data-reveal>
          <div className="lp-campaign__head">
            <CalendarClock aria-hidden="true" />
            <h3>{isEn ? en.campaignTitle : "حملات مجدولة"}</h3>
            <span className="lp-badge lp-badge--future">{isEn ? en.statusLabel : "ضمن الرؤية"}</span>
          </div>
          <ol className="lp-campaign__week" aria-label={isEn ? en.campaignAria : "مثال لأسبوع حملة مخطط"}>
            {week.map((d, i) => (
              <li key={d} className={PLANNED.includes(i) ? "is-planned" : undefined}>
                <span>{d}</span>
                {PLANNED.includes(i) && <i aria-label={isEn ? en.plannedDotAria : "نبضة مخططة"} />}
              </li>
            ))}
          </ol>
        </div>

        <p className="lp-disclaimer" data-reveal>
          <strong>{isEn ? en.disclaimerLabel : "غير مفعّل حاليًا:"}</strong>{" "}
          {notOperational.join(isEn ? ", " : "، ")}.
        </p>
      </div>
    </section>
  );
}
