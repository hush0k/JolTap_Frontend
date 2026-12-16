import { useId } from "react";
import type { KeyboardEvent } from "react";
import { useTranslation } from "react-i18next";
import { Star } from "lucide-react";

const STARS = [1, 2, 3, 4, 5];
const WORD_KEYS = [
  "route.ratingWordTerrible",
  "route.ratingWordBad",
  "route.ratingWordOkay",
  "route.ratingWordGood",
  "route.ratingWordExcellent",
] as const;

export type RouteRatingProps = {
  value: number | null;
  onChange: (value: number) => void;
};

// The value is owned by the parent (so it survives collapsing); a feature persists it
export function RouteRating({ value, onChange: setValue }: RouteRatingProps) {
  const { t } = useTranslation("route");
  const labelId = useId();

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, star: number) => {
    const step =
      e.key === "ArrowRight" || e.key === "ArrowUp"
        ? 1
        : e.key === "ArrowLeft" || e.key === "ArrowDown"
          ? -1
          : 0;
    if (step === 0) return;
    e.preventDefault();
    const next = Math.min(5, Math.max(1, star + step));
    setValue(next);
    const radios =
      e.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>(
        '[role="radio"]',
      );
    radios?.[next - 1]?.focus();
  };

  return (
    <section className="flex flex-col gap-2 rounded-lg bg-canvas p-4">
      <h3 id={labelId} className="text-body font-semibold text-ink">
        {t("route.ratingMine")}
      </h3>
      <div role="radiogroup" aria-labelledby={labelId} className="-ml-2 flex">
        {STARS.map((star) => (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={value === star}
            aria-label={t("route.ratingStar", { value: star })}
            tabIndex={value === star || (value === null && star === 1) ? 0 : -1}
            onClick={() => setValue(star)}
            onKeyDown={(e) => onKeyDown(e, star)}
            className="flex size-11 items-center justify-center rounded-pill text-accent"
          >
            <Star
              aria-hidden
              className={`size-[30px] ${value !== null && star <= value ? "fill-current" : ""}`}
            />
          </button>
        ))}
      </div>
      <p aria-live="polite" className="text-body-sm text-ink-muted">
        {value === null
          ? t("route.ratingPrompt")
          : t("route.ratingThanks", { value, word: t(WORD_KEYS[value - 1]) })}
      </p>
    </section>
  );
}
