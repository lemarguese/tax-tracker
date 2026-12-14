import { useEffect, useMemo, useState } from "react";
import "./TaxCustomerPage.scss";
import { MARITAL_STATUSES, REPORT_YEARS, type MaritalStatus, type TaxCustomer } from "../../types/tax.ts";
import {
  householdSummary,
  MARITAL_LABELS,
  MARITAL_SHORT,
  TAX_TAGS,
  taxInitials,
} from "../../utils/tax.ts";
import Empty from "../../components/Empty/Empty.tsx";
import TagList from "../../components/TagList/TagList.tsx";
import Page from "../../layout/Page/Page.tsx";
import { fmtPhone } from "../../utils/customer.ts";
import { getTaxCustomers } from "./api/tax.ts";
import { useNavigate } from "react-router-dom";

export interface TaxCustomerPageProps {
  onAdd: () => void;
}

type Sort = "name" | "newest";

function TaxCustomerPage ({ onAdd }: TaxCustomerPageProps) {
  const navigate = useNavigate();

  const [query, setQuery] = useState("");
  const [tag, setTag] = useState("");
  const [marital, setMarital] = useState<"" | MaritalStatus>("");
  const [sort, setSort] = useState<Sort>("name");

  const [customers, setCustomers] = useState<TaxCustomer[]>([]);

  useEffect(() => {
    (async () => {
      const response = await getTaxCustomers();
      if (response) setCustomers(response.data)
    })()
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const digits = q.replace(/\D/g, "");
    return customers
      .filter((c) => {
        const matchesText =
          !q ||
          [c.name, c.email, c.dmvId, c.docNumber].some((v) => v.toLowerCase().includes(q)) ||
          (digits.length > 2 && c.phone.includes(digits));
        return matchesText && (!tag || c.tags.includes(tag)) && (!marital || c.marital === marital);
      })
      .sort((a, b) =>
        sort === "name" ? a.name.localeCompare(b.name) : b.createdAt.localeCompare(a.createdAt),
      );
  }, [customers, query, tag, marital, sort]);

  const hasFilters = Boolean(query || tag || marital);
  const reset = () => {
    setQuery("");
    setTag("");
    setMarital("");
  };

  const open = (id: string) => {
    navigate(`${id}`)
  };

  return (
    <Page
      label="Tax customers"
      description="Everyone you're preparing returns for."
      actions={<button className="btn btn--primary" onClick={onAdd}>Add tax customer</button>}
    >
      <>
        <div className="toolbar">
          <input
            className="input toolbar__search"
            type="search"
            placeholder="Search name, email, phone, DMV ID…"
            aria-label="Search tax customers"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <select className="select toolbar__select" aria-label="Filter by tag" value={tag}
                  onChange={(e) => setTag(e.target.value)}>
            <option value="">All tags</option>
            {TAX_TAGS.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          <select className="select toolbar__select" aria-label="Filter by marital status" value={marital}
                  onChange={(e) => setMarital(e.target.value as "" | MaritalStatus)}>
            <option value="">All statuses</option>
            {MARITAL_STATUSES.map((m) => <option key={m} value={m}>{MARITAL_LABELS[m]}</option>)}
          </select>
          <select className="select toolbar__select" aria-label="Sort" value={sort}
                  onChange={(e) => setSort(e.target.value as Sort)}>
            <option value="name">Name A–Z</option>
            <option value="newest">Newest first</option>
          </select>
          {hasFilters && <button className="btn btn--small" onClick={reset}>Clear</button>}
          <span className="toolbar__count">
            {filtered.length} of {customers.length}
          </span>
        </div>

        {filtered.length === 0 ? (
          <div className="card">
            <Empty title={customers.length === 0 ? "No tax customers yet" : "No matches"}>
              {customers.length === 0
                ? "Add your first tax customer to start tracking returns."
                : "Try a different search or clear the filters."}
            </Empty>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table tax-table">
              <thead>
              <tr>
                <th>Customer</th>
                <th>Status</th>
                <th>DMV ID</th>
                <th>Doc #</th>
                <th>SSN #</th>
                <th>Phone</th>
                <th>Household</th>
                <th>Returns</th>
                <th>Tags</th>
              </tr>
              </thead>
              <tbody>
              {filtered.map((c) => (
                <tr className="table__row" key={c._id} onClick={() => open(c._id)}>
                  <td>
                    <div className="tax-table__who">
                      <div className="avatar avatar--sm" aria-hidden="true">{taxInitials(c.name)}</div>
                      <div>
                        <a className="list__link" href={`/tax/${c._id}`}
                           onClick={(e) => e.stopPropagation()}>{c.name}</a>
                        <div className="list__meta">{c.email || "No email"}</div>
                      </div>
                    </div>
                  </td>
                  <td><span className="badge badge--muted">{MARITAL_SHORT[c.marital]}</span></td>
                  <td>{c.dmvId}</td>
                  <td>{c.docNumber}</td>
                  <td>{c.ssn}</td>
                  <td className="table__mono">{c.phone ? fmtPhone(c.phone) : "—"}</td>
                  <td className="tax-table__house">{householdSummary(c)}</td>
                  <td>
                    <div className="report-chips">
                      {REPORT_YEARS.map((y) => {
                        const r = c.reports.find(r => r.year === y);
                        if (!r) return null;

                        const title = `${y}: open document`;
                        return r.url ? (
                          <a key={y} className={`report-chip report-chip--${r.year}`} href={r.url}
                             target="_blank" rel="noreferrer" title={title}
                             onClick={(e) => e.stopPropagation()}>{y}</a>
                        ) : (
                          <span key={y} className={`report-chip report-chip--${r.year}`} title={title}>{y}</span>
                        );
                      })}
                    </div>
                  </td>
                  <td><TagList tags={c.tags}/></td>
                </tr>
              ))}
              </tbody>
            </table>
          </div>
        )}
      </>
    </Page>
  );
}

export default TaxCustomerPage;
