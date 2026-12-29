import type { CSSProperties, ReactNode } from "react";

/** A callout pinned to a part of a 3D model. `node` is the id of the part. */
export const Tag = ({ node, on, lead, onClick, children }: { node: string; on?: boolean; /** Length of the leader line. */ lead?: string; onClick?: () => void; children: ReactNode }) => (
  <span data-node={node} data-on={!!on} className="tag" style={lead ? { "--lead": lead } as CSSProperties : undefined}>
    {onClick ? <button type="button" aria-pressed={on} onClick={onClick}>{children}</button> : <span>{children}</span>}
  </span>
);
