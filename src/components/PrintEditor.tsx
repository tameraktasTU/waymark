import { useCallback, useRef, useState } from "react";
import type { ChangeEvent, CSSProperties, DragEvent } from "react";
import {
    ArrowUpRight,
    Check,
    ChevronDown,
    ChevronUp,
    Download,
    FileCheck2,
    FileUp,
    Info,
    Layers3,
    LoaderCircle,
    Map,
    Maximize2,
    Mountain,
    Palette,
    Route,
    ShieldCheck,
    SlidersHorizontal,
    Type,
} from "lucide-react";
import PosterPreview from "./PosterPreview";
import InfoDialog from "./InfoDialog";
import FormatControls from "./FormatControls";
import { ColorFields, PalettePicker, TemplatePicker } from "./DesignControls";
import {
    ErrorNotice,
    FieldGroup,
    PrimaryButton,
    SectionHeading,
    SegmentedControl,
    SelectControl,
    StepButton,
    TextButton,
    TextField,
    Toggle,
} from "./StudioControls";
import { createDemoTrack, formatTrackStats, readGpxFile } from "../lib/gpx";
import {
    DEFAULT_SETTINGS,
    exportPixelDimensions,
    paperDimensions,
    shareDimensions,
} from "../lib/presets";
import type {
    MapView,
    PosterColors,
    PosterSettings,
    TimeBasis,
    Units,
} from "../lib/types";

type EditorTab = "route" | "design" | "details";
type ExportFormat = "pdf" | "png";

function initialProject() {
    const track = createDemoTrack();
    return {
        track,
        settings: {
            ...DEFAULT_SETTINGS,
            colors: { ...DEFAULT_SETTINGS.colors },
            ...formatTrackStats(track, "metric", DEFAULT_SETTINGS.timeBasis),
        },
    };
}

