import { ChevronDown, X } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

type ButtonProps = ComponentProps<"button">;

const PRIMARY_BUTTON_SIZES = {
    default:
        "min-h-11.5 px-5 py-3 text-[.9375rem] mobile:min-h-11 mobile:py-2.5",
    download:
        "min-h-11.5 px-5 py-3 text-[.9375rem] mobile:min-h-10 mobile:py-2 mobile:text-control",
    header: "min-h-8.5 px-3 py-1.5 text-caption",
} as const;

export function PrimaryButton({
    className = "",
    size = "default",
    ...props
}: ButtonProps & { size?: keyof typeof PRIMARY_BUTTON_SIZES }) {
    return (
        <button
            {...props}
            className={`primary-button flex items-center justify-center gap-2 rounded-lg border border-evergreen-dark/25 bg-evergreen font-medium text-white shadow-[0_1px_2px_rgba(16,87,78,0.22),inset_0_1px_0_rgba(255,255,255,0.14)] enabled:hover:bg-evergreen-dark enabled:active:scale-[0.985] ${PRIMARY_BUTTON_SIZES[size]} ${className}`}
        />
    );
}

export function TextButton({
    className = "",
    caption = false,
    muted = false,
    ...props
}: ButtonProps & { caption?: boolean; muted?: boolean }) {
    return (
        <button
            {...props}
            className={`text-button inline-flex items-center gap-1.5 rounded-md border-0 bg-transparent px-1.5 py-1 font-medium hover:bg-evergreen-soft/60 hover:text-evergreen ${caption ? "min-h-7 text-caption" : "min-h-9 text-control"} ${muted ? "text-muted" : "text-[#425950]"} ${className}`}
        />
    );
}

export function StepButton(props: ButtonProps) {
    return (
        <button
            {...props}
            className="next-step mt-1 flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[#cfe0d8] bg-[#f4f9f6] px-3.5 py-2.5 text-control font-medium text-[#1c6154] shadow-[0_1px_2px_rgba(23,47,42,0.03)] hover:border-[#adc9bc] hover:bg-[#eaf3ee] active:scale-[0.99] mobile:min-h-12"
        />
    );
}

export function SectionHeading({
    title,
    children,
}: {
    title: string;
    children: ReactNode;
}) {
    return (
        <div className="section-heading pb-0.5">
            <h2 className="m-0 font-display text-xl leading-[1.2] font-semibold tracking-[-.35px] text-ink mobile:text-[17px]">
                {title}
            </h2>
            <p className="mt-1 text-label leading-[1.45] text-muted mobile:mt-0.5 mobile:text-caption">
                {children}
            </p>
        </div>
    );
}

export function FieldGroup({
    label,
    htmlFor,
    aside,
    children,
}: {
    label: string;
    htmlFor?: string;
    aside?: ReactNode;
    children: ReactNode;
}) {
    return (
        <div className="field-group flex min-w-0 flex-col gap-1.75">
            {aside ? (
                <div className="field-label-row flex items-center justify-between gap-2">
                    <label
                        htmlFor={htmlFor}
                        className="text-label font-medium text-[#3b5248] mobile:text-control"
                    >
                        {label}
                    </label>
                    {aside}
                </div>
            ) : (
                <label
                    htmlFor={htmlFor}
                    className="text-label font-medium text-[#3b5248] mobile:text-control"
                >
                    {label}
                </label>
            )}
            {children}
        </div>
    );
}

export function TextField({
    label,
    value,
    onChange,
    placeholder,
    maxLength = 80,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    maxLength?: number;
}) {
    const id = `field-${label.toLowerCase().replace(/[^a-z]+/g, "-")}`;
    return (
        <div className="field-group flex min-w-0 flex-col gap-1.5">
            <label
                htmlFor={id}
                className="text-label font-medium text-[#3b5248] mobile:text-control"
            >
                {label}
            </label>
            <input
                id={id}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                placeholder={placeholder}
                maxLength={maxLength}
                type="text"
                autoComplete="off"
                className="min-h-10.5 min-w-0 w-full rounded-lg border border-border-strong bg-white px-3.25 py-2 text-body text-ink shadow-[inset_0_1px_2px_rgba(23,47,42,0.03)] transition-[border-color,box-shadow] duration-150 placeholder:text-[#72857c] hover:border-[#b3c5bc] focus:border-evergreen focus:ring-3 focus:ring-evergreen/14 focus:outline-none mobile:min-h-11.5"
            />
        </div>
    );
}

