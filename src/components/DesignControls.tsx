import { Check } from "lucide-react";
import { PALETTES } from "../lib/presets";
import type { PaletteId, PosterColors, TemplateId } from "../lib/types";
import { FieldGroup } from "./StudioControls";

const TEMPLATES: {
    id: TemplateId;
    name: string;
    description: string;
    thumbnailClasses: string;
}[] = [
        {
            id: "classic",
            name: "The classic",
            description: "A map with a story",
            thumbnailClasses:
                "h-[92px] p-2 [&>.thumbnail-map]:h-[54px] mobile:h-[108px] mobile:p-[11px] mobile:[&>.thumbnail-map]:h-[70px] small:h-[88px] small:p-2 small:[&>.thumbnail-map]:h-[54px]",
        },
        {
            id: "gallery",
            name: "Gallery",
            description: "Room to breathe",
            thumbnailClasses:
                "h-[92px] px-3 py-3 [&>.thumbnail-map]:h-[46px] mobile:h-[108px] mobile:px-4 mobile:py-[15px] mobile:[&>.thumbnail-map]:h-[64px] small:h-[88px] small:px-[11px] small:py-3 small:[&>.thumbnail-map]:h-[46px]",
        },
        {
            id: "minimal",
            name: "Minimal",
            description: "Let the route speak",
            thumbnailClasses:
                "h-[92px] p-2 [&>.thumbnail-map]:h-[64px] [&>.thumbnail-text]:w-[65%] [&>.thumbnail-text]:self-start [&>.thumbnail-subtext]:hidden mobile:h-[108px] mobile:p-[11px] mobile:[&>.thumbnail-map]:h-[81px] small:h-[88px] small:p-2 small:[&>.thumbnail-map]:h-[62px]",
        },
    ];

export function TemplatePicker({
    value,
    onChange,
}: {
    value: TemplateId;
    onChange: (value: TemplateId) => void;
}) {
    return (
        <FieldGroup label="Poster layout">
            <div className="template-grid grid grid-cols-3 gap-2.5">
                {TEMPLATES.map((template) => (
                    <button
                        key={template.id}
                        type="button"
                        className="template-option group flex min-w-0 flex-col items-stretch justify-start rounded-lg border-0 bg-transparent p-0 text-left text-muted"
                        onClick={() => onChange(template.id)}
                        aria-pressed={value === template.id}
                        aria-label={`${template.name} template`}
                    >
                        <span
                            className={`template-thumbnail relative flex flex-col items-center gap-1.25 rounded-lg border border-[#d6e0dc] bg-white shadow-[0_1px_3px_rgba(23,47,42,0.06)] transition-[border-color,box-shadow,transform] duration-150 group-hover:-translate-y-0.5 group-hover:border-[#9ebbb0] group-aria-pressed:border-evergreen group-aria-pressed:shadow-[0_0_0_1.5px_#17675c,0_4px_10px_rgba(23,103,92,0.12)] ${template.thumbnailClasses}`}
                            aria-hidden="true"
                        >
                            <span className="thumbnail-map relative w-full overflow-hidden rounded-[2px] bg-[#dde6dc]">
                                <svg
                                    viewBox="0 0 60 60"
                                    className="absolute inset-0 z-1 size-full"
                                >
                                    <path
                                        d="M14 42C8 25 33 39 31 19S49 13 47 34 26 51 14 42"
                                        className="fill-none stroke-[#e3694b] stroke-[2.2]"
                                        strokeLinecap="round"
                                    />
                                </svg>
                            </span>
                            <span className="thumbnail-text block h-0.75 w-[52%] rounded-full bg-[#455e53]" />
                            <span className="thumbnail-subtext block h-0.5 w-[34%] rounded-full bg-[#a8b8ae]" />
                            {value === template.id && (
                                <span className="template-check absolute top-1.25 right-1.25 z-2 grid size-4.25 place-items-center rounded-full bg-evergreen text-white shadow-[0_1px_3px_rgba(23,47,42,0.28)]">
                                    <Check size={10} strokeWidth={3} />
                                </span>
                            )}
                        </span>
                        <strong className="mt-2 block text-caption font-semibold text-ink group-aria-pressed:text-evergreen mobile:text-label">
                            {template.name}
                        </strong>
                        <span className="template-description mt-0.5 block text-[11.5px] leading-[1.35] text-muted mobile:text-caption">
                            {template.description}
                        </span>
                    </button>
                ))}
            </div>
        </FieldGroup>
    );
}

