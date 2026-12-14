import './Empty.scss';
import type { ReactNode } from "react";

function Empty({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="empty">
      <p className="empty__title">{title}</p>
      <p>{children}</p>
    </div>
  );
}

export default Empty;
