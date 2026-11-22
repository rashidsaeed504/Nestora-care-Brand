import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertCircle, RotateCcw, Home } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public override state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public override componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('[Nestora ErrorBoundary] Uncaught render error:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = '/';
  };

  private handleReload = () => {
    window.location.reload();
  };

  public override render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="flex min-h-[70vh] items-center justify-center bg-cream px-4 py-16">
          <div className="mx-auto max-w-md rounded-4xl bg-sand p-8 text-center shadow-floating sm:p-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-peach text-cocoa">
              <AlertCircle className="h-8 w-8 text-forest" />
            </div>

            <h1 className="mt-6 font-heading text-2xl font-bold text-cocoa sm:text-3xl">
              Something went quietly astray
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-cocoa/80">
              We encountered an unexpected bump while loading this page. Please try refreshing or
              return to the storefront.
            </p>

            {import.meta.env.DEV && this.state.error && (
              <pre className="mt-4 max-h-32 overflow-auto rounded-2xl bg-cream/80 p-3 text-left font-mono text-xs text-cocoa">
                {this.state.error.message}
              </pre>
            )}

            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Button
                variant="primary"
                size="md"
                onClick={this.handleReload}
                icon={<RotateCcw className="h-4 w-4" />}
              >
                Refresh Page
              </Button>
              <Button
                variant="sand"
                size="md"
                onClick={this.handleReset}
                icon={<Home className="h-4 w-4" />}
              >
                Go to Home
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
