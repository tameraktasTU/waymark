import { memo } from "react";
import { Route, ShieldCheck, X } from "lucide-react";
import type { RefObject } from "react";

const HOW_STEPS = [
    {
        title: "Bring your route",
        body: "Export a GPX file from your fitness app or GPS device, then choose it here. Runs, rides, and hiking routes all work.",
    },
    {
        title: "Make it your own",
        body: "Choose a layout, change the colors, and add the details you want to remember. Every change appears in the preview.",
    },
    {
        title: "Give it a place",
        body: "Download a PNG or PDF. Print at the chosen paper size with scaling set to 100%. For larger prints, 300 DPI gives the most detail; 150 DPI uses less memory. Or switch to Share for a PNG sized for an Instagram post, square image, Story, or wide image.",
    },
];

const InfoDialog = memo(function InfoDialog({
    dialogRef,
}: {
    dialogRef: RefObject<HTMLDialogElement | null>;
}) {
    return (
        <dialog
            ref={dialogRef}
            className="info-dialog fixed inset-0 m-auto max-h-[calc(100%-40px)] w-[min(560px,calc(100%-30px))] overflow-y-auto rounded-2xl border border-border-subtle bg-white p-0 text-ink shadow-[0_24px_64px_rgba(18,41,36,0.22),0_4px_14px_rgba(18,41,36,0.08)] backdrop:bg-[#14332d]/45 backdrop:backdrop-blur-[3px]"
            aria-labelledby="info-title"
            onClick={(event) => {
                if (event.target === event.currentTarget) dialogRef.current?.close();
            }}
        >
            <div className="dialog-content relative p-8 mobile:p-6 small:px-5 small:py-6">
                <button
                    type="button"
                    className="dialog-close absolute top-4 right-4 grid size-10 place-items-center rounded-full border-0 bg-transparent text-[#5c7368] hover:bg-[#edf3f0] hover:text-ink"
                    aria-label="Close information"
                    onClick={() => dialogRef.current?.close()}
                >
                    <X size={20} />
                </button>
                <span className="dialog-icon grid size-11.5 place-items-center rounded-xl border border-[#d6e6de] bg-evergreen-soft text-evergreen">
                    <Route size={22} />
                </span>
                <h2
                    id="info-title"
                    className="mt-4.5 mb-2 font-display text-[26px] leading-[1.18] font-semibold tracking-[-.6px] text-ink small:text-[23px]"
                >
                    Your journey, beautifully framed.
                </h2>
                <p className="dialog-intro text-control leading-[1.6] text-muted">
                    A few simple steps from GPS points to a personal keepsake.
                </p>
                <ol className="how-steps my-6 list-none space-y-4 p-0">
                    {HOW_STEPS.map((step, index) => (
                        <li key={step.title} className="flex items-start gap-3.5">
                            <span
                                className="mt-0.5 grid size-6.5 shrink-0 place-items-center rounded-full bg-evergreen-soft font-display text-caption font-semibold text-evergreen tabular-nums"
                                aria-hidden="true"
                            >
                                {index + 1}
                            </span>
                            <div className="min-w-0">
                                <strong className="block text-control font-semibold text-ink">
                                    {step.title}
                                </strong>
                                <p className="mt-1 text-control leading-[1.65] text-muted">
                                    {step.body}
                                </p>
                            </div>
                        </li>
                    ))}
                </ol>
                <div className="dialog-privacy flex items-start gap-3 rounded-xl border border-[#dce8e1] bg-[#f2f7f4] p-4">
                    <ShieldCheck size={20} className="mt-0.5 text-evergreen" />
                    <div>
                        <strong className="text-control font-semibold text-ink">
                            Your route stays on your device.
                        </strong>
                        <p className="mt-1.25 text-label leading-[1.65] text-muted">
                            GPX files and poster settings are processed in this browser. There
                            are no accounts, analytics, or server uploads. Map tiles come from
                            OpenFreeMap, so that provider receives requests for the map area
                            you view. Your work is cleared when you close or reload the page.
                        </p>
                    </div>
                </div>
                <p className="map-credits mt-4 text-caption leading-[1.65] text-muted [&_a]:font-medium [&_a]:text-ink-soft [&_a]:underline [&_a]:underline-offset-2 [&_a]:hover:text-evergreen">
                    Maps use{" "}
                    <a href="https://openfreemap.org/" target="_blank" rel="noreferrer">
                        OpenFreeMap
                    </a>
                    ,{" "}
                    <a href="https://openmaptiles.org/" target="_blank" rel="noreferrer">
                        OpenMapTiles
                    </a>
                    , and{" "}
                    <a
                        href="https://www.openstreetmap.org/copyright"
                        target="_blank"
                        rel="noreferrer"
                    >
                        OpenStreetMap contributors
                    </a>
                    .
                </p>
                <p className="mt-3 border-t border-border-hairline pt-3 text-caption text-muted [&_a]:font-medium [&_a]:text-ink-soft [&_a]:underline [&_a]:underline-offset-2 [&_a]:hover:text-evergreen">
                    Created by Tamer Aktas ·{" "}
                    <a
                        href="https://github.com/tameraktasTU/waymark"
                        target="_blank"
                        rel="noreferrer"
                    >
                        GitHub
                    </a>
                </p>
            </div>
        </dialog>
    );
});

export default InfoDialog;
