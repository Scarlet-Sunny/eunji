import { bs } from '../lib';
export default function PageHead({ eyebrow, title, lead }: { eyebrow: string; title: string; lead?: string }) {
  return (
    <section className="page-head">
      <div className="inner">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        {lead && <p className="lead sent">{bs(lead)}</p>}
      </div>
    </section>
  );
}
