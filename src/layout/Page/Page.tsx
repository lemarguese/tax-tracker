import './Page.scss';
import type { ReactNode } from "react";

function Page ({ children, label, description, actions }: {
  children: ReactNode,
  label: string,
  description: string,
  actions?: ReactNode
}) {
  return <>
    <div className="page-head">
      <div className='page-head_information'>
        <h1 className="page-head__title">{label}</h1>
        <p className="page-head__sub">{description}</p>
      </div>
      {actions}
    </div>
    {children}
  </>
}

export default Page;