export function PalettePicker({
    value,
    onChange,
}: {
    value: PaletteId;
    onChange: (value: PaletteId, colors: PosterColors) => void;
}) {
    return (
        <FieldGroup label="Color palette">
            <div className="palette-grid grid grid-cols-2 gap-2.5">
                {PALETTES.map((palette) => (
                    <button
                        key={palette.id}
                        type="button"
                        className="palette-option group flex min-w-0 flex-col items-stretch rounded-lg border-0 bg-transparent p-0 text-left text-caption text-muted mobile:text-label small:text-caption"
                        onClick={() => onChange(palette.id, { ...palette.colors })}
                        aria-label={`${palette.name} palette`}
                        aria-pressed={value === palette.id}
                    >
                        <span
                            className="palette-preview relative mb-1.5 block h-11.5 overflow-hidden rounded-lg border border-black/10 shadow-[0_1px_2px_rgba(23,47,42,0.06)] transition-[box-shadow,transform] duration-150 group-hover:-translate-y-0.5 group-aria-pressed:border-evergreen group-aria-pressed:ring-2 group-aria-pressed:ring-evergreen/25 mobile:h-13 small:h-11"
                            style={{ background: palette.colors.land }}
                        >
                            <span
                                className="absolute -top-3 right-1.5 h-[160%] w-6 rotate-22"
                                style={{ background: palette.colors.water }}
                            />
                            <span
                                className="absolute top-[52%] -left-2 h-0.75 w-[120%] -rotate-16 opacity-65"
                                style={{ background: palette.colors.roads }}
                            />
                            <svg
                                viewBox="0 0 90 55"
                                className="absolute inset-0 size-full"
                                aria-hidden="true"
                            >
                                <path
                                    d="M16 43c-5-14 22-9 20-22S63 8 68 23 44 46 56 44"
                                    stroke={palette.colors.route}
                                    className="fill-none stroke-[2.3]"
                                    strokeLinecap="round"
                                />
                            </svg>
                            {value === palette.id && (
                                <span className="palette-check absolute top-1.25 right-1.25 grid size-4.25 place-items-center rounded-full bg-white text-evergreen shadow-[0_1px_3px_rgba(0,0,0,0.22)]">
                                    <Check size={10} strokeWidth={3} />
                                </span>
                            )}
                        </span>
                        <span className="px-0.5 text-center font-medium text-[#3b5248] group-aria-pressed:font-semibold group-aria-pressed:text-evergreen">
                            {palette.name}
                        </span>
                    </button>
                ))}
            </div>
        </FieldGroup>
    );
}

export function ColorFields({
    colors,
    onChange,
}: {
    colors: PosterColors;
    onChange: (key: keyof PosterColors, value: string) => void;
}) {
    return (
        <div className="color-grid grid grid-cols-2 gap-2">
            {(
                [
                    { key: "route", name: "Route line" },
                    { key: "land", name: "Land" },
                    { key: "water", name: "Water" },
                    { key: "roads", name: "Roads" },
                    { key: "background", name: "Paper" },
                    { key: "text", name: "Text" },
                ] as const
            ).map(({ key, name }) => (
                <label
                    className="color-field flex min-h-9.5 cursor-pointer items-center gap-2.25 rounded-lg border border-[#e2e9e5] bg-[#f9fbfa] px-2.5 py-1.5 text-label font-medium text-[#3b5248] transition-colors hover:border-[#b2c7be] hover:bg-white has-[:focus-visible]:border-evergreen has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-evergreen/20 mobile:min-h-11 mobile:px-3 small:gap-2 small:px-2.25 small:text-caption"
                    key={key}
                >
                    <span
                        className="color-swatch relative block size-5 shrink-0 overflow-hidden rounded-full ring-1 ring-inset ring-black/15 mobile:size-6"
                        style={{ background: colors[key] }}
                    >
                        <input
                            type="color"
                            aria-label={`${name} color`}
                            value={colors[key]}
                            onChange={(event) => onChange(key, event.target.value)}
                            className="absolute inset-0 size-full cursor-pointer p-0 opacity-0"
                        />
                    </span>
                    <span className="truncate">{name}</span>
                </label>
            ))}
        </div>
    );
}
