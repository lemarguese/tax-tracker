import type { Customer } from "../../types/customer.ts";
import { useEffect, useState } from "react";
import Empty from "../../components/Empty/Empty.tsx";
import { fmtPhone, fullName, initials, maskLicense } from "../../utils/customer.ts";
import TagPicker from "../../components/TagPicker/TagPicker.tsx";
import { useParams } from "react-router-dom";
import { getTLCCustomerById } from "./api/customer_detail.ts";

interface CustomerDetailPageProps {
  onEdit: () => void;
}

function DetailPage ({ onEdit }: CustomerDetailPageProps) {
  const { id } = useParams();

  const [customer, setCustomer] = useState<Customer | undefined>();

  useEffect(() => {
    if (id) {
      (async () => {
        const response = await getTLCCustomerById(id);
        if (response) setCustomer(response);
      })()
    }
  }, [id]);

  const [reveal, setReveal] = useState(false);

  useEffect(() => {
    setReveal(false);
  }, [customer?._id]);

  if (!customer) {
    return (
      <>
        <a className="back" href="/customers">← Back to customers</a>
        <div className="card">
          <Empty title="Customer not found">They may have been deleted. Go back to the customer list to pick someone
            else.</Empty>
        </div>
      </>
    );
  }

  const c = customer;
  return (
    <>
      <a className="back" href="/customers">← Back to customers</a>
      <div className="page-head">
        <div className="detail__who">
          <div className="avatar" aria-hidden="true">{initials(c)}</div>
          <div>
            <h1 className="page-head__title">{fullName(c)}</h1>
          </div>
        </div>
        <div className="tag-list">
          <button className="btn" onClick={onEdit}>Edit</button>
          <button className="btn btn--danger" onClick={() => {}}>Delete</button>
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
          </dl>
        </section>

        <section className="card">
          <h2 className="card__title">Identification</h2>
          <dl className="kv">
            <dt>Driver's TLC license</dt>
            <dd className="table__mono">
              {c.tlcLicenseNumber ? (reveal ? c.tlcLicenseNumber : maskLicense(c.tlcLicenseNumber)) : "—"}
            </dd>
          </dl>
          <dl className="kv">
            <dt>Vehicle's FHV license</dt>
            <dd className="table__mono">
              {c.fhvLicenseNumber ? (reveal ? c.fhvLicenseNumber : maskLicense(c.fhvLicenseNumber)) : "—"}
            </dd>
          </dl>
        </section>

        <section className="card card--wide">
          <h2 className="card__title">Tags</h2>
          <TagPicker value={c.tags} onChange={() => {}}/>
        </section>
      </div>
    </>
  );
}

export default DetailPage;
