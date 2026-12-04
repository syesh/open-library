"use client";
import { Component } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
export default class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, errorMessage: "" };
    }
    static getDerivedStateFromError(error) {
        return {
            hasError: true,
            errorMessage: error.message || "An unexpected error occurred.",
        };
    }
    componentDidCatch(error, info) {
        console.error("React ErrorBoundary caught an error:", error, info.componentStack);
    }
    handleReset = () => {
        this.setState({ hasError: false, errorMessage: "" });
    };
    render() {
        if (this.state.hasError) {
            return (<div role="alert" className="mx-auto my-12 max-w-md rounded-xl border border-red-200 bg-red-50 p-6 text-center text-red-900 shadow-xs">
          <AlertCircle className="mx-auto mb-2 h-9 w-9 text-red-500" aria-hidden="true"/>
          <h2 className="font-serif text-base font-bold">
            {this.props.fallbackTitle || "Something went wrong"}
          </h2>
          <p className="mt-1 text-xs text-red-700">{this.state.errorMessage}</p>
          <button type="button" onClick={this.handleReset} className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 transition-colors">
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true"/>
            Try Again
          </button>
        </div>);
        }
        return this.props.children;
    }
}
