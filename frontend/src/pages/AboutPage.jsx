// Import React hooks to load the live Eco Score rubric from the backend API.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Truck, PackageCheck, ArrowRight } from 'lucide-react';
import { productAPI } from '../services/api';
import { BotanicalSprig } from '../components/SectionDecor';

/**
 * AboutPage component (`/about`):
 * Explains EcoBasket's sustainability principles and renders the 4-pillar Eco Score rubric
 * fetched directly from GET /api/products/eco-rubric so descriptions always match backend/utils/ecoScore.js.
 */
const AboutPage = () => {
  // Stores the 4 rubric objects ({ key, label, maxScore, description }) returned by the backend.
  const [rubric, setRubric] = useState([]);

  // Fetch the official Eco Score rubric once when AboutPage mounts.
  useEffect(() => {
    productAPI
      .getEcoRubric()
      .then((res) => setRubric(res.data.data.rubric || []))
      .catch(() => {});
  }, []);

  return (
    <div>
      {/* Light Sage Editorial Header Band */}
      <section className="page-band-header band-sage">
        <BotanicalSprig side="right" />
        <div className="container page-band-inner">
          <div>
            <h1 className="page-band-title">Making Sustainable Shopping Transparent</h1>
            <p className="page-band-subtitle">
              EcoBasket replaces vague eco-marketing claims with an open 100-point Eco Score rubric,
              plastic-free shipping commitments, and simple Cash on Delivery ordering.
            </p>
          </div>
          <Link to="/shop" className="btn btn-primary btn-pill">
            Explore Products <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* Core Pillars on White Surface */}
      <section className="page-surface-white">
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.35rem' }}>
            <div className="card" style={{ padding: '1.75rem' }}>
              <div className="why-icon-circle" style={{ marginBottom: '1rem' }}>
                <Award size={20} />
              </div>
              <h2 style={{ fontSize: '1.18rem', marginBottom: '0.5rem', color: 'var(--color-deep-green)' }}>
                100-Point Eco Score
              </h2>
              <p style={{ fontSize: '0.92rem', color: 'var(--color-charcoal-soft)' }}>
                Every product in MongoDB is evaluated across four measurable pillars—material origin,
                reusability, packaging impact, and lifecycle.
              </p>
            </div>

            <div className="card" style={{ padding: '1.75rem' }}>
              <div className="why-icon-circle" style={{ marginBottom: '1rem' }}>
                <Truck size={20} />
              </div>
              <h2 style={{ fontSize: '1.18rem', marginBottom: '0.5rem', color: 'var(--color-deep-green)' }}>
                Cash on Delivery & Tracking
              </h2>
              <p style={{ fontSize: '0.92rem', color: 'var(--color-charcoal-soft)' }}>
                Place orders cleanly with Cash on Delivery and track every delivery stage from
                pending confirmation through dispatch and delivery.
              </p>
            </div>

            <div className="card" style={{ padding: '1.75rem' }}>
              <div className="why-icon-circle" style={{ marginBottom: '1rem' }}>
                <PackageCheck size={20} />
              </div>
              <h2 style={{ fontSize: '1.18rem', marginBottom: '0.5rem', color: 'var(--color-deep-green)' }}>
                Plastic-Free Fulfillment
              </h2>
              <p style={{ fontSize: '0.92rem', color: 'var(--color-charcoal-soft)' }}>
                All EcoBasket items prioritize recycled kraft boxes, paper tape, and zero single-use
                poly mailers.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Pillar Rubric on Pale Green Band (rendered only after API response populates `rubric`) */}
      {rubric.length > 0 && (
        <section className="page-surface-pale">
          <div className="container">
            <h2 style={{ fontSize: '1.45rem', marginBottom: '0.5rem', color: 'var(--color-deep-green)' }}>
              Our 4-Pillar Eco Score Rubric
            </h2>
            <p style={{ color: 'var(--color-charcoal-soft)', fontSize: '0.94rem', marginBottom: '1.5rem', maxWidth: '68ch' }}>
              Total Eco Score is automatically computed and clamped between 0 and 100 in the backend
              Product model.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(235px, 1fr))', gap: '1.1rem' }}>
              {rubric.map((pillar) => (
                <div
                  key={pillar.key}
                  className="card"
                  style={{ padding: '1.25rem' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.45rem', gap: '0.5rem' }}>
                    <strong style={{ color: 'var(--color-deep-green)', fontSize: '0.96rem' }}>{pillar.label}</strong>
                    <span className="eco-badge tabular-nums">Max {pillar.maxScore}</span>
                  </div>
                  <p style={{ fontSize: '0.86rem', color: 'var(--color-charcoal-soft)' }}>{pillar.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default AboutPage;
