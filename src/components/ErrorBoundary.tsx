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
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error) {
    console.error('Application ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0d0907] text-[#f5efe6] flex flex-col items-center justify-center p-6 text-center">
          <div className="max-w-md rounded-2xl bg-[#18100a] border border-amber-500/30 p-6 shadow-2xl">
            <h2 className="text-lg font-bold text-amber-300 mb-2">Safar Beats Encountered an Error</h2>
            <p className="text-xs text-stone-400 mb-4 break-words">{this.state.message}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-5 py-2 rounded-full bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs cursor-pointer"
            >
              Reload Radio
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
