import type { Customer, SortKey } from "../../types/customer.ts";
import { useEffect, useMemo, useState } from "react";
import { fmtDate, fmtPhone, fullName, maskLicense, PRESET_TAGS } from "../../utils/customer.ts";
import Page from "../../layout/Page/Page.tsx";
import Empty from "../../components/Empty/Empty.tsx";
import TagList from "../../components/TagList/TagList.tsx";
import { getAllTLCCustomers } from "./api/tlc.ts";

function CustomersPage ({ onAdd }: { onAdd: () => void }) {
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState("");
  const [sort, setSort] = useState<SortKey>("newest");

  const [customers, setCustomers] = useState<Customer[]>([]);

  useEffect(() => {
    (async () => {
      const response = await getAllTLCCustomers();
      if (response) setCustomers(response.data);
    })()
  })

  const allTags = useMemo(
    () => [...new Set([...PRESET_TAGS, ...customers.flatMap((c) => c.tags)])],
    [customers]
  );

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return customers
      .filter((c) => {
        const hay = [fullName(c), c.email, c.phone, c.tlcLicenseNumber, c.fhvLicenseNumber].join(" ").toLowerCase();
        return (!q || hay.includes(q)) && (!tag || c.tags.includes(tag));
      })
      .sort((a, b) =>
        sort === "name" ? a.lastName.localeCompare(b.lastName) : b.createdAt.localeCompare(a.createdAt)
      );
  }, [customers, query, tag, sort]);

  return (
    <Page actions={<button className="btn btn--primary" onClick={onAdd}>Add customer</button>}
          label='Customers' description='Search by name, phone, email, or ticket number.'>
      <div className="toolbar">
        <input
          className="input toolbar__search"
          type="search"
          placeholder="Search customers"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search customers"
        />
        <select className="input toolbar__select" value={tag} onChange={(e) => setTag(e.target.value)}
                aria-label="Filter by tag">
          <option value="">All tags</option>
          {allTags.map((t) => <option key={t}>{t}</option>)}
        </select>
        <select className="input toolbar__select" value={sort} onChange={(e) => setSort(e.target.value as SortKey)}
                aria-label="Sort by">
          <option value="newest">Newest first</option>
          <option value="name">Last name A–Z</option>
        </select>
      </div>

      <div className="table-wrap">
        {rows.length === 0 ? (
          <Empty title="No customers match">Try a different search or clear the tag filter.</Empty>
        ) : (
          <table className="table">
            <thead>
            <tr>
              <th>Customer</th>
              <th>Ticket</th>
              <th>Phone</th>
              <th>Email</th>
              <th>License</th>
              <th>Tags</th>
            </tr>
            </thead>
            <tbody>
            {rows.map((c) => (
              <tr className="table__row" key={c._id} onClick={() => (window.location.hash = `/customers/${c._id}`)}>
                <td>
                  <a className="table__name" href={`/customers/${c._id}`} onClick={(e) => e.stopPropagation()}>
                    {fullName(c)}
                  </a>
                  <div className="table__sub">Added {fmtDate(c.createdAt)}</div>
                </td>
                <td className="table__mono">{c.tlcLicenseNumber || "—"}</td>
                <td className="table__mono">{c.phone ? fmtPhone(c.phone) : "—"}</td>
                <td>{c.email || "—"}</td>
                <td className="table__mono">{maskLicense(c.fhvLicenseNumber)}</td>
                <td><TagList tags={c.tags}/></td>
              </tr>
            ))}
            </tbody>
          </table>
        )}
      </div>
      <p className="table__foot">Showing {rows.length} of {customers.length} customers</p>
    </Page>
  );
}

export default CustomersPage;
