import { useEffect, useState } from "react";
import "./TaxDetailPage.scss";
import { REPORT_YEARS, type DependentRelation, type TaxCustomer } from "../../types/tax.ts";
import {
  MARITAL_LABELS,
  maskId,
  MAX_DEPENDENTS,
  RELATION_LABELS,
  TAX_TAGS,
  taxInitials,
} from "../../utils/tax.ts";
import Empty from "../../components/Empty/Empty.tsx";
import Accordion, { type AccordionItem } from "../../components/Accordion/Accordion.tsx";
import TagPicker from "../../components/TagPicker/TagPicker.tsx";
import { fmtDate, fmtPhone } from "../../utils/customer.ts";
import { getTaxCustomerById } from "./api/tax_detail.ts";
import { useParams } from "react-router-dom";

export interface TaxDetailPageProps {
  onEdit: (customer: TaxCustomer) => void;
  onDelete: () => void;
}

const RELATION_ORDER: DependentRelation[] = ["spouse", "child", "sibling"];

function TaxDetailPage ({ onEdit, onDelete }: TaxDetailPageProps) {
  const { id } = useParams();

  const [customer, setCustomer] = useState<TaxCustomer | undefined>();

  useEffect(() => {
    if (id) {
      (async () => {
        const response = await getTaxCustomerById(id);
        if (response) setCustomer(response);
      })()
    }
  }, [id])

  const [reveal, setReveal] = useState({ dmv: false, doc: false });

  useEffect(() => {
    setReveal({ dmv: false, doc: false });
  }, [customer?._id]);

  if (!customer) {
    return (
      <>
        <a className="back" href="/tax">← Back to tax customers</a>
        <div className="card">
          <Empty title="Tax customer not found">
            They may have been deleted. Go back to the list to pick someone else.
          </Empty>
        </div>
      </>
    );
  }

  const c = customer;
  const people = [...c.dependents].sort(
    (a, b) => RELATION_ORDER.indexOf(a.relation) - RELATION_ORDER.indexOf(b.relation),
  );

  const reportItems: AccordionItem[] = [...REPORT_YEARS].reverse().map((y) => {
    const r = c.reports.find(r => `${r.year}` === y);

    return {
      id: String(y),
      title: `${y} tax return`,
      // badge: <span className={`badge badge--${STATUS_TONE['filed']}`}>{123}</span>,
      href: r?.url || undefined,
      hrefLabel: "Open document",
      content: r?.url ? (
        <div className="report">
          <span>Attached file</span>
          <a href={r?.url} target="_blank" rel="noreferrer">{r.year || "Open file"} ↗</a>
        </div>
      ) : (
        <div className='report_empty'>
          No file attached yet. Use <button className="link-btn" onClick={() => onEdit(customer)}>Edit</button> to upload one.
        </div>
      ),
    };
  });

  const idRow = (label: string, value: string, shown: boolean, toggle: () => void) => (
    <>
      <dt>{label}</dt>
      <dd className="table__mono">
        {value ? (shown ? value : maskId(value)) : "—"}
        {value && (
          <button className="btn btn--small kv__action" onClick={toggle} aria-pressed={shown}>
            {shown ? "Hide" : "Show"}
          </button>
        )}
      </dd>
    </>
  );

  return (
    <>
      <a className="back" href="/tax">← Back to tax customers</a>
      <div className="page-head">
        <div className="detail__who">
          <div className="avatar" aria-hidden="true">{taxInitials(c.name)}</div>
          <div>
            <h1 className="page-head__title">{c.name}</h1>
            <p className="page-head__sub">
              {MARITAL_LABELS[c.marital]} · Added {fmtDate(c.createdAt)}
            </p>
          </div>
        </div>
        <div className="page-head__actions">
          <button className="btn" onClick={id ? () => onEdit(customer) : undefined}>Edit</button>
          <button className="btn btn--danger" onClick={onDelete}>Delete</button>
        </div>
      </div>

      <div className="detail__grid">
        <section className="card">
          <h2 className="card__title">Contact</h2>
          <dl className="kv">
            <dt>Phone</dt>
            <dd>{c.phone ? <a href={`tel:${c.phone}`}>{fmtPhone(c.phone)}</a> : "—"}</dd>
            <dt>Email</dt>
            <dd>{c.email ? <a href={`mailto:${c.email}`}>{c.email}</a> : "—"}</dd>
            <dt>Filing status</dt>
            <dd><span className="badge">{MARITAL_LABELS[c.marital]}</span></dd>
          </dl>
        </section>

        <section className="card">
          <h2 className="card__title">Identification</h2>
          <dl className="kv">
            {idRow("DMV ID", c.dmvId, reveal.dmv, () => setReveal((r) => ({ ...r, dmv: !r.dmv })))}
            {idRow("Doc # (back)", c.docNumber, reveal.doc, () => setReveal((r) => ({ ...r, doc: !r.doc })))}
          </dl>
        </section>

        <section className="card card--wide">
          <h2 className="card__title">Tax reports</h2>
          <Accordion items={reportItems} defaultOpen={[String(REPORT_YEARS[REPORT_YEARS.length - 1])]}/>
        </section>

        <section className="card card--wide">
          <div className="card__head">
            <h2 className="card__title">Household</h2>
            <span className="badge badge--muted">{c.dependents.length} / {MAX_DEPENDENTS}</span>
          </div>
          {people.length === 0 ? (
            <Empty title="No dependents">Add a spouse, children or siblings from Edit.</Empty>
          ) : (
            <ul className="people">
              {people.map((d) => (
                <li className="people__item" key={d.id}>
                  <div className="avatar avatar--sm" aria-hidden="true">{taxInitials(d.name)}</div>
                  <div className="people__info">
                    <div className="people__name">{d.name}</div>
                    <div className="list__meta">{d.age !== null ? `${d.age} years old` : "Age not set"}</div>
                  </div>
                  <span
                    className={`badge ${d.relation === "spouse" ? "badge--info" : d.relation === "child" ? "badge--ok" : "badge--warn"}`}>
                    {RELATION_LABELS[d.relation]}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card card--wide">
          <h2 className="card__title">Tags</h2>
          <TagPicker value={c.tags} onChange={() => {}} options={TAX_TAGS}/>
        </section>
      </div>
    </>
  );
}

export default TaxDetailPage;
