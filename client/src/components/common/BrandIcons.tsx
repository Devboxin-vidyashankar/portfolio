import { siGithub } from "simple-icons";

export const GithubIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden><path d={siGithub.path} /></svg>
);
export const LinkedinIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
    <path d="M3 3h18v18H3zM6 10v8h2.6v-8zm1.3-4a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM10.6 10v8h2.6v-4.3c0-1.2.6-1.7 1.4-1.7s1.2.6 1.2 1.7V18h2.6v-4.8c0-2.2-1.2-3.4-2.9-3.4-1.1 0-1.9.5-2.4 1.3V10z" fillRule="evenodd" />
  </svg>
);
