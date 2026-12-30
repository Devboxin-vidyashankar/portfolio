import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { ChatWidget } from "@/components/chat/ChatWidget";
import { Backdrop } from "@/components/3d/Backdrop";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { useSections } from "@/hooks/useSections";
import { useCampusScroll } from "@/hooks/useCampusScroll";
import { useSmoothScroll } from "@/hooks/useSmoothScroll";
import { scrollToId } from "@/utils/scroll";
import { site } from "@/data/site";
import { Home } from "@/pages/Home";
import { CaseStudy } from "@/pages/CaseStudy";
import { NotFound } from "@/pages/NotFound";

export default function App() {
  const { pathname, hash } = useLocation();
  useSmoothScroll();
  const active = useSections(pathname);
  useCampusScroll(pathname);

  useEffect(() => {
    if (pathname === "/") document.title = `${site.name} | ${site.roles.join(", ")}`;
    // Wait one frame so the new page has its height.
    const f = requestAnimationFrame(() => scrollToId(hash ? hash.slice(1) : null, true));
    return () => cancelAnimationFrame(f);
  }, [pathname, hash]);

  return (
    <>
      <Backdrop />
      <Header active={active} />
      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/work/:slug" element={<CaseStudy />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <ChatWidget />
    </>
  );
}
