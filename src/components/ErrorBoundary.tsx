import { Component } from "react";
import type { ReactNode } from "react";

interface ErrorBoundaryState {
    hasError: boolean;
}

export default class ErrorBoundary extends Component<
    { children: ReactNode },
    ErrorBoundaryState
> {
    state: ErrorBoundaryState = { hasError: false };

    static getDerivedStateFromError(): ErrorBoundaryState {
        return { hasError: true };
    }

    render() {
        if (!this.state.hasError) return this.props.children;
        return (
            <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-surface p-6 text-center text-ink">
                <img src="/favicon.svg" width="42" height="42" alt="" />
                <h1 className="m-0 font-display text-2xl font-semibold tracking-[-.4px]">
                    Something went wrong in the studio.
                </h1>
                <p className="m-0 max-w-md text-control leading-normal text-muted">
                    Reload the page to start fresh. Your GPX files stay locally on your
                    device and are never uploaded.
                </p>
                <button
                    type="button"
                    onClick={() => window.location.reload()}
                    className="min-h-11 rounded-lg border border-evergreen-dark/25 bg-evergreen px-5 py-2.5 text-control font-medium text-white shadow-[0_1px_2px_rgba(16,87,78,0.22)] hover:bg-evergreen-dark active:scale-98"
                >
                    Reload studio
                </button>
            </main>
        );
    }
}
