import { Component, type ErrorInfo, type ReactNode } from 'react'

type Props = { children: ReactNode; label: string; message?: string }
type State = { error: Error | null }

// Keeps a failing 3D scene (no WebGL, a lost context, bad data) from taking the page down: shows a short message with a retry.
export default class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }
  static getDerivedStateFromError(error: Error): State { return { error } }
  componentDidCatch(error: Error, info: ErrorInfo) { console.error(`[${this.props.label}] could not render`, error, info.componentStack) }
  retry = () => this.setState({ error: null })
  render() {
    if (!this.state.error) return this.props.children
    return (
      <div className="eb" role="alert">
        <p>{this.props.message ?? 'The 3D view could not start on this device.'}</p>
        <button onClick={this.retry}>Try again</button>
      </div>
    )
  }
}
