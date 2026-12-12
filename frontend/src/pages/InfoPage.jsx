// Import Link to navigate back to the homepage and icons for policy header display.
import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { BotanicalSprig } from '../components/SectionDecor';

/**
 * InfoPage component: reusable static policy layout shared by `/privacy` and `/terms` in App.jsx.
 * Props:
 * - title (string): main heading shown in the header band.
 * - subtitle (string): short description under the title.
 * - sections (array of { heading, body }): policy paragraphs rendered inside the card.
 */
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
