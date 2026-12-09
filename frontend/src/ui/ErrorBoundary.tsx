import { Component, type ReactNode } from "react";
import { href } from "../nav/route";

/**
 * Last line of defence: if a screen throws while rendering, show a calm message
 * with a way back instead of a blank page. Resets when the route changes.
 */
export class ErrorBoundary extends Component<{ children: ReactNode; resetKey: string }, { failed: boolean; key: string }> {
  state = { failed: false, key: this.props.resetKey };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  static getDerivedStateFromProps(props: { resetKey: string }, state: { failed: boolean; key: string }) {
    return props.resetKey !== state.key ? { failed: false, key: props.resetKey } : null;
  }

  componentDidCatch(error: unknown) {
    console.error(error);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    const te = document.documentElement.lang === "te";
    return (
      <main className="screen">
        <div className="notice error" role="alert">
          <p>
            <strong>{te ? "ఈ పేజీలో ఏదో పొరపాటు జరిగింది." : "Something went wrong on this page."}</strong>
          </p>
          <p>
            <a href={href.today} onClick={() => this.setState({ failed: false })}>
              {te ? "ఈరోజుకు వెళ్ళండి" : "Go to Today"}
            </a>{" "}
            ·{" "}
            <button type="button" className="link" onClick={() => window.location.reload()}>
              {te ? "మళ్ళీ లోడ్ చేయి" : "Reload"}
            </button>
          </p>
        </div>
      </main>
    );
  }
}
