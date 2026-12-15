import { useEffect, useMemo, useState } from "react";
import "./DashboardPage.scss";
import { MARITAL_SHORT, TAX_TAGS } from "../../utils/tax.ts";
import Empty from "../../components/Empty/Empty.tsx";
import TagList from "../../components/TagList/TagList.tsx";
import Page from "../../layout/Page/Page.tsx";
import { fmtDate, fullName, PRESET_TAGS } from "../../utils/customer.ts";
import type { Customer } from "../../types/customer.ts";
import type { TaxCustomer } from "../../types/tax.ts";
import { getAllTLCCustomers } from "../CustomerPage/api/tlc.ts";
import { getTaxCustomers } from "../TaxCustomerPage/api/tax.ts";

type Scope = "all" | "tax" | "tlc";

interface Row {
  key: string;
  kind: "tlc" | "tax";
  name: string;
  meta: string;
  tags: string[];
  href: string;
  createdAt: string;
}

const ATTENTION = ["Docs missing", "Needs review"];
const ALL_TAGS = Array.from(new Set([...PRESET_TAGS, ...TAX_TAGS]));

function DashboardPage () {
  const [scope, setScope] = useState<Scope>("all");

  const [customers,setCustomers] = useState<Customer[]>([]);
  const [taxCustomers, setTaxCustomers] = useState<TaxCustomer[]>([]);

  useEffect(() => {
    (async () => {
      const [first, second] = await Promise.all([getAllTLCCustomers(), getTaxCustomers()]);
      console.log(first, second)
      setCustomers(first);
      if (second) setTaxCustomers(second.data)
    })();
  }, []);

  const rows = useMemo<Row[]>(() => {
    const tlc: Row[] = customers.map((c) => ({
      key: `tlc-${c._id}`,
      kind: "tlc",
      meta: c.email,
      name: fullName(c),
      tags: c.tags,
      href: `/customers/${c._id}`,
      createdAt: c.createdAt,
    }));
    const tax: Row[] = taxCustomers.map((c) => ({
      key: `tax-${c._id}`,
      kind: "tax",
      name: c.name,
      meta: `${MARITAL_SHORT[c.marital]} · ${c.dependents.length} dependents`,
      tags: c.tags,
      href: `/tax/${c._id}`,
      createdAt: c.createdAt,
    }));
    return [...tlc, ...tax];
  }, [customers, taxCustomers]);

  const scoped = rows.filter((r) => scope === "all" || r.kind === scope);
  const count = (tag: string) => scoped.filter((r) => r.tags.includes(tag)).length;
  const attention = scoped.filter((r) => r.tags.some((t) => ATTENTION.includes(t)));
  const recent = [...scoped].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6);
  const max = Math.max(1, ...ALL_TAGS.map(count));

  const kindBadge = (k: Row["kind"]) => (
    <span className={`kind kind--${k}`}>{k === "tax" ? "Tax" : "TLC"}</span>
  );

  return (
    <Page
      label="Dashboard"
      description="Where every customer and return stands right now."
    >
      <>
        <div className="dash-top">
          <div className="seg" role="group" aria-label="Dashboard scope">
            {(["all", "tax", "tlc"] as Scope[]).map((s) => (
              <button key={s} className={`seg__btn ${scope === s ? "is-on" : ""}`} aria-pressed={scope === s}
                      onClick={() => setScope(s)}>
                {s === "all" ? "All" : s === "tax" ? "Tax" : "TLC"}
              </button>
            ))}
          </div>
        </div>

        <div className="stats">
          <div className="stat">
            <div className="stat__value">{scoped.length}</div>
            <div className="stat__label">Total customers</div>
            {scope === "all" && (
              <div className="stat__hint">{customers.length} TLC · {taxCustomers.length} tax</div>
            )}
          </div>
          <div className="stat stat--warn">
            <div className="stat__value">{attention.length}</div>
            <div className="stat__label">Need attention</div>
          </div>
          <div className="stat stat--info">
            <div className="stat__value">{count("Ready to file")}</div>
            <div className="stat__label">Ready to file</div>
          </div>
          <div className="stat stat--ok">
            <div className="stat__value">{count("Filed")}</div>
            <div className="stat__label">Filed</div>
          </div>
        </div>

        <div className="grid-2">
          <section className="card">
            <h2 className="card__title">Needs your attention</h2>
            {attention.length === 0 ? (
              <Empty title="All clear">Nobody is missing documents or flagged for review.</Empty>
            ) : (
              <ul className="list">
                {attention.map((r) => (
                  <li className="list__item" key={r.key}>
                    <div>
                      <a className="list__link" href={r.href}>{r.name}</a> {kindBadge(r.kind)}
                      <div className="list__meta">{r.meta}</div>
                    </div>
                    <TagList tags={r.tags.filter((t) => ATTENTION.includes(t))}/>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="card">
            <h2 className="card__title">Customers by tag</h2>
            <div className="bars">
              {ALL_TAGS.map((t) => (
                <div className="bars__row" key={t}>
                  <span>{t}</span>
                  <div className="bars__track">
                    <div className="bars__fill" style={{ width: `${(count(t) / max) * 100}%` }}/>
                  </div>
                  <strong>{count(t)}</strong>
                </div>
              ))}
            </div>
          </section>

          {scope !== "tlc" && (
            <section className="card card--wide">
              <div className="card__head">
                <h2 className="card__title">Tax returns by year</h2>
                <a href="/tax">View tax customers</a>
              </div>
              {taxCustomers.length === 0 ? (
                <Empty title="No tax customers yet">Add one to start tracking returns.</Empty>
              ) : (
                <div className="years">
                  {/*{yearProgress.map((p) => (*/}
                  {/*  <div className="years__item" key={p.year}>*/}
                  {/*    <div className="years__head">*/}
                  {/*      <strong>{p.year}</strong>*/}
                  {/*      <span>{p.done} of {p.total} filed</span>*/}
                  {/*    </div>*/}
                  {/*    <div className="bars__track">*/}
                  {/*      <div className="bars__fill bars__fill--ok" style={{ width: `${(p.done / p.total) * 100}%` }}/>*/}
                  {/*    </div>*/}
                  {/*  </div>*/}
                  {/*))}*/}
                </div>
              )}
            </section>
          )}

          <section className="card card--wide">
            <div className="card__head">
              <h2 className="card__title">Recently added</h2>
              <span className="dash-links">
                {scope !== "tax" && <a href="/customers">TLC customers</a>}
                {scope !== "tlc" && <a href="/tax">Tax customers</a>}
              </span>
            </div>
            {recent.length === 0 ? (
              <Empty title="Nothing yet">New customers will show up here.</Empty>
            ) : (
              <ul className="list">
                {recent.map((r) => (
                  <li className="list__item" key={r.key}>
                    <div>
                      <a className="list__link" href={r.href}>{r.name}</a> {kindBadge(r.kind)}
                      <div className="list__meta">Added {fmtDate(r.createdAt)} · {r.meta}</div>
                    </div>
                    <TagList tags={r.tags}/>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </>
    </Page>
  );
}

export default DashboardPage;
