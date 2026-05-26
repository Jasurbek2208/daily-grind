import { Component, type ReactNode, type ErrorInfo } from "react";
import { useTranslation } from "react-i18next";

interface Props {
  children: ReactNode;
  fallback?: (error: Error, reset: () => void) => ReactNode;
}

interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[ErrorBoundary]", error, info.componentStack);
  }

  reset = () => {
    this.setState({ error: null });
  };

  render() {
    if (this.state.error) {
      if (this.props.fallback) {
        return this.props.fallback(this.state.error, this.reset);
      }
      return <DefaultFallback error={this.state.error} reset={this.reset} />;
    }
    return this.props.children;
  }
}

function DefaultFallback({ error, reset }: { error: Error; reset: () => void }) {
  const { t } = useTranslation();
  return (
    <div className='antialiased min-h-screen flex items-center justify-center p-6' style={{ background: "var(--bg)", color: "var(--text)" }} translate='no'>
      <div className='max-w-sm w-full text-center space-y-4'>
        <div className='text-6xl'>💥</div>
        <div className='font-display text-2xl'>{t("errorBoundary.title")}</div>
        <p className='text-sm' style={{ color: "var(--text-dim)" }}>
          {t("errorBoundary.description")}
        </p>
        <details className='text-left text-xs rounded-lg p-3' style={{ background: "var(--card)", color: "var(--text-faint)" }}>
          <summary className='cursor-pointer font-bold'>{t("errorBoundary.technical")}</summary>
          <pre className='mt-2 whitespace-pre-wrap wrap-break-word overflow-auto max-h-32'>{error.message}</pre>
        </details>
        <div className='flex gap-2 justify-center pt-2'>
          <button
            onClick={() => {
              reset();
              window.location.href = "/";
            }}
            className='px-4 py-2.5 rounded-xl text-sm font-bold active:scale-95'
            style={{ background: "var(--primary)", color: "#000" }}
          >
            {t("errorBoundary.goHome")}
          </button>
          <button
            onClick={() => window.location.reload()}
            className='px-4 py-2.5 rounded-xl text-sm font-bold active:scale-95'
            style={{
              background: "var(--card-elev)",
              color: "var(--text)",
              border: "1.5px solid var(--border)",
            }}
          >
            {t("errorBoundary.reload")}
          </button>
        </div>
      </div>
    </div>
  );
}
