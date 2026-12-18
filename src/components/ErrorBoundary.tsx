import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || 'An unexpected error occurred.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF9F6] text-[#141413] flex items-center justify-center px-6">
          <div className="max-w-lg w-full border border-[#E6E2DA] bg-white p-8 space-y-4">
            <p className="text-xs tracking-[0.2em] uppercase text-[#6B1D2F]">Beau Rivage</p>
            <h1 className="font-display text-3xl font-medium">
              We encountered an unexpected interruption.
            </h1>
            <p className="text-sm text-[#5C5852] leading-relaxed">
              Your session and bag remain preserved. Reload the storefront to continue browsing.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-[#141413] text-[#FAF9F6] text-xs font-medium tracking-[0.14em] uppercase hover:bg-[#6B1D2F] transition-colors"
            >
              Reload Storefront
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
