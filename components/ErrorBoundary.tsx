'use client';

import React, { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('DairyFlow ErrorBoundary caught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-background text-on-surface flex items-center justify-center p-gutter-lg">
          <div className="max-w-md w-full bg-surface border border-outline rounded-md p-gutter-xl flex flex-col gap-gutter-md">
            <div className="flex items-center gap-gutter-sm text-error">
              <span className="material-symbols-outlined text-headline-lg" aria-hidden="true">
                error_outline
              </span>
              <h2 className="font-headline text-headline-md text-on-surface">
                Something went wrong
              </h2>
            </div>
            <p className="font-body text-body-md text-on-surface-variant break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="min-h-12 px-gutter-lg rounded-md bg-primary text-on-primary font-label text-label-lg hover:opacity-95 transition-opacity"
            >
              Reload Workspace
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
