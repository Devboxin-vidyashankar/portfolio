import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Stage } from "@/components/3d/Stage";
import { site } from "@/data/site";

export function NotFound() {
  useEffect(() => { document.title = `Page not found | ${site.name}`; }, []);
  return (
    <div className="gutter grid min-h-svh content-center pt-20">
      <div className="frame grid items-center gap-x-10 lg:grid-cols-2">
        <div>
        <h1 className="display text-[clamp(2.25rem,6vw,5rem)]">This page isn't here.</h1>
        <p className="mb-8 mt-5 text-lg text-soft">The address may be mistyped, or the page may have moved.</p>
        <Button asChild><Link to="/">Go to the home page</Link></Button>
        </div>
        <Stage drag scene="contact" className="h-[24rem] lg:h-[34rem]" />
      </div>
    </div>
  );
}
