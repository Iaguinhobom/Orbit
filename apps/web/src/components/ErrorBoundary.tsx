import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  override state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('ORBIT UI ErrorBoundary:', error.name, info.componentStack);
  }

  override render(): ReactNode {
    if (this.state.hasError) {
      return (
        <main className="orbit-content">
          <div className="orbit-error-box" role="alert">
            <div>
              <h1 style={{ fontSize: '18px', fontWeight: 600 }}>Algo interrompeu a renderização</h1>
              <p style={{ color: 'var(--orbit-text-secondary)', marginTop: '4px' }}>
                Recarregue a página para restabelecer a interface do ORBIT.
              </p>
            </div>
            <button
              type="button"
              className="orbit-btn orbit-btn-primary"
              onClick={() => window.location.reload()}
            >
              Recarregar
            </button>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}
