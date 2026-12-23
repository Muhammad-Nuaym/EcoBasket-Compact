/*
  Shared sustainability highlights bar shown below Login and Register forms.

  | Package / Module  | Purpose |
  | lucide-react      | Displays leaf, globe, and heart icons. |
  | SectionDecor      | Renders the top wave divider and side leaf decorations. |
*/
import { Leaf, Globe, Heart } from 'lucide-react';
import { SectionWaveDivider, BotanicalSprig } from './SectionDecor';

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
