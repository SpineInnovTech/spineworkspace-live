"use client";

import { useEffect, useState } from "react";
import { ArrowDown } from "lucide-react";

export function ContinuityHome() {
  const [visible, setVisible] = useState(false);

  const handleScroll = () => {
    const elem = document.querySelector(".iw-continuity-features");
    if (!elem) return;
    const rect = elem.getBoundingClientRect();
    setVisible(rect.top <= window.innerHeight && rect.bottom >= 0);
  };

  useEffect(() => {
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <section className="iw-continuity min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <header className="mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">The Self-Organizing Workspace</h1>
          <p className="text-gray-600 text-lg">
            Discover how governance, Twin intelligence, and the Adaptive Spine work together to
            continuously prepare your work.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div
            className={`iw-continuity-features transform ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"} transition-all duration-700`}
          >
            <div className="p-6 rounded-xl bg-white shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <svg
                  className="w-6 h-6 text-primary"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path d="M12 2v4l2 5a2 2 0 0 0 2-3h-2l-2.5 5a2 2 0 0 0 2 3h4l2-5a2 2 0 0 0-2-3h-2L14 9z" />
                  <circle cx="3" cy="3" r="2" />
                  <circle cx="21" cy="3" r="2" />
                  <circle cx="3" cy="21" r="2" />
                  <circle cx="21" cy="21" r="2" />
                </svg>
              </div>
              <h3 className="text-xl font-medium text-gray-900 mb-2">Adaptive Spine</h3>
              <p className="text-gray-600">
                Continuous operational continuity underneath all projections.
              </p>
            </div>
          </div>

          <div
            className={`iw-continuity-features transform ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"} transition-all duration-700`}
          >
            <div className="p-6 rounded-xl bg-white shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <svg
                  className="w-6 h-6 text-primary"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <circle cx="15.5" cy="15.5" r="1.5" />
                </svg>
              </div>
              <h3 className="text-xl font-medium text-gray-900 mb-2">Governed Execution</h3>
              <p className="text-gray-600">
                Policy-governed actions with approval_required workflow.
              </p>
            </div>
          </div>

          <div
            className={`iw-continuity-features transform ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"} transition-all duration-700`}
          >
            <div className="p-6 rounded-xl bg-white shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <svg
                  className="w-6 h-6 text-primary"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <path d="M9 12l2 2 4-4L49 3" />
                </svg>
              </div>
              <h3 className="text-xl font-medium text-gray-900 mb-2">Contextual Twin</h3>
              <p className="text-gray-600">
                Proactive context-aware AI that understands your work.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-16 p-6 rounded-xl bg-white shadow-md">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Ready to transform your workspace?
          </h2>
          <p className="text-gray-600 mb-6">
            Join the early access waitlist and be among the first to experience the Self-Organizing
            Workspace.
          </p>
          <form className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
              <input
                type="text"
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="Your name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <input
                type="email"
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="you@company.com"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-lg bg-primary py-3 px-4 text-white font-medium hover:bg-primary/90 transition-colors"
            >
              Join Waitlist
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
