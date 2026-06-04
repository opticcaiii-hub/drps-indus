import ChatWidget from '@/components/ChatWidget';

const FEATURES = [
  { icon: '🛏️', label: '8 Room Types', sub: 'Deluxe to Presidential' },
  { icon: '🍽️', label: '5 Restaurants', sub: 'Buffet · Rooftop BBQ · Pizza Hut' },
  { icon: '🅿️', label: 'Free Parking',  sub: 'Secure on-site' },
  { icon: '📶', label: 'Free WiFi',      sub: 'High-speed in all rooms' },
  { icon: '🏋️', label: 'Gym & Spa',     sub: 'Beauty parlour · Fitness' },
  { icon: '🏆', label: '24h Room Service', sub: 'Full menu, any time' },
];

const ROOMS = [
  { name: 'Deluxe Single',   price: '29,900', tag: 'Most Popular' },
  { name: 'Superior Double', price: '51,750', tag: 'Best Value' },
  { name: 'Executive Suite', price: '69,000', tag: 'Luxury' },
  { name: 'Presidential',    price: '92,000', tag: 'Finest' },
];

export default function Home() {
  return (
    <main className="ih-main">

      {/* ── HERO ── */}
      <section className="ih-hero">
        <div className="ih-hero__bg" aria-hidden="true" />
        <div className="ih-hero__grid" aria-hidden="true" />

        <div className="ih-hero__content">
          <p className="ih-eyebrow">Est. Hyderabad, Pakistan</p>
          <div className="divider" style={{ marginBottom: '28px' }} />
          <h1 className="ih-heading-xl">
            <span className="ih-heading-xl__thin">Indus</span>
            <span className="ih-heading-xl__bold">Hotel</span>
          </h1>
          <p className="ih-subheading">
            Hyderabad&apos;s Premier Luxury Experience
          </p>
          <p className="ih-address">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{display:'inline',verticalAlign:'middle',marginRight:'6px',opacity:.7}}><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
            Thandi Sarak (Opposite Niaz Stadium), Hyderabad 71000
          </p>

          <div className="ih-hero__cta">
            <a href="tel:+922227825145" className="ih-btn ih-btn--gold">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81a19.79 19.79 0 01-3.07-8.67A2 2 0 012 .9h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 8.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg>
              Call Us
            </a>
            <a href="mailto:reservation@indushotel.com" className="ih-btn ih-btn--outline">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
              Email
            </a>
          </div>

          <p className="ih-hero__concierge">
            💬 AI Concierge active — book rooms & order food below ↓
          </p>
        </div>

        <div className="ih-hero__scroll" aria-hidden="true">
          <span>scroll</span>
          <div className="ih-hero__scroll-line" />
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="ih-section">
        <p className="ih-eyebrow ih-eyebrow--center">The Indus Experience</p>
        <div className="divider" style={{ marginBottom: '48px' }} />
        <div className="ih-features">
          {FEATURES.map((f) => (
            <div key={f.label} className="ih-feature-card">
              <span className="ih-feature-card__icon">{f.icon}</span>
              <p className="ih-feature-card__label">{f.label}</p>
              <p className="ih-feature-card__sub">{f.sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── ROOMS ── */}
      <section className="ih-section ih-section--alt">
        <p className="ih-eyebrow ih-eyebrow--center">Accommodation</p>
        <h2 className="ih-heading-lg ih-heading-lg--center">Our Rooms &amp; Suites</h2>
        <div className="divider" style={{ marginBottom: '48px' }} />
        <div className="ih-rooms">
          {ROOMS.map((r) => (
            <div key={r.name} className="ih-room-card">
              <span className="ih-room-card__tag">{r.tag}</span>
              <p className="ih-room-card__name">{r.name}</p>
              <p className="ih-room-card__from">from</p>
              <p className="ih-room-card__price">
                PKR <strong>{r.price}</strong>
              </p>
              <p className="ih-room-card__note">incl. 15% tax · breakfast included</p>
            </div>
          ))}
        </div>
        <p className="ih-rooms__note">
          All rooms include: welcome drink · buffet breakfast · free WiFi · AC · soaking bathtub · bathrobes · in-room safe
        </p>
      </section>

      {/* ── CONCIERGE CTA ── */}
      <section className="ih-section ih-cta-section">
        <div className="ih-cta-box">
          <p className="ih-eyebrow ih-eyebrow--center">AI Concierge</p>
          <h2 className="ih-heading-lg ih-heading-lg--center" style={{ color: 'var(--navy)' }}>
            Book Instantly, Any Time
          </h2>
          <div className="divider" style={{ marginBottom: '20px', background: 'linear-gradient(90deg, transparent, var(--gold-dk), transparent)' }} />
          <p className="ih-cta-box__desc">
            Chat with our AI concierge to book a room, order room service, or get any hotel information — in English or Urdu.
          </p>
          <p className="ih-cta-box__arrow">Use the chat button ↘</p>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="ih-footer">
        <p className="ih-footer__brand">Indus Hotel</p>
        <div className="divider" style={{ margin: '16px auto' }} />
        <p className="ih-footer__addr">Thandi Sarak (Shahrah-e-Fatima Jinnah), Hyderabad 71000, Pakistan</p>
        <div className="ih-footer__contacts">
          <a href="tel:+922227825145">+92-22-2782514</a>
          <span>·</span>
          <a href="tel:+922227825145">+92-22-2782515</a>
          <span>·</span>
          <a href="mailto:reservation@indushotel.com">reservation@indushotel.com</a>
        </div>
        <p className="ih-footer__copy">© {new Date().getFullYear()} Indus Hotel. All rights reserved.</p>
      </footer>

      {/* ── CHAT WIDGET ── */}
      <ChatWidget />

      <style>{`
        /* ── MAIN ── */
        .ih-main { background: var(--navy); min-height: 100vh; }

        /* ── HERO ── */
        .ih-hero {
          position: relative;
          min-height: 100vh;
          display: flex; align-items: center; justify-content: center;
          overflow: hidden;
          padding: 80px 24px;
        }
        .ih-hero__bg {
          position: absolute; inset: 0;
          background:
            radial-gradient(ellipse 80% 60% at 50% 0%, rgba(201,168,76,0.09) 0%, transparent 60%),
            radial-gradient(ellipse 60% 80% at 100% 100%, rgba(13,30,52,0.9) 0%, transparent 70%),
            linear-gradient(160deg, #07111f 0%, #0d1e34 50%, #071119 100%);
        }
        .ih-hero__grid {
          position: absolute; inset: 0; opacity: 0.03;
          background-image:
            linear-gradient(var(--gold) 1px, transparent 1px),
            linear-gradient(90deg, var(--gold) 1px, transparent 1px);
          background-size: 60px 60px;
        }
        .ih-hero__content {
          position: relative; z-index: 1;
          text-align: center; max-width: 640px;
          animation: fadeUp 0.9s cubic-bezier(.16,1,.3,1) both;
        }
        .ih-eyebrow {
          font-family: var(--ff-body); font-size: 11px; font-weight: 500;
          letter-spacing: 3px; text-transform: uppercase; color: var(--gold);
          margin-bottom: 20px;
        }
        .ih-eyebrow--center { text-align: center; }
        .ih-heading-xl {
          font-family: var(--ff-display); line-height: 0.95;
          margin-bottom: 20px;
        }
        .ih-heading-xl__thin {
          display: block; font-size: clamp(56px, 10vw, 110px);
          font-weight: 300; color: var(--cream); letter-spacing: -2px;
        }
        .ih-heading-xl__bold {
          display: block; font-size: clamp(56px, 10vw, 110px);
          font-weight: 600; color: var(--gold); letter-spacing: -2px;
          background: linear-gradient(135deg, var(--gold-lt), var(--gold), var(--gold-dk));
          -webkit-background-clip: text; -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .ih-subheading {
          font-family: var(--ff-body); font-size: clamp(14px, 2vw, 18px);
          font-weight: 300; color: var(--muted); letter-spacing: 1px;
          margin-bottom: 12px;
        }
        .ih-address {
          font-size: 13px; color: var(--dim); margin-bottom: 40px; letter-spacing: 0.3px;
        }
        .ih-hero__cta {
          display: flex; gap: 12px; justify-content: center; flex-wrap: wrap;
          margin-bottom: 32px;
        }
        .ih-btn {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 12px 28px; border-radius: 99px; font-family: var(--ff-body);
          font-size: 13px; font-weight: 500; letter-spacing: 0.5px;
          text-decoration: none; transition: all 0.2s; cursor: pointer;
        }
        .ih-btn--gold {
          background: linear-gradient(135deg, var(--gold-lt), var(--gold));
          color: var(--navy); border: none;
          box-shadow: 0 4px 24px rgba(201,168,76,0.35);
        }
        .ih-btn--gold:hover { transform: translateY(-2px); box-shadow: 0 8px 32px rgba(201,168,76,0.45); }
        .ih-btn--outline {
          background: transparent;
          border: 1px solid var(--border); color: var(--cream);
        }
        .ih-btn--outline:hover { background: rgba(201,168,76,0.08); border-color: var(--gold); }
        .ih-hero__concierge {
          font-size: 13px; color: var(--dim); letter-spacing: 0.3px;
        }
        .ih-hero__scroll {
          position: absolute; bottom: 32px; left: 50%; transform: translateX(-50%);
          display: flex; flex-direction: column; align-items: center; gap: 8px;
          font-size: 10px; letter-spacing: 2px; text-transform: uppercase;
          color: var(--dim); animation: fadeIn 1.5s 1s both;
        }
        .ih-hero__scroll-line {
          width: 1px; height: 40px;
          background: linear-gradient(to bottom, var(--gold), transparent);
        }

        /* ── SECTIONS ── */
        .ih-section {
          padding: 100px 24px;
          max-width: 1100px; margin: 0 auto;
        }
        .ih-section--alt {
          max-width: 100%;
          background: var(--navy-mid);
          padding: 100px 24px;
        }
        .ih-section--alt > * { max-width: 1100px; margin-left: auto; margin-right: auto; }

        /* ── HEADING LG ── */
        .ih-heading-lg {
          font-family: var(--ff-display);
          font-size: clamp(32px, 4vw, 52px);
          font-weight: 400; color: var(--cream);
          line-height: 1.1; margin-bottom: 16px;
        }
        .ih-heading-lg--center { text-align: center; }

        /* ── FEATURES ── */
        .ih-features {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
          gap: 16px;
        }
        .ih-feature-card {
          background: var(--navy-mid); border: 1px solid var(--border-dim);
          border-radius: var(--radius); padding: 28px 20px;
          text-align: center; transition: border-color 0.2s, transform 0.2s;
        }
        .ih-feature-card:hover { border-color: var(--border); transform: translateY(-3px); }
        .ih-feature-card__icon { font-size: 28px; display: block; margin-bottom: 12px; }
        .ih-feature-card__label {
          font-size: 14px; font-weight: 500; color: var(--cream);
          margin-bottom: 4px;
        }
        .ih-feature-card__sub { font-size: 12px; color: var(--dim); }

        /* ── ROOMS ── */
        .ih-rooms {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 20px; margin-bottom: 32px;
        }
        .ih-room-card {
          position: relative;
          background: var(--navy);
          border: 1px solid var(--border-dim);
          border-radius: var(--radius); padding: 32px 24px;
          transition: border-color 0.2s, box-shadow 0.2s;
          overflow: hidden;
        }
        .ih-room-card::before {
          content: ''; position: absolute; top: 0; left: 0; right: 0; height: 2px;
          background: linear-gradient(90deg, transparent, var(--gold), transparent);
          opacity: 0; transition: opacity 0.2s;
        }
        .ih-room-card:hover { border-color: var(--border); box-shadow: var(--shadow-gold); }
        .ih-room-card:hover::before { opacity: 1; }
        .ih-room-card__tag {
          display: inline-block; font-size: 10px; font-weight: 600;
          letter-spacing: 1.5px; text-transform: uppercase; color: var(--gold);
          border: 1px solid rgba(201,168,76,0.3); border-radius: 99px;
          padding: 3px 10px; margin-bottom: 16px;
        }
        .ih-room-card__name {
          font-family: var(--ff-display); font-size: 22px; font-weight: 400;
          color: var(--cream); margin-bottom: 20px; line-height: 1.2;
        }
        .ih-room-card__from { font-size: 11px; color: var(--dim); margin-bottom: 2px; }
        .ih-room-card__price {
          font-size: 14px; color: var(--muted); margin-bottom: 8px;
        }
        .ih-room-card__price strong { font-size: 28px; color: var(--gold); font-weight: 500; }
        .ih-room-card__note { font-size: 11px; color: var(--dim); line-height: 1.5; }
        .ih-rooms__note {
          text-align: center; font-size: 13px; color: var(--dim);
          max-width: 700px; margin: 0 auto; line-height: 1.7;
        }

        /* ── CTA ── */
        .ih-cta-section { padding: 80px 24px; max-width: 100%; background: none; }
        .ih-cta-box {
          max-width: 560px; margin: 0 auto;
          background: linear-gradient(135deg, var(--gold-lt), var(--gold));
          border-radius: 24px; padding: 56px 48px; text-align: center;
          box-shadow: var(--shadow-gold);
        }
        .ih-cta-box .ih-eyebrow { color: var(--navy-mid); }
        .ih-cta-box__desc {
          font-size: 15px; color: var(--navy); line-height: 1.7; margin-bottom: 16px;
        }
        .ih-cta-box__arrow { font-size: 13px; color: var(--navy-mid); font-weight: 500; }

        /* ── FOOTER ── */
        .ih-footer {
          padding: 60px 24px 40px; text-align: center;
          border-top: 1px solid var(--border-dim);
          background: var(--navy);
        }
        .ih-footer__brand {
          font-family: var(--ff-display); font-size: 28px;
          font-weight: 500; color: var(--gold);
        }
        .ih-footer__addr { font-size: 13px; color: var(--dim); margin-bottom: 12px; }
        .ih-footer__contacts {
          display: flex; gap: 12px; justify-content: center; flex-wrap: wrap;
          margin-bottom: 24px;
        }
        .ih-footer__contacts a {
          font-size: 13px; color: var(--muted); text-decoration: none;
          transition: color 0.2s;
        }
        .ih-footer__contacts a:hover { color: var(--gold); }
        .ih-footer__contacts span { color: var(--dim); }
        .ih-footer__copy { font-size: 12px; color: var(--dim); }

        /* ── RESPONSIVE ── */
        @media (max-width: 600px) {
          .ih-cta-box { padding: 40px 24px; }
          .ih-section { padding: 64px 20px; }
        }
      `}</style>
    </main>
  );
}
