import React from 'react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || 'An unexpected error occurred.' };
  }

  override componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('BrainBuzzPakistan ErrorBoundary caught:', error, info);
  }

  override render() {
    if (this.state.hasError) {
      let isUrdu = false;
      try {
        isUrdu = localStorage.getItem('brainbuzz_lang') === 'ur';
      } catch {
        isUrdu = false;
      }
      let displayMsg = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message);
        if (parsed && parsed.error) {
          displayMsg = isUrdu
            ? `ڈیٹابیس اجازت یا کنکشن کا مسئلہ: ${parsed.error}`
            : `Database permission or connection issue: ${parsed.error}`;
        }
      } catch {
        // Plain text error
      }
      return (
        <div className="min-h-screen flex items-center justify-center p-6" dir={isUrdu ? 'rtl' : 'ltr'}>
          <div className="bb-panel max-w-lg w-full text-center space-y-4">
            <div className="text-4xl">🐝</div>
            <h2 className="text-2xl font-extrabold">
              {isUrdu ? 'کچھ خرابی پیش آ گئی' : 'Something went wrong'}
            </h2>
            <p className="text-sm text-[var(--mut)] break-words">{displayMsg}</p>
            <button
              className="bb-btn"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.hash = '#home';
                window.location.reload();
              }}
            >
              {isUrdu ? 'BrainBuzzPakistan دوبارہ لوڈ کریں' : 'Reload BrainBuzzPakistan'}
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
