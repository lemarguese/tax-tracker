import './Accordion.scss';
import { useState, type ReactNode } from "react";

export interface AccordionItem {
  id: string;
  title: ReactNode;
  badge?: ReactNode;
  /** When set, an "Open" link (new tab) is shown in the header */
  href?: string;
  hrefLabel?: string;
  content: ReactNode;
}

export interface AccordionProps {
  items: AccordionItem[];
  defaultOpen?: string[];
}

function Accordion ({ items, defaultOpen = [] }: AccordionProps) {
  const [open, setOpen] = useState<string[]>(defaultOpen);

  const toggle = (id: string) =>
    setOpen((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id]));

  return (
    <div className="accordion">
      {items.map((item) => {
        const isOpen = open.includes(item.id);
        return (
          <div className={`accordion__item ${isOpen ? "is-open" : ""}`} key={item.id}>
            <div className="accordion__head">
              <button
                type="button"
                className="accordion__toggle"
                aria-expanded={isOpen}
                aria-controls={`acc-panel-${item.id}`}
                id={`acc-btn-${item.id}`}
                onClick={() => toggle(item.id)}
              >
                <span className="accordion__chevron" aria-hidden="true">›</span>
                <span className="accordion__title">{item.title}</span>
                {item.badge}
              </button>
              {item.href && (
                <a
                  className="accordion__open"
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                >
                  {item.hrefLabel ?? "Open"} ↗
                </a>
              )}
            </div>
            {isOpen && (
              <div
                className="accordion__panel"
                role="region"
                id={`acc-panel-${item.id}`}
                aria-labelledby={`acc-btn-${item.id}`}
              >
                {item.content}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default Accordion;
