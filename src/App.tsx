import React from 'react';
import { OSProvider } from './context/OSContext';
import { DesktopShell } from './components/DesktopShell';

interface ErrorState {
  hasError: boolean;
  message: string;
}

class OSErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorState> {
  state: ErrorState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorState {
    return { hasError: true, message: error.message || 'Unexpected workspace error.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="w-screen h-screen flex flex-col items-center justify-center bg-[#070B12] text-slate-100 p-8 text-center">
          <h1 className="font-display text-2xl font-semibold">NEXUS AI OS recovered from an error</h1>
          <p className="mt-2 text-sm text-slate-400 max-w-md">{this.state.message}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-500"
          >
            Reload Workspace
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <OSErrorBoundary>
      <OSProvider>
        <DesktopShell />
      </OSProvider>
    </OSErrorBoundary>
  );
}
