import { Leaf, Globe, Heart } from 'lucide-react';
import { SectionWaveDivider, BotanicalSprig } from './SectionDecor';

/**
 * AuthBenefitsStrip: shared bottom sustainability highlight bar shown on LoginPage and RegisterPage.
 */
const AuthBenefitsStrip = () => {
  const items = [
    { Icon: Leaf, label: 'Sustainable Choices' },
    { Icon: Globe, label: 'Greener Planet' },
    { Icon: Heart, label: 'Better Tomorrow' },
  ];

  return (
    <section className="auth-benefits-strip" aria-label="EcoBasket benefits">
      <SectionWaveDivider fill="#F8F6EF" variant="arch" />
      <BotanicalSprig side="left" />
      <BotanicalSprig side="right" />

      <div className="container">
        <div className="auth-benefits-grid">
          {items.map(({ Icon, label }) => (
            <div key={label} className="auth-benefit-cell">
              <Icon size={20} color="var(--color-forest)" aria-hidden="true" />
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AuthBenefitsStrip;
