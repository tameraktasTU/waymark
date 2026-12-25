import {
    Printer,
    RectangleHorizontal,
    RectangleVertical,
    Share2,
} from "lucide-react";
import {
    PAPER_SIZES,
    SHARE_SIZES,
    paperDimensions,
    shareDimensions,
} from "../lib/presets";
import type { PosterSettings } from "../lib/types";

const modeOptions = [
    { value: "print", label: "Print", icon: Printer },
    { value: "share", label: "Share", icon: Share2 },
] as const;

const sizeButton =
    "min-h-10 min-w-0 rounded-lg border border-[#d9e3de] bg-white px-2 py-1.5 text-[14px] font-medium whitespace-nowrap text-muted tabular-nums shadow-[0_1px_2px_rgba(23,47,42,0.025)] hover:border-[#9fbcb0] hover:bg-[#f7fbf9] hover:text-ink aria-pressed:border-evergreen aria-pressed:bg-evergreen-soft aria-pressed:font-semibold aria-pressed:text-evergreen aria-pressed:shadow-[0_0_0_1px_#17675c] mobile:min-h-9 mobile:py-1 mobile:text-[13px] small:px-1 small:text-[12px]";

export default function FormatControls({
    settings,
    onChange,
}: {
    settings: PosterSettings;
    onChange: (patch: Partial<PosterSettings>) => void;
}) {
    const sharing = settings.outputMode === "share";
    const paper = paperDimensions(settings);
    const image = shareDimensions(settings);

    return (
        <div className="paper-toolbar shrink-0 flex flex-col gap-2.5 px-5 pt-3.5 pb-3 tablet:px-4 mobile:gap-2 mobile:px-3 mobile:py-2.5 small:px-2.5">
            <div className="flex items-center justify-between gap-2.5 mobile:gap-2">
                <div
                    className="output-mode grid flex-1 grid-cols-2 gap-1 rounded-xl border border-[#e3eae7] bg-[#eef3f1] p-0.75 mobile:rounded-lg mobile:p-0.5"
                    role="group"
                    aria-label="Output type"
                >
                    {modeOptions.map(({ value, label, icon: Icon }) => (
                        <button
                            key={value}
                            type="button"
                            aria-pressed={settings.outputMode === value}
                            onClick={() => onChange({ outputMode: value })}
                            className="flex min-h-9 items-center justify-center gap-1.75 rounded-lg border border-transparent bg-transparent px-3 py-1.5 text-control font-medium text-muted hover:text-ink aria-pressed:border-[#dbe5e0] aria-pressed:bg-white aria-pressed:font-semibold aria-pressed:text-evergreen aria-pressed:shadow-[0_1px_3px_rgba(23,47,42,0.08)] mobile:min-h-8.5 mobile:rounded-md mobile:px-2 mobile:py-1 mobile:text-label"
                        >
                            <Icon size={16} strokeWidth={1.85} />
                            {label}
                        </button>
                    ))}
                </div>

                {sharing ? (
                    <div className="format-details flex shrink-0 items-center gap-2 mobile:gap-1.5">
                        <span className="share-ratio inline-flex items-center rounded-md bg-evergreen-soft px-2 py-1 text-caption font-semibold text-evergreen tabular-nums">
                            {image.ratio}
                        </span>
                        <span className="format-dimensions font-display text-[15px] leading-normal font-semibold whitespace-nowrap text-ink tabular-nums mobile:hidden">
                            {image.width} × {image.height} px
                        </span>
                        <span className="inline-flex items-center rounded-md border border-[#e3eae7] bg-[#f5f8f7] px-2 py-1 text-caption font-semibold tracking-[0.03em] text-muted">
                            PNG
                        </span>
                    </div>
                ) : (
                    <div className="format-details flex shrink-0 items-center gap-2.5">
                        <span className="format-dimensions font-display text-[15px] leading-normal font-semibold whitespace-nowrap text-ink tabular-nums mobile:hidden">
                            {paper.widthMm / 10} × {paper.heightMm / 10} cm
                        </span>
                        <div
                            className="orientation-control flex gap-0.5 rounded-xl border border-[#e3eae7] bg-[#eef3f1] p-0.75 mobile:rounded-lg mobile:p-0.5"
                            role="group"
                            aria-label="Print orientation"
                        >
                            {(
                                [
                                    {
                                        value: "portrait",
                                        label: "Portrait",
                                        icon: RectangleVertical,
                                    },
                                    {
                                        value: "landscape",
                                        label: "Landscape",
                                        icon: RectangleHorizontal,
                                    },
                                ] as const
                            ).map(({ value, label, icon: Icon }) => (
                                <button
                                    key={value}
                                    type="button"
                                    aria-label={label}
                                    aria-pressed={settings.orientation === value}
                                    onClick={() => onChange({ orientation: value })}
                                    title={label}
                                    className="flex min-h-9 min-w-9.5 items-center justify-center gap-1.5 rounded-lg border border-transparent bg-transparent px-2.5 py-1.5 text-label font-medium text-muted hover:text-ink aria-pressed:border-[#dbe5e0] aria-pressed:bg-white aria-pressed:text-evergreen aria-pressed:shadow-[0_1px_2px_rgba(23,47,42,0.08)] mobile:min-h-8.5 mobile:min-w-9 mobile:rounded-md mobile:px-2 mobile:py-1"
                                >
                                    <Icon size={16} strokeWidth={1.85} />
                                    <span className="tablet:sr-only">{label}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {sharing ? (
                <div
                    className="share-sizes grid grid-cols-4 gap-2 small:gap-1.5"
                    role="group"
                    aria-label="Sharing format"
                >
                    {SHARE_SIZES.map((size) => (
                        <button
                            key={size.id}
                            type="button"
                            aria-label={size.name}
                            aria-pressed={settings.shareSize === size.id}
                            onClick={() => onChange({ shareSize: size.id })}
                            title={`${size.name} · ${size.ratio} · ${size.width} × ${size.height} px`}
                            className={sizeButton}
                        >
                            {size.id === "instagram-post" ? "Post" : size.name}
                        </button>
                    ))}
                </div>
            ) : (
                <div
                    className="paper-sizes grid grid-cols-4 gap-2 small:gap-1.5"
                    role="group"
                    aria-label="Paper size"
                >
                    {PAPER_SIZES.map((size) => (
                        <button
                            key={size.id}
                            type="button"
                            aria-pressed={settings.paperSize === size.id}
                            onClick={() => onChange({ paperSize: size.id })}
                            title={size.description}
                            className={sizeButton}
                        >
                            {size.name}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
