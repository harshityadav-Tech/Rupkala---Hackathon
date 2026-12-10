import React, { Component, ErrorInfo, ReactNode } from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error in Rupkala UI:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF5EE] text-[#1D3557] flex items-center justify-center p-6 text-center font-sans">
          <div className="glass-panel max-w-md w-full p-8 rounded-3xl border border-[#DAC59E] shadow-xl">
            <span className="text-4xl block mb-3">🪔</span>
            <h2 className="text-xl font-black mb-2 text-terracotta-700">रुपकला (Rupkala)</h2>
            <p className="text-sm text-gray-600 mb-4">
              Something went wrong loading the component.
            </p>
            {this.state.error && (
              <pre className="text-xs bg-red-50 text-red-700 p-3 rounded-xl mb-4 text-left overflow-x-auto">
                {this.state.error.message}
              </pre>
            )}
            <button
              onClick={() => {
                localStorage.clear();
                window.location.reload();
              }}
              className="px-5 py-2.5 rounded-xl bg-terracotta-500 text-white font-bold text-sm shadow-md hover:bg-terracotta-600 transition-colors"
            >
              🔄 Refresh & Reload App
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);