export function SelectControl({
    compact = false,
    ...props
}: ComponentProps<"select"> & { compact?: boolean }) {
    return (
        <div
            className={`select-wrapper relative min-w-0 ${compact ? "quality-control" : ""}`}
        >
            <select
                {...props}
                className={`min-w-0 w-full cursor-pointer appearance-none rounded-lg border border-border-strong bg-white text-ink shadow-[0_1px_2px_rgba(23,47,42,0.03)] transition-[border-color,box-shadow] duration-150 hover:border-[#b3c5bc] focus:border-evergreen focus:ring-3 focus:ring-evergreen/14 focus:outline-none ${compact ? "min-h-10 py-1.5 pr-7.5 pl-2.75 text-control font-medium mobile:min-h-9 mobile:py-1 mobile:pr-7 mobile:pl-2.5 mobile:text-label" : "min-h-10.5 py-2 pr-8.5 pl-3.25 text-body mobile:min-h-11"}`}
            />
            <ChevronDown
                size={compact ? 15 : 16}
                className="pointer-events-none absolute top-1/2 right-2.75 -translate-y-1/2 text-[#5c7268]"
            />
        </div>
    );
}

export function SegmentedControl<Value extends string>({
    value,
    options,
    onChange,
    label,
    className = "",
}: {
    value: Value;
    options: readonly { value: Value; label: string }[];
    onChange: (value: Value) => void;
    label?: string;
    className?: string;
}) {
    return (
        <div
            className={`segmented-control flex gap-1 rounded-lg border border-border-hairline bg-[#eef3f1] p-1 mobile:p-0.75 ${className}`}
            role="group"
            aria-label={label}
        >
            {options.map((option) => (
                <button
                    key={option.value}
                    type="button"
                    aria-pressed={value === option.value}
                    onClick={() => onChange(option.value)}
                    className="min-h-8.5 min-w-0 flex-1 rounded-md border border-transparent bg-transparent px-2.5 py-1.5 text-label font-medium text-muted hover:text-ink aria-pressed:border-border-subtle aria-pressed:bg-white aria-pressed:text-evergreen aria-pressed:shadow-[0_1px_3px_rgba(23,47,42,0.08)] mobile:min-h-8 mobile:py-1 mobile:text-label"
                >
                    {option.label}
                </button>
            ))}
        </div>
    );
}

export function Toggle({
    label,
    checked,
    onChange,
}: {
    label: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
}) {
    return (
        <label className="toggle-row flex min-h-9.5 cursor-pointer items-center justify-between gap-3 rounded-lg px-1.5 py-1 -mx-1.5 transition-colors hover:bg-[#f4f8f6] mobile:min-h-11">
            <span className="toggle-label block text-control font-medium text-[#2c443c]">
                {label}
            </span>
            <input
                type="checkbox"
                checked={checked}
                onChange={(event) => onChange(event.target.checked)}
                className="sr-only peer"
            />
            <span
                className="toggle-track relative block h-6 w-10.5 shrink-0 rounded-full bg-[#cfd9d4] p-0.5 shadow-[inset_0_1px_2px_rgba(23,47,42,0.12)] transition-colors duration-180 peer-checked:bg-evergreen peer-checked:[&>span]:translate-x-4.5 peer-focus-visible:ring-2 peer-focus-visible:ring-evergreen peer-focus-visible:ring-offset-2 mobile:h-6.5 mobile:w-11.5 mobile:peer-checked:[&>span]:translate-x-5"
                aria-hidden="true"
            >
                <span className="block size-5 rounded-full bg-white shadow-[0_1px_3px_rgba(23,47,42,0.22)] transition-transform duration-180 mobile:size-5.5" />
            </span>
        </label>
    );
}

export function ErrorNotice({
    children,
    onDismiss,
}: {
    children: ReactNode;
    onDismiss: () => void;
}) {
    return (
        <div
            className="error-message flex items-start justify-between gap-3 rounded-lg border border-[#efc9be] bg-[#fff4f0] px-3.5 py-3 text-control leading-[1.55] text-[#943e2c] shadow-[0_1px_2px_rgba(148,62,44,0.06)]"
            role="alert"
        >
            <span>{children}</span>
            <button
                type="button"
                aria-label="Dismiss error"
                onClick={onDismiss}
                className="-mr-1 -mt-1 grid size-8 shrink-0 place-items-center rounded-md border-0 bg-transparent text-inherit hover:bg-[#fbe3db]"
            >
                <X size={16} />
            </button>
        </div>
    );
}
