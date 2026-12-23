/*
  Reusable policy page layout shared by the /privacy and /terms routes.

  | Prop     | Purpose |
  | title    | Heading displayed in the top banner. |
  | subtitle | Short summary below the heading. |
  | sections | Array of `{ heading, body }` policy entries. |
*/
import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { BotanicalSprig } from '../components/SectionDecor';

const InfoPage = ({ title, subtitle, sections }) => {
  return (
    <div>
      <section className="page-band-header band-beige">
        <BotanicalSprig side="right" />
        <div className="container page-band-inner">
          <div>
            <Link to="/" className="btn btn-outline btn-sm btn-pill" style={{ marginBottom: '0.85rem' }}>
              <ArrowLeft size={14} /> Back to Home
            </Link>
            <h1 className="page-band-title">{title}</h1>
            <p className="page-band-subtitle">{subtitle}</p>
          </div>
        </div>
      </section>

      <div className="container page-section">
        <div className="card" style={{ maxWidth: '840px', padding: '2.25rem' }}>
          <span className="eco-badge" style={{ marginBottom: '1.25rem' }}>
            <ShieldCheck size={13} /> EcoBasket Policy
          </span>

          <div style={{ display: 'grid', gap: '1.5rem' }}>
            {sections.map((sec) => (
              <section key={sec.heading}>
                <h2 style={{ fontSize: '1.15rem', color: 'var(--color-deep-green)', marginBottom: '0.4rem' }}>
                  {sec.heading}
                </h2>
                <p style={{ fontSize: '0.94rem', color: 'var(--color-charcoal-soft)', lineHeight: 1.7 }}>
                  {sec.body}
                </p>
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default InfoPage;
