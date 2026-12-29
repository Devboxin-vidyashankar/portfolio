import { Component, Suspense, lazy, useEffect, useState, type ReactNode } from "react";

const World = lazy(() => import("./World"));

function hasWebGL2() {
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
}
const setGl = (v: "on" | "off") => { document.documentElement.dataset.gl = v; };

/** If the 3D fails for any reason, the page keeps working with its lists and drawings (html[data-gl="off"]). */
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { setGl("off"); }
  render() { return this.state.failed ? null : this.props.children; }
}

export function Backdrop() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    // Let the text paint first.
    const t = setTimeout(() => { if (hasWebGL2()) setReady(true); else setGl("off"); }, 60);
    return () => clearTimeout(t);
  }, []);
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-clip">
      <div className="backdrop-wash fixed inset-0" />
      {ready && <SceneBoundary><Suspense fallback={null}><World /></Suspense></SceneBoundary>}
    </div>
  );
}
