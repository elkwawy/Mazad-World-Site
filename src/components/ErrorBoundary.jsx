import { Component } from "react";

// A single app-wide error boundary: one rendering crash used to
// turn the whole site into a white screen. Now the user sees a
// message and a way back home instead.
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch() {
    // Deliberately silent: the error is shown to the user, never
    // logged to a third party.
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 px-4 text-center">
          <h1 className="text-2xl font-bold text-gray-900">
            Something went wrong
          </h1>
          <p className="text-gray-600 max-w-md">
            The page could not be displayed. Please try again or go back
            to the home page.
          </p>
          {this.state.error?.message ? (
            <p className="text-sm text-gray-400 max-w-md break-words">
              {this.state.error.message}
            </p>
          ) : null}
          <div className="flex gap-3">
            <button
              onClick={this.handleRetry}
              className="bg-secondary text-white px-6 py-2 rounded-md hover:bg-secondary/90 transition"
            >
              Try again
            </button>
            <a
              href="/"
              className="bg-gray-200 text-gray-800 px-6 py-2 rounded-md hover:bg-gray-300 transition"
            >
              Go home
            </a>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