export default function PrintEditor() {
    const [project, setProject] = useState(initialProject);
    const { track, settings } = project;
    const [activeTab, setActiveTab] = useState<EditorTab>("route");
    const [mobilePreviewExpanded, setMobilePreviewExpanded] = useState(false);
    const [isDemo, setIsDemo] = useState(true);
    const [fileName, setFileName] = useState("Lietzensee example.gpx");
    const [dragging, setDragging] = useState(false);
    const [importing, setImporting] = useState(false);
    const [error, setError] = useState("");
    const [errorSource, setErrorSource] = useState<"import" | "export">("import");
    const [mapStatus, setMapStatus] = useState<"loading" | "ready" | "error">(
        "loading",
    );
    const [mapRetry, setMapRetry] = useState(0);
    const [fitRequest, setFitRequest] = useState(0);
    const [format, setFormat] = useState<ExportFormat>("pdf");
    const [dpi, setDpi] = useState<150 | 300>(300);
    const [exporting, setExporting] = useState(false);
    const [exportProgress, setExportProgress] = useState("");
    const [downloaded, setDownloaded] = useState(false);
    const fileInput = useRef<HTMLInputElement>(null);
    const infoDialog = useRef<HTMLDialogElement>(null);
    const mapView = useRef<MapView | undefined>(undefined);
    const importSequence = useRef(0);
    const dimensions = paperDimensions(settings);
    const { width: pixelWidth, height: pixelHeight } = exportPixelDimensions(
        settings,
        dpi,
    );
    const sharing = settings.outputMode === "share";
    const shareSize = shareDimensions(settings);
    const posterRatio = sharing
        ? shareSize.width / shareSize.height
        : dimensions.widthMm / dimensions.heightMm;
    const timingAvailable =
        (settings.timeBasis === "moving"
            ? track.movingSeconds
            : track.elapsedSeconds) !== undefined;
    const rangeProgress = `${((settings.routeWidth - 1) / 6) * 100}%`;

    const updateSettings = useCallback((patch: Partial<PosterSettings>) => {
        setProject((previous) => ({
            ...previous,
            settings: { ...previous.settings, ...patch },
        }));
        setDownloaded(false);
    }, []);

    const updateColor = (key: keyof PosterColors, value: string) => {
        setProject((previous) => ({
            ...previous,
            settings: {
                ...previous.settings,
                colors: { ...previous.settings.colors, [key]: value },
            },
        }));
        setDownloaded(false);
    };

    const importFile = async (file?: File) => {
        if (!file) return;
        const sequence = ++importSequence.current;
        setImporting(true);
        setError("");
        setErrorSource("import");
        try {
            const nextTrack = await readGpxFile(file);
            if (sequence !== importSequence.current) return;
            setProject((previous) => ({
                track: nextTrack,
                settings: {
                    ...previous.settings,
                    ...formatTrackStats(
                        nextTrack,
                        previous.settings.units,
                        previous.settings.timeBasis,
                        previous.settings.paceLabel,
                    ),
                    title: nextTrack.name || file.name.replace(/\.gpx$/i, ""),
                    location: "",
                },
            }));
            mapView.current = undefined;
            setIsDemo(false);
            setFileName(file.name);
            setFitRequest((value) => value + 1);
            setDownloaded(false);
        } catch (caught) {
            if (sequence === importSequence.current) {
                setError(
                    caught instanceof Error
                        ? caught.message
                        : "This file could not be opened. Please choose a valid GPX file.",
                );
                setMobilePreviewExpanded(false);
            }
        } finally {
            if (sequence === importSequence.current) setImporting(false);
            if (fileInput.current) fileInput.current.value = "";
        }
    };

    const fileChanged = (event: ChangeEvent<HTMLInputElement>) =>
        void importFile(event.target.files?.[0]);
    const fileDropped = (event: DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        setDragging(false);
        if (event.dataTransfer.files.length > 1) {
            setErrorSource("import");
            setError("Choose one GPX file at a time.");
            return;
        }
        void importFile(event.dataTransfer.files[0]);
    };

    const useExample = () => {
        ++importSequence.current;
        setProject(initialProject());
        setIsDemo(true);
        setFileName("Lietzensee example.gpx");
        setError("");
        setImporting(false);
        setDownloaded(false);
        mapView.current = undefined;
        setFitRequest((value) => value + 1);
    };

    const changeUnits = (units: Units) => {
        const { distance, duration, pace } = formatTrackStats(
            track,
            units,
            settings.timeBasis,
            settings.paceLabel,
        );
        updateSettings({ units, distance, duration, pace });
    };
    const changeStatistic = (paceLabel: PosterSettings["paceLabel"]) =>
        updateSettings({
            paceLabel,
            pace: formatTrackStats(
                track,
                settings.units,
                settings.timeBasis,
                paceLabel,
            ).pace,
        });
    const changeTimeBasis = (timeBasis: TimeBasis) => {
        if (timeBasis === settings.timeBasis) return;
        const { duration, pace } = formatTrackStats(
            track,
            settings.units,
            timeBasis,
            settings.paceLabel,
        );
        updateSettings({ timeBasis, duration, pace });
    };
    const viewChanged = useCallback((view: MapView) => {
        mapView.current = view;
    }, []);
    const statusChanged = useCallback(
        (status: "loading" | "ready" | "error") => setMapStatus(status),
        [],
    );

    const selectTab = (tab: EditorTab) => {
        setActiveTab(tab);
        setMobilePreviewExpanded(false);
    };

    const download = async () => {
        setError("");
        setErrorSource("export");
        setExporting(true);
        setDownloaded(false);
        setExportProgress(
            sharing ? "Preparing your image…" : "Preparing your print…",
        );
        try {
            const { exportPoster } = await import("../lib/export");
            await exportPoster({
                track,
                settings,
                view: mapView.current,
                format: sharing ? "png" : format,
                dpi,
                onProgress: setExportProgress,
            });
            setDownloaded(true);
        } catch (caught) {
            setError(
                caught instanceof Error
                    ? caught.message
                    : sharing
                        ? "Your image could not be exported. Try again."
                        : "Your print could not be exported. Try again at 150 DPI.",
            );
        } finally {
            setExporting(false);
            setExportProgress("");
        }
    };

    return (
        <div className="app-shell flex h-dvh flex-col overflow-hidden bg-surface">
            <a
                className="skip-link absolute top-2 left-3 z-100 translate-y-[-160%] rounded-lg border border-evergreen bg-white px-4 py-2.5 text-control font-medium text-evergreen shadow-md focus:translate-y-0"
                href="#print-studio"
            >
                Skip to the print studio
            </a>

            <header className="site-header shrink-0 border-b border-border-subtle bg-white shadow-[0_1px_0_rgba(23,47,42,0.03)]">
                <div className="header-inner mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-8 wide:max-w-360 tablet:px-5 mobile:h-12.5 mobile:px-3.5 small:px-3">
                    <a
                        href="/"
                        className="wordmark flex shrink-0 items-center gap-2 font-display text-[24px] font-semibold tracking-[-1.1px] text-ink no-underline transition-opacity hover:opacity-85 mobile:gap-1.75 mobile:text-[21px] mobile:[&>img]:size-6.5"
                        aria-label="Waymark home"
                    >
                        <img src="/favicon.svg" width="28" height="28" alt="" />
                        <span>
                            waymark<span className="wordmark-dot text-[#e3694b]">.</span>
                        </span>
                    </a>

                    <div className="intro-copy flex min-w-0 items-baseline gap-2.5 text-right mobile:sr-only">
                        <h1
                            id="studio-title"
                            className="m-0 font-display text-[clamp(16px,1.5vw,20px)] leading-[1.2] font-semibold tracking-[-.45px] text-ink"
                        >
                            Every journey deserves a place on your wall.
                        </h1>
                        <p className="m-0 text-label text-muted tablet:hidden">
                            Turn your route into a print worth keeping.
                        </p>
                    </div>

                    <div className="mobile-header-actions hidden shrink-0 items-center gap-1.5 mobile:flex">
                        <PrimaryButton
                            compact
                            className="min-h-8.5! px-3! py-1.5! text-caption!"
                            onClick={() => fileInput.current?.click()}
                            disabled={importing || exporting}
                        >
                            <FileUp size={14} />
                            <span>
                                {importing
                                    ? "Opening…"
                                    : isDemo
                                        ? "Choose GPX"
                                        : "Change file"}
                            </span>
                        </PrimaryButton>
                        <button
                            type="button"
                            className="grid size-9 place-items-center rounded-lg border border-border-subtle bg-white text-[#3b5248] hover:border-[#b2c7be] hover:bg-evergreen-soft/50 hover:text-evergreen"
                            aria-label="How it works"
                            title="How it works"
                            onClick={() => infoDialog.current?.showModal()}
                        >
                            <Info size={16} />
                        </button>
                    </div>
                </div>
            </header>

            <main className="main-shell mx-auto flex min-h-0 w-full max-w-7xl flex-1 flex-col px-8 py-4 wide:max-w-360 tablet:px-5 tablet:py-3.5 mobile:px-2.5 mobile:pt-2 mobile:pb-0 small:px-2">
                <section
                    id="print-studio"
                    className="studio-grid grid min-h-0 flex-1 grid-cols-[348px_minmax(0,1fr)] gap-5.5 wide:grid-cols-[372px_minmax(0,1fr)] wide:gap-6.5 tablet:grid-cols-[316px_minmax(0,1fr)] tablet:gap-4 mobile:flex mobile:flex-col mobile:gap-2"
                    aria-label="Print studio"
                    aria-busy={exporting}
                >
                    <aside
                        className={`editor-panel flex min-h-0 min-w-0 flex-col overflow-hidden rounded-2xl border border-border-subtle bg-white shadow-[0_1px_2px_rgba(23,47,42,0.04),0_8px_24px_rgba(23,47,42,0.035)] mobile:w-full mobile:rounded-b-none mobile:border-b-0 mobile:shadow-[0_-4px_20px_rgba(23,47,42,0.06)] ${mobilePreviewExpanded ? "mobile:shrink-0" : "mobile:flex-1"}`}
                    >
                        <nav
                            className="editor-tabs grid shrink-0 grid-cols-3 border-b border-[#e4ece8] bg-white px-2.5"
                            aria-label="Editor sections"
                        >
                            {(
                                [
                                    { id: "route", label: "Route", icon: Route },
                                    { id: "design", label: "Design", icon: Palette },
                                    { id: "details", label: "Details", icon: Type },
                                ] as const
                            ).map(({ id, label, icon: Icon }) => (
                                <button
                                    key={id}
                                    type="button"
                                    className="editor-tab relative flex min-h-11.5 items-center justify-center gap-1.75 border-0 border-b-2 border-transparent bg-transparent px-1 pt-2.75 pb-2.5 text-control font-medium text-muted hover:text-ink aria-pressed:border-evergreen aria-pressed:font-semibold aria-pressed:text-evergreen mobile:min-h-11 mobile:pt-2.25 mobile:pb-2"
                                    aria-pressed={activeTab === id}
                                    onClick={() => selectTab(id)}
                                >
                                    <Icon size={16} strokeWidth={activeTab === id ? 2.1 : 1.75} />
                                    <span>{label}</span>
                                </button>
                            ))}
                        </nav>

                        <div
                            className={`editor-body studio-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-5.5 py-4 tablet:px-4.5 mobile:px-4 mobile:py-3.5 small:px-3.5 ${mobilePreviewExpanded ? "mobile:hidden" : ""}`}
                        >
                            {error && errorSource === "import" && (
                                <div className="editor-error mb-3.5">
                                    <ErrorNotice onDismiss={() => setError("")}>
                                        {error}
                                    </ErrorNotice>
                                </div>
                            )}

                            {activeTab === "route" && (
                                <div className="tab-content flex flex-col gap-3">
                                    <SectionHeading title="Start with your story">
                                        Bring the route. We’ll make it a keepsake.
                                    </SectionHeading>
                                    <div
                                        className="upload-zone flex flex-col items-center rounded-xl border-[1.5px] border-dashed border-[#b8cfc6] bg-[#f5faf7] px-4 pt-4 pb-3.5 transition-[background-color,border-color,transform] duration-150 data-[dragging=true]:scale-[1.01] data-[dragging=true]:border-evergreen data-[dragging=true]:bg-[#e4f3ec] [&>p]:mt-2 [&>p]:mb-0.5 [&>p]:text-label [&>p]:text-muted"
                                        data-dragging={dragging}
                                        onDragOver={(event) => {
                                            event.preventDefault();
                                            setDragging(true);
                                        }}
                                        onDragLeave={(event) => {
                                            if (
                                                !event.currentTarget.contains(
                                                    event.relatedTarget as Node,
                                                )
                                            )
                                                setDragging(false);
                                        }}
                                        onDrop={fileDropped}
                                    >
                                        <span className="upload-icon mb-2.5 grid size-10 place-items-center rounded-xl border border-[#d6e6de] bg-white text-evergreen shadow-[0_2px_6px_rgba(23,47,42,0.06)]">
                                            {importing ? (
                                                <LoaderCircle size={22} className="animate-spin" />
                                            ) : (
                                                <FileUp size={22} strokeWidth={1.65} />
                                            )}
                                        </span>
                                        <PrimaryButton
                                            className="upload-button"
                                            onClick={() => fileInput.current?.click()}
                                            disabled={importing || exporting}
                                        >
                                            {importing ? "Opening your route…" : "Choose GPX file"}
                                            {!importing && <ArrowUpRight size={16} />}
                                        </PrimaryButton>
                                        <p>or drop your file here</p>
                                        <span className="upload-limit text-caption text-muted">
                                            .gpx files, up to 20 MB
                                        </span>
                                    </div>
                                    <div className="local-note -mt-1 flex items-center justify-center gap-1.5 text-caption text-muted">
                                        <ShieldCheck size={14} className="text-evergreen" />
                                        <span>Your file is read locally in your browser.</span>
                                    </div>
                                    <div className="loaded-route flex items-center gap-3 rounded-xl border border-[#e3eae6] bg-[#f8fbf9] px-3.25 py-2.5">
                                        <div className="loaded-route-icon grid size-9 shrink-0 place-items-center rounded-lg bg-evergreen-soft text-evergreen">
                                            <FileCheck2 size={18} />
                                        </div>
                                        <div className="loaded-route-name min-w-0 flex-1 [&>strong]:block [&>strong]:truncate [&>strong]:text-label [&>strong]:font-semibold [&>strong]:text-ink [&>span]:mt-0.5 [&>span]:block [&>span]:text-caption [&>span]:text-muted">
                                            <strong title={fileName}>{fileName}</strong>
                                            <span>
                                                {isDemo
                                                    ? "Example route · try the controls"
                                                    : `${track.pointCount.toLocaleString()} GPS points · ready to design`}
                                            </span>
                                        </div>
                                        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[#dff0e8] text-evergreen">
                                            <Check
                                                size={13}
                                                strokeWidth={2.75}
                                                className="loaded-check"
                                            />
                                        </span>
                                    </div>
                                    <div className="route-summary grid grid-cols-2 gap-2.5 [&>div]:grid [&>div]:grid-cols-[18px_1fr] [&>div]:gap-x-1.75 [&>div]:gap-y-0.5 [&>div]:rounded-xl [&>div]:border [&>div]:border-[#e5ece8] [&>div]:bg-[#fafcfb] [&>div]:px-3 [&>div]:py-2.25 [&_svg]:self-center [&_svg]:text-evergreen/75 [&_strong]:text-control [&_strong]:font-semibold [&_strong]:text-ink [&_strong]:tabular-nums [&_span]:col-start-2 [&_span]:text-caption [&_span]:text-muted">
                                        <div>
                                            <Route size={15} />
                                            <strong>
                                                {formatTrackStats(track, settings.units).distance}
                                            </strong>
                                            <span>Distance</span>
                                        </div>
                                        <div>
                                            <Mountain size={15} />
                                            <strong>
                                                {track.elevationGainM !== undefined
                                                    ? `${Math.round(track.elevationGainM * (settings.units === "imperial" ? 3.28084 : 1))} ${settings.units === "imperial" ? "ft" : "m"}`
                                                    : "—"}
                                            </strong>
                                            <span>Elevation gain</span>
                                        </div>
                                    </div>
                                    <FieldGroup label="Measurement units">
                                        <SegmentedControl<Units>
                                            value={settings.units}
                                            options={[
                                                { value: "metric", label: "Kilometers" },
                                                { value: "imperial", label: "Miles" },
                                            ]}
                                            onChange={changeUnits}
                                        />
                                    </FieldGroup>
                                    <p className="small-help -mt-1.5 text-caption leading-[1.5] text-muted">
                                        Change units before editing your statistics; switching units
                                        restores the calculated values.
                                    </p>
                                    {!isDemo && (
                                        <TextButton
                                            className="example-button justify-center"
                                            onClick={useExample}
                                        >
                                            Try the example route
                                        </TextButton>
                                    )}
                                    <StepButton onClick={() => selectTab("design")}>
                                        Make it yours
                                        <Palette size={16} />
                                    </StepButton>
                                </div>
                            )}

                            {activeTab === "design" && (
                                <div className="tab-content flex flex-col gap-3.5">
                                    <SectionHeading title="Find your look">
                                        A little color. A whole lot of you.
                                    </SectionHeading>
                                    <TemplatePicker
                                        value={settings.template}
                                        onChange={(template) => updateSettings({ template })}
                                    />
                                    <PalettePicker
                                        value={settings.palette}
                                        onChange={(palette, colors) =>
                                            updateSettings({ palette, colors })
                                        }
                                    />
                                    <div className="field-group flex min-w-0 flex-col gap-1.75">
                                        <div className="field-label-row flex items-center justify-between gap-2 [&_label]:text-label [&_label]:font-medium [&_label]:text-[#3b5248] mobile:[&_label]:text-control [&>svg]:text-muted">
                                            <label>Make it your own</label>
                                            <SlidersHorizontal size={14} />
                                        </div>
                                        <ColorFields
                                            colors={settings.colors}
                                            onChange={updateColor}
                                        />
                                    </div>
                                    <div className="field-group flex min-w-0 flex-col gap-1">
                                        <div className="field-label-row flex items-center justify-between gap-2 [&_label]:text-label [&_label]:font-medium [&_label]:text-[#3b5248] mobile:[&_label]:text-control">
                                            <label htmlFor="route-width">Route thickness</label>
                                            <span className="field-value rounded-md bg-[#eef3f1] px-2 py-0.5 text-caption font-semibold text-ink tabular-nums">
                                                {settings.routeWidth}
                                            </span>
                                        </div>
                                        <input
                                            className="studio-range"
                                            style={
                                                {
                                                    "--range-progress": rangeProgress,
                                                } as CSSProperties
                                            }
                                            id="route-width"
                                            type="range"
                                            min="1"
                                            max="7"
                                            step="0.5"
                                            value={settings.routeWidth}
                                            onChange={(event) =>
                                                updateSettings({
                                                    routeWidth: Number(event.target.value),
                                                })
                                            }
                                        />
                                    </div>
                                    <div className="toggle-group flex flex-col gap-1 border-t border-[#ebf0ed] pt-2.5">
                                        <Toggle
                                            label="Start & finish markers"
                                            checked={settings.showMarkers}
                                            onChange={(value) =>
                                                updateSettings({ showMarkers: value })
                                            }
                                        />
                                        <Toggle
                                            label="Map labels"
                                            checked={settings.showMapLabels}
                                            onChange={(value) =>
                                                updateSettings({ showMapLabels: value })
                                            }
                                        />
                                    </div>
                                    <StepButton onClick={() => selectTab("details")}>
                                        Add the little details
                                        <Type size={16} />
                                    </StepButton>
                                </div>
                            )}

                            {activeTab === "details" && (
                                <div className="tab-content flex flex-col gap-3">
                                    <SectionHeading title="More than a line on a map">
                                        Put the memory into words.
                                    </SectionHeading>
                                    <TextField
                                        label="Title"
                                        value={settings.title}
                                        onChange={(title) => updateSettings({ title })}
                                        placeholder="A day to remember"
                                        maxLength={65}
                                    />
                                    <TextField
                                        label="Location"
                                        value={settings.location}
                                        onChange={(location) => updateSettings({ location })}
                                        placeholder="Where did your journey take you?"
                                        maxLength={65}
                                    />
                                    <TextField
                                        label="Date"
                                        value={settings.date === "—" ? "" : settings.date}
                                        onChange={(date) => updateSettings({ date })}
                                        placeholder="Add the date"
                                        maxLength={45}
                                    />
                                    <div className="details-rule my-0.5 h-px bg-[#e7edea]" />
                                    <div className="toggle-group flex flex-col gap-1">
                                        <Toggle
                                            label="Show date"
                                            checked={settings.showDate}
                                            onChange={(value) => updateSettings({ showDate: value })}
                                        />
                                        <Toggle
                                            label="Show statistics"
                                            checked={settings.showStats}
                                            onChange={(value) => updateSettings({ showStats: value })}
                                        />
                                    </div>
                                    {settings.showStats && (
                                        <>
                                            <FieldGroup label="Time basis">
                                                <SegmentedControl<TimeBasis>
                                                    label="Time basis"
                                                    value={settings.timeBasis}
                                                    options={[
                                                        { value: "moving", label: "Moving" },
                                                        { value: "elapsed", label: "Elapsed" },
                                                    ]}
                                                    onChange={changeTimeBasis}
                                                />
                                            </FieldGroup>
                                            <TextField
                                                label="Distance"
                                                value={settings.distance}
                                                onChange={(distance) => updateSettings({ distance })}
                                                maxLength={25}
                                            />
                                            <TextField
                                                label="Duration"
                                                value={
                                                    settings.duration === "—" ? "" : settings.duration
                                                }
                                                onChange={(duration) => updateSettings({ duration })}
                                                placeholder="Add your time"
                                                maxLength={25}
                                            />
                                            <FieldGroup
                                                label="Third statistic"
                                                htmlFor="statistic-type"
                                            >
                                                <SelectControl
                                                    id="statistic-type"
                                                    value={settings.paceLabel}
                                                    onChange={(event) =>
                                                        changeStatistic(
                                                            event.target.value as PosterSettings["paceLabel"],
                                                        )
                                                    }
                                                >
                                                    <option value="Pace">Average pace</option>
                                                    <option value="Avg. speed">Average speed</option>
                                                </SelectControl>
                                            </FieldGroup>
                                            <TextField
                                                label={
                                                    settings.paceLabel === "Pace"
                                                        ? "Pace"
                                                        : "Average speed"
                                                }
                                                value={settings.pace === "—" ? "" : settings.pace}
                                                onChange={(pace) => updateSettings({ pace })}
                                                placeholder={
                                                    settings.paceLabel === "Pace"
                                                        ? "e.g. 5:30 /km"
                                                        : "e.g. 12.5 km/h"
                                                }
                                                maxLength={25}
                                            />
                                            <p className="small-help -mt-1 text-caption leading-[1.5] text-muted">
                                                {!timingAvailable
                                                    ? "This GPX has missing or invalid timestamps. Enter your own duration and pace or speed."
                                                    : settings.timeBasis === "moving"
                                                        ? "Estimated moving time excludes pauses and gaps."
                                                        : "Elapsed time includes stops and recording gaps."}{" "}
                                                Switching time basis restores the calculated duration
                                                and pace or speed.
                                            </p>
                                        </>
                                    )}
                                </div>
                            )}
                        </div>

                        <div
                            className={`download-panel relative z-10 shrink-0 border-t border-[#dde6e2] bg-[#f6f9f8] px-5.5 pt-3.5 pb-3 shadow-[0_-4px_14px_rgba(23,47,42,0.04)] tablet:px-4.5 mobile:px-3.5 mobile:pt-2 mobile:pb-2 small:px-3 ${mobilePreviewExpanded ? "mobile:hidden" : ""}`}
                        >
                            <div className="download-heading mb-2.5 flex items-center gap-2 mobile:hidden [&>svg]:text-evergreen [&>h2]:m-0 [&>h2]:font-display [&>h2]:text-[16px] [&>h2]:font-semibold [&>h2]:text-ink">
                                <Download size={16} />
                                <h2>{sharing ? "Ready to share" : "Ready for your wall"}</h2>
                            </div>
                            {!sharing && (
                                <div className="export-options grid grid-cols-[1fr_104px] items-center gap-2 mobile:grid-cols-[1fr_102px] mobile:gap-1.5">
                                    <SegmentedControl<ExportFormat>
                                        className="format-control"
                                        label="Download format"
                                        value={format}
                                        options={[
                                            { value: "pdf", label: "PDF" },
                                            { value: "png", label: "PNG" },
                                        ]}
                                        onChange={(value) => {
                                            setFormat(value);
                                            setDownloaded(false);
                                        }}
                                    />
                                    <SelectControl
                                        compact
                                        aria-label="Print quality"
                                        value={dpi}
                                        onChange={(event) => {
                                            setDpi(Number(event.target.value) as 150 | 300);
                                            setDownloaded(false);
                                        }}
                                    >
                                        <option value="300">300 DPI</option>
                                        <option value="150">150 DPI</option>
                                    </SelectControl>
                                </div>
                            )}
                            <p className="export-dimensions mt-2 mb-2.25 flex flex-wrap items-baseline justify-between gap-1.5 text-label text-muted mobile:mt-1 mobile:mb-1.5 mobile:text-[11.5px]">
                                <span className="font-medium">
                                    {sharing
                                        ? `${shareSize.name} · PNG`
                                        : `${dimensions.widthMm / 10} × ${dimensions.heightMm / 10} cm`}
                                </span>
                                <span className="font-display text-[16px] leading-normal font-semibold text-ink tabular-nums mobile:text-[13px]">
                                    {pixelWidth.toLocaleString()} × {pixelHeight.toLocaleString()}{" "}
                                    px
                                </span>
                            </p>
                            <PrimaryButton
                                className="download-button w-full mobile:min-h-10! mobile:py-2! mobile:text-control!"
                                onClick={() => void download()}
                                disabled={exporting || importing || mapStatus !== "ready"}
                            >
                                {exporting ? (
                                    <LoaderCircle size={17} className="animate-spin" />
                                ) : downloaded ? (
                                    <Check size={17} />
                                ) : (
                                    <Download size={17} />
                                )}
                                {exporting
                                    ? sharing
                                        ? "Creating your image…"
                                        : "Creating your print…"
                                    : downloaded
                                        ? "Download again"
                                        : sharing
                                            ? "Download PNG"
                                            : "Download print"}
                            </PrimaryButton>
                            <p
                                className="download-status mt-1.75 min-h-3.5 text-center text-caption leading-[1.45] text-muted wrap-anywhere mobile:mt-1 mobile:min-h-0 mobile:text-[11px] mobile:leading-tight"
                                role="status"
                            >
                                {exporting
                                    ? exportProgress
                                    : downloaded
                                        ? sharing
                                            ? "Your image is ready to share."
                                            : "Your print is ready. Enjoy every mile of it."
                                        : mapStatus === "loading"
                                            ? "Loading your route map…"
                                            : mapStatus === "error"
                                                ? "Reconnect to load the map before downloading."
                                                : sharing
                                                    ? "Save the image, then upload it to your app."
                                                    : "Print at actual size, with scaling set to 100%."}
                            </p>
                            {error && errorSource === "export" && (
                                <div className="message-area mt-2.5 mobile:empty:mt-0">
                                    <ErrorNotice onDismiss={() => setError("")}>
                                        {error}
                                    </ErrorNotice>
                                </div>
                            )}
                        </div>
                    </aside>

                    <div
                        className={`preview-column mobile-preview-slot flex min-h-0 min-w-0 flex-col mobile:-order-1 mobile:w-full ${mobilePreviewExpanded ? "mobile:flex-1" : "mobile:h-[42dvh] mobile:min-h-58 mobile:max-h-105 mobile:shrink-0"}`}
                    >
                        <div className="preview-panel flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-border-subtle bg-white shadow-[0_1px_2px_rgba(23,47,42,0.04),0_8px_24px_rgba(23,47,42,0.035)]">
                            <FormatControls
                                settings={settings}
                                onChange={(patch) => {
                                    updateSettings(patch);
                                    if (patch.outputMode) setError("");
                                }}
                            />
                            <div
                                className="preview-stage group relative flex min-h-0 flex-1 flex-col items-center border-t border-[#e1e9e6] px-8 pt-13 pb-3.5 tablet:px-5 mobile:px-4 mobile:pt-11 mobile:pb-2 small:px-3"
                                data-orientation={
                                    (
                                        sharing
                                            ? shareSize.width > shareSize.height
                                            : settings.orientation === "landscape"
                                    )
                                        ? "landscape"
                                        : "portrait"
                                }
                                data-map-status={mapStatus}
                            >
                                <div className="absolute top-2.75 right-2.75 z-10 flex items-center gap-1.5 mobile:top-2 mobile:right-2">
                                    <button
                                        type="button"
                                        className="fit-button flex min-h-8.5 items-center gap-1.5 rounded-full border border-[#d4dfdb] bg-white/92 px-3 py-1 text-caption font-medium text-[#24423a] shadow-[0_2px_8px_rgba(23,47,42,0.08)] backdrop-blur-xs hover:border-evergreen/45 hover:bg-white hover:text-evergreen active:scale-[0.98] mobile:min-h-8 mobile:px-2.5"
                                        onClick={() => setFitRequest((value) => value + 1)}
                                        title="Center the route on the map"
                                    >
                                        <Maximize2 size={13} />
                                        <span>Fit route</span>
                                    </button>
                                    <button
                                        type="button"
                                        className="hidden min-h-8 min-w-8 items-center justify-center rounded-full border border-[#d4dfdb] bg-white/92 text-[#24423a] shadow-[0_2px_8px_rgba(23,47,42,0.08)] backdrop-blur-xs hover:border-evergreen/45 hover:bg-white hover:text-evergreen active:scale-[0.98] mobile:inline-flex"
                                        aria-label={
                                            mobilePreviewExpanded
                                                ? "Collapse preview"
                                                : "Expand preview"
                                        }
                                        aria-pressed={mobilePreviewExpanded}
                                        title={
                                            mobilePreviewExpanded
                                                ? "Show controls"
                                                : "Expand preview"
                                        }
                                        onClick={() =>
                                            setMobilePreviewExpanded((expanded) => !expanded)
                                        }
                                    >
                                        {mobilePreviewExpanded ? (
                                            <ChevronUp size={15} />
                                        ) : (
                                            <ChevronDown size={15} />
                                        )}
                                    </button>
                                </div>

                                <div className="poster-viewport relative flex min-h-0 w-full flex-1 items-center justify-center">
                                    <div
                                        className="poster-holder shadow-[0_2px_4px_rgba(23,42,40,0.06),0_12px_28px_rgba(23,42,40,0.12),0_26px_52px_-12px_rgba(23,42,40,0.14)]"
                                        style={
                                            { "--poster-ratio": posterRatio } as CSSProperties
                                        }
                                        data-testid="poster-preview"
                                    >
                                        <PosterPreview
                                            key={mapRetry}
                                            track={track}
                                            settings={settings}
                                            fitRequest={fitRequest}
                                            onViewChange={viewChanged}
                                            onStatusChange={statusChanged}
                                        />
                                    </div>
                                </div>

                                {mapStatus === "error" && (
                                    <div
                                        className="map-error-note mt-2.5 flex shrink-0 flex-col gap-1.5 rounded-lg border border-[#efc9be] bg-[#fff4f0] px-3 py-2 text-center text-caption text-[#943e2c] [&>button]:min-h-8 [&>button]:rounded-md [&>button]:border [&>button]:border-[#e6c4b8] [&>button]:bg-white [&>button]:px-2.5 [&>button]:py-1 [&>button]:font-medium [&>button]:text-inherit [&>button]:hover:bg-[#fff9f7]"
                                        role="status"
                                    >
                                        <span>
                                            The map couldn’t load. Check your connection and try
                                            again.
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setMapStatus("loading");
                                                setMapRetry((value) => value + 1);
                                            }}
                                        >
                                            Reload map
                                        </button>
                                    </div>
                                )}

                                <div className="preview-hint mt-3 flex shrink-0 items-center justify-center gap-1.5 text-center text-caption leading-normal font-medium text-muted mobile:mt-2 mobile:text-[11px]">
                                    <Map size={13} />
                                    <span className="hint-pointer">
                                        Drag to frame. Scroll to zoom.
                                    </span>
                                    <span className="hint-touch">
                                        Drag to frame. Pinch to zoom.
                                    </span>
                                </div>
                            </div>
                            <div className="preview-footnote flex shrink-0 items-center justify-between gap-4 border-t border-[#e1e9e6] bg-white px-5 py-2.25 font-sans text-caption font-normal text-muted tablet:px-4 mobile:hidden">
                                <span className="flex items-center gap-1.75">
                                    <Layers3 size={14} className="text-evergreen/80" />
                                    {sharing
                                        ? settings.shareSize === "story"
                                            ? "Space for Story controls above and below."
                                            : "Sized for sharing. Ready for your feed."
                                        : "Designed to look as good on paper."}
                                </span>
                                <button
                                    type="button"
                                    className="how-button inline-flex min-h-8 items-center gap-1.5 rounded-md border-0 bg-transparent px-2 py-1 -mx-2 font-medium text-[#3b5248] hover:bg-evergreen-soft/60 hover:text-evergreen"
                                    onClick={() => infoDialog.current?.showModal()}
                                >
                                    <Info size={14} />
                                    How it works
                                </button>
                            </div>
                        </div>
                    </div>
                </section>
                <input
                    ref={fileInput}
                    type="file"
                    name="file"
                    accept=".gpx,application/gpx+xml,application/xml,text/xml"
                    aria-label="Upload GPX file"
                    className="sr-only"
                    tabIndex={-1}
                    onChange={fileChanged}
                />
            </main>

            <footer className="site-footer mx-auto grid w-full max-w-7xl shrink-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 px-8 pb-2.5 text-caption text-muted wide:max-w-360 tablet:px-5 mobile:hidden">
                <span>For the journeys that stay with you.</span>
                <span className="footer-credit flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center">
                    <span>Created by Tamer Aktas</span>
                    <span aria-hidden="true">·</span>
                    <a
                        href="https://github.com/tameraktasTU/waymark"
                        target="_blank"
                        rel="noreferrer"
                        className="font-medium text-[#3b5248] underline underline-offset-2 hover:text-evergreen"
                    >
                        GitHub
                    </a>
                </span>
                <TextButton
                    caption
                    muted
                    className="min-h-7! justify-self-end"
                    onClick={() => infoDialog.current?.showModal()}
                >
                    Maps, privacy & printing
                    <ArrowUpRight size={13} />
                </TextButton>
            </footer>

            <InfoDialog dialogRef={infoDialog} />
        </div>
    );
}
