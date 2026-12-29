import { Download, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { site } from "@/data/site";
import { SectionLink } from "./SectionLink";

/** Opens the PDF when it exists. Until then it opens the contact form with the subject filled in. */
export function ResumeButton() {
  return (
    <Button asChild variant="outline">
      {site.resume.available
        ? <a href={site.resume.path} download><Download />Download Resume</a>
        : <SectionLink to="contact" subject="Resume request"><FileText />Request Resume</SectionLink>}
    </Button>
  );
}
