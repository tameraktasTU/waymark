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
    "min-h-11 min-w-0 rounded-lg border border-[#d9e3de] bg-white px-2 py-2 text-[14.5px] font-medium whitespace-nowrap text-muted tabular-nums shadow-[0_1px_2px_rgba(23,47,42,0.025)] hover:border-[#9fbcb0] hover:bg-[#f7fbf9] hover:text-ink aria-pressed:border-evergreen aria-pressed:bg-evergreen-soft aria-pressed:font-semibold aria-pressed:text-evergreen aria-pressed:shadow-[0_0_0_1px_#17675c] mobile:text-[13.5px] small:px-1 small:text-[12.5px]";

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
        <div className="paper-toolbar flex flex-col gap-3 px-5.5 pt-4 pb-3.75 tablet:px-4.25 mobile:gap-2.5 mobile:px-4 mobile:pt-3.5 mobile:pb-3.25 small:px-3">
            <div
                className="output-mode grid grid-cols-2 gap-1 rounded-xl border border-[#e3eae7] bg-[#eef3f1] p-1"
                role="group"
                aria-label="Output type"
            >
                {modeOptions.map(({ value, label, icon: Icon }) => (
                    <button
                        key={value}
                        type="button"
                        aria-pressed={settings.outputMode === value}
                        onClick={() => onChange({ outputMode: value })}
                        className="flex min-h-10 items-center justify-center gap-2 rounded-lg border border-transparent bg-transparent px-3 py-2 text-[15px] font-medium text-muted hover:text-ink aria-pressed:border-[#dbe5e0] aria-pressed:bg-white aria-pressed:font-semibold aria-pressed:text-evergreen aria-pressed:shadow-[0_1px_3px_rgba(23,47,42,0.08)] mobile:min-h-10.5 mobile:text-control"
                    >
                        <Icon size={17} strokeWidth={1.85} />
                        {label}
                    </button>
                ))}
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

            <div className="format-details flex min-h-10.5 flex-wrap items-center justify-between gap-x-3 gap-y-1.5 pt-0.5">
                <div className="flex items-center gap-2.5">
                    {sharing && (
                        <span className="share-ratio inline-flex items-center rounded-md bg-evergreen-soft px-2 py-0.5 text-control font-semibold text-evergreen tabular-nums">
                            {image.ratio}
                        </span>
                    )}
                    <span className="format-dimensions font-display text-[17px] leading-normal font-semibold whitespace-nowrap text-ink tabular-nums mobile:text-[16px]">
                        {sharing
                            ? `${image.width} × ${image.height} px`
                            : `${paper.widthMm / 10} × ${paper.heightMm / 10} cm`}
                    </span>
                </div>
                {sharing ? (
                    <span className="inline-flex items-center rounded-md border border-[#e3eae7] bg-[#f5f8f7] px-2.5 py-1 text-caption font-semibold tracking-[0.03em] text-muted">
                        PNG
                    </span>
                ) : (
                    <div
                        className="orientation-control flex gap-0.5 rounded-lg border border-[#e3eae7] bg-[#f1f5f3] p-0.75"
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
                                className="flex min-h-9 min-w-10 items-center justify-center gap-1.5 rounded-md border border-transparent bg-transparent px-2.5 py-1.5 text-label font-medium text-muted hover:text-ink aria-pressed:border-[#dbe5e0] aria-pressed:bg-white aria-pressed:text-evergreen aria-pressed:shadow-[0_1px_2px_rgba(23,47,42,0.08)] mobile:min-h-9.5 mobile:min-w-10.5"
                            >
                                <Icon size={16} strokeWidth={1.85} />
                                <span className="small:sr-only">{label}</span>
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
