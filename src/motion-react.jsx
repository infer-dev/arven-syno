import React, { useLayoutEffect, useRef, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useScroll,
  useTransform,
} from 'motion/react';

const spring = {
  type: 'spring',
  stiffness: 520,
  damping: 34,
};

function dispatch(name) {
  window.dispatchEvent(new CustomEvent(name));
}

function HeroCtaRow() {
  return (
    <div className="hero-cta-row">
      <motion.a
        href="/studio"
        className="hero-route-cta is-primary"
        data-route-link
        whileHover={{ y: -4, scale: 1.035 }}
        whileTap={{ scale: 0.98 }}
        transition={spring}
      >
        Open SYNO AI
      </motion.a>
      <motion.a
        href="#how-it-works"
        className="hero-route-cta hero-link-secondary"
        whileHover={{ x: 3, y: -2, scale: 1.025 }}
        whileTap={{ scale: 0.98 }}
        transition={spring}
      >
        See how it works <span aria-hidden="true">→</span>
      </motion.a>
    </div>
  );
}

function HeroPreviewCard() {
  const previewRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: previewRef,
    offset: ['start end', 'end start'],
  });
  const previewY = useTransform(scrollYProgress, [0, 0.5, 1], [24, 0, -22]);
  const previewScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.97, 1, 0.985]);

  return (
    <motion.div ref={previewRef} className="hero-preview-parallax" style={{ y: previewY, scale: previewScale }}>
      <div className="hero-preview-float">
        <motion.div
          className="hero-preview-card"
          aria-label="Interactive SYNO keyword preview"
          initial={{ opacity: 0, scale: 0.88 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        >
      <div className="hero-preview-topline">
        <span><i aria-hidden="true"></i> Interactive Preview · Simulated</span>
        <span id="heroPreviewStatus" role="status" aria-live="polite">Ready</span>
      </div>
      <div id="heroPreviewOutput" className="hero-preview-output" aria-live="polite">
        <span className="hero-preview-label">Intent &amp; draft output</span>
        <p>Pick a keyword below or type a short phrase to preview how SYNO prepares a clear action before anything is sent.</p>
      </div>
      <div className="hero-preview-chips" aria-label="Quick SYNO preview triggers">
        {[
          ['Message Rahul about his pending payment', 'Payment reminder'],
          ['Follow up on the cart order', 'Cart follow-up'],
          ['Prepare a Gmail follow-up', 'Gmail draft'],
        ].map(([prompt, label]) => (
          <motion.button
            type="button"
            key={prompt}
            data-hero-preview={prompt}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            transition={spring}
          >
            {label}
          </motion.button>
        ))}
      </div>
      <form id="heroPreviewForm" className="hero-preview-form">
        <label className="hero-preview-input-label" htmlFor="heroPreviewInput">
          Type a shop task for SYNO
        </label>
        <input
          id="heroPreviewInput"
          type="text"
          maxLength="180"
          autoComplete="off"
          placeholder="Try: Summarize today's sales"
        />
        <motion.button type="submit" whileTap={{ scale: 0.98 }} transition={spring}>
          Preview
        </motion.button>
      </form>
      <p className="hero-preview-footnote">Runs locally in your browser. No message is sent and no prompt credits are used.</p>
        </motion.div>
      </div>
    </motion.div>
  );
}

function BillingTabs({ activeBilling }) {
  const tabs = [
    ['monthly', 'Monthly'],
    ['yearly', 'Yearly'],
    ['lifetime', 'Lifetime Founder Deal'],
  ];
  return (
    <div className="billing-toggle" role="tablist" aria-label="Billing cycle">
      {tabs.map(([cycle, label]) => (
        <motion.button
          type="button"
          key={cycle}
          className={`billing-tab${activeBilling === cycle ? ' is-active' : ''}`}
          role="tab"
          aria-selected={activeBilling === cycle}
          data-billing={cycle}
          whileTap={{ scale: 0.96 }}
          transition={spring}
        >
          {activeBilling === cycle && (
            <motion.span
              layoutId="billing-active"
              className="billing-active-indicator"
              transition={spring}
            />
          )}
          <span data-i18n={`billing.${cycle}`}>{label}</span>
          {cycle === 'yearly' && <span className="save-badge" data-i18n="billing.save25">Save 25%</span>}
        </motion.button>
      ))}
    </div>
  );
}

function PlanCard({ planKey, planName, kicker, popular, description, price, period, features, buttonLabel, primary }) {
  return (
    <motion.article
      className={`pricing-card glass-card tilt-card${popular ? ' is-popular' : ''}`}
      data-tilt-card
      data-plan-card={planKey}
      initial={{ opacity: 0, scale: 0.88 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      whileTap={{ scale: 0.985 }}
      transition={{ ...spring, delay: popular ? 0.12 : planKey === 'vip' ? 0.22 : 0 }}
    >
      <div className="tilt-glare" aria-hidden="true"></div>
      <div className="pricing-card-top">
        <div className="tier-header-row">
          <span className="tier-kicker" data-i18n={`plan.${planKey}.kicker`}>{kicker}</span>
          {popular && <span className="popular-badge float-badge" data-i18n="pricing.popular">Most Popular</span>}
        </div>
        <h3 className="tier-name" data-i18n={`plan.${planKey}.name`}>{planName}</h3>
        <p className="tier-desc" data-i18n={`plan.${planKey}.description`}>{description}</p>
        <div className="price-row">
          <span className="price-amount" data-price-tier={planKey}>{price}</span>
          <span className="price-period" data-period-tier={planKey}>{period}</span>
        </div>
        <span className="price-converted" data-price-converted-tier={planKey} aria-live="polite"></span>
      </div>
      <ul className="tier-features">
        {features.map((feature) => <li key={feature}>{feature}</li>)}
      </ul>
      <motion.button
        type="button"
        className={`tier-btn${primary ? ' is-primary' : ''}`}
        data-select-plan={planName}
        data-i18n={`plan.${planKey}.button`}
        whileTap={{ scale: 0.96 }}
        transition={spring}
      >
        {buttonLabel}
      </motion.button>
    </motion.article>
  );
}

function PricingGrid() {
  return (
    <motion.div
      className="pricing-grid perspective-grid"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
      variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.12 } } }}
    >
      <PlanCard
        planKey="starter"
        planName="Starter / Solo"
        kicker="LOWER TIER"
        description="For solo kirana owners & freelancers starting with voice commands."
        price="₹99"
        period="/mo"
        buttonLabel="Choose Starter"
        features={[
          'Basic “Hey Syno” voice & text commands',
          'English, Hindi & Hinglish reply drafts',
          'Daily morning task & order summary',
        ]}
      />
      <PlanCard
        planKey="pro"
        planName="Shop Pro"
        kicker="MIDDLE TIER"
        popular
        description="For busy retail counters, pharmacies, hardware & kirana stores."
        price="₹499"
        period="/mo"
        buttonLabel="Start Shop Pro"
        primary
        features={[
          'Missed-call WhatsApp auto-replies (24×7)',
          'Hinglish order-to-bill parser from voice notes',
          'Automated 9 PM Daily Hisab & udhaar log',
        ]}
      />
      <PlanCard
        planKey="vip"
        planName="Business VIP"
        kicker="HIGHER TIER"
        description="For multi-counter distributors, wholesalers & growing brands."
        price="₹1,499"
        period="/mo"
        buttonLabel="Go Business VIP"
        features={[
          'Full WhatsApp + Gmail + Call workflows',
          'Leak Analytics & 1-click deal recovery',
          'Dedicated 1-on-1 WhatsApp onboarding setup',
        ]}
      />
    </motion.div>
  );
}

function MobileNav({ cartCount, cartBump }) {
  return (
    <motion.nav
      className="mobile-bottom-nav"
      aria-label="Mobile quick navigation"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={spring}
    >
      <motion.a href="/studio" data-route-link whileTap={{ scale: 0.96 }}>
        <span aria-hidden="true">✦</span><small>Chat</small>
      </motion.a>
      <motion.a href="/shop" data-route-link whileTap={{ scale: 0.96 }}>
        <span aria-hidden="true">◇</span><small>Plans</small>
      </motion.a>
      <motion.button type="button" id="mobileCartBtn" whileTap={{ scale: 0.96 }}>
        <span aria-hidden="true">▱</span><small>Cart</small>
        {cartCount > 0 && (
          <motion.span
            key={cartBump}
            id="mobileCartBadge"
            className="mobile-cart-badge"
            initial={{ scale: 1 }}
            animate={{ scale: [1, 1.35, 1] }}
            transition={{ duration: 0.28 }}
          >
            {cartCount}
          </motion.span>
        )}
      </motion.button>
    </motion.nav>
  );
}

function CartDrawer({ open, cart, onClose }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          key="cart"
          id="cartDrawer"
          className="cart-drawer"
          aria-label="Plan cart"
          initial={{ x: '100%', opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: '100%', opacity: 0 }}
          transition={spring}
        >
          <div className="cart-drawer-head">
            <div>
              <span className="meta-tag">YOUR CART</span>
              <h3>Selected plan</h3>
            </div>
            <motion.button
              type="button"
              id="cartDrawerClose"
              className="tier-btn"
              aria-label="Close cart"
              whileTap={{ scale: 0.96 }}
              onClick={onClose}
            >
              ×
            </motion.button>
          </div>
          <div className="cart-item">
            <strong id="cartPlanName">{cart.planName}</strong>
            <span id="cartPlanPrice">{cart.price}</span>
            <span id="cartPromptLimit">{cart.promptLimit}</span>
            <span id="cartHardwareItem" hidden={!cart.hardwarePrebook}>
              ARVEN Hardware Prebook · ₹499 deposit
            </span>
          </div>
          <motion.button
            type="button"
            id="cartCheckoutBtn"
            className="submit-btn full-width"
            whileTap={{ scale: 0.96 }}
            onClick={() => dispatch('motion:cart-checkout')}
          >
            Continue to Checkout →
          </motion.button>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

function UpsellModal({ open, planName, onClose }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="upsell"
          id="planUpsellModal"
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="planUpsellTitle"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <motion.div
            className="modal-card plan-upsell-card glass-surface"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={spring}
          >
            <span className="meta-tag">PLAN CHECKOUT</span>
            <h3 id="planUpsellTitle" className="modal-title">
              Before you checkout, would you like to:
            </h3>
            <p className="plan-upsell-selected">
              Selected: <strong id="planUpsellSelectedPlan">{planName}</strong>
            </p>
            <div className="plan-upsell-actions">
              <motion.button
                type="button"
                id="planUpsellUpgradeBtn"
                className="submit-btn full-width"
                whileTap={{ scale: 0.96 }}
                onClick={() => dispatch('motion:upsell-upgrade')}
              >
                Upgrade Plan
              </motion.button>
              <motion.button
                type="button"
                id="planUpsellHardwareBtn"
                className="tier-btn full-width"
                whileTap={{ scale: 0.96 }}
                onClick={() => dispatch('motion:upsell-hardware')}
              >
                Prebook Our Hardware
              </motion.button>
            </div>
            <motion.button
              type="button"
              id="planUpsellContinueBtn"
              className="text-action-link plan-upsell-continue"
              whileTap={{ scale: 0.96 }}
              onClick={() => dispatch('motion:upsell-continue')}
            >
              Continue with selected plan only
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function AdminTabs({ activeFilter }) {
  const filters = [
    ['all', 'All'],
    ['login', 'Logins'],
    ['abandoned_cart', 'Abandoned Carts'],
    ['checkout', 'Checkouts'],
  ];
  return (
    <div className="tabs">
      {filters.map(([filter, label]) => (
        <motion.button
          type="button"
          key={filter}
          className="btn tab"
          data-filter={filter}
          aria-selected={activeFilter === filter}
          whileTap={{ scale: 0.96 }}
          transition={spring}
        >
          {activeFilter === filter && (
            <motion.span
              layoutId="admin-filter-active"
              className="admin-filter-active-indicator"
              transition={spring}
            />
          )}
          {label}
        </motion.button>
      ))}
    </div>
  );
}

function SocialAuthButtons({ loading, onProvider, onMagicLink }) {
  const providers = [
    ['google', 'Continue with Google', 'G'],
    ['apple', 'Continue with Apple', 'A'],
    ['github', 'Continue with GitHub', 'GH'],
  ];
  return (
    <div className="social-auth-block">
      <div className="social-auth-buttons">
        {providers.map(([provider, label, mark]) => (
          <motion.button
            type="button"
            key={provider}
            className={`social-auth-btn social-auth-${provider}`}
            disabled
            aria-label={`${label} — coming soon`}
            transition={spring}
            onClick={() => onProvider(provider)}
          >
            <span className="social-auth-mark" aria-hidden="true">{mark}</span>
            <span>{label}</span>
            <small className="oauth-coming-soon">Coming soon</small>
          </motion.button>
        ))}
      </div>
      <div className="auth-divider"><span>OR CONTINUE WITH EMAIL</span></div>
      <form
        className="magic-link-form"
        onSubmit={(event) => {
          event.preventDefault();
          const email = new FormData(event.currentTarget).get('email');
          onMagicLink(String(email || '').trim());
        }}
      >
        <label htmlFor="magicLinkEmail">Magic Link (passwordless email OTP)</label>
        <div className="magic-link-row">
          <input
            id="magicLinkEmail"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="you@shop.in"
            required
          />
          <motion.button
            type="submit"
            className="tier-btn"
            disabled={Boolean(loading)}
            whileTap={{ scale: 0.97 }}
            transition={spring}
          >
            {loading === 'magic-link' ? 'Sending...' : 'Send Magic Link'}
            {loading === 'magic-link' && <span className="auth-spinner" aria-hidden="true"></span>}
          </motion.button>
        </div>
      </form>
    </div>
  );
}

function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  return (
    <motion.div
      className="motion-scroll-progress"
      aria-hidden="true"
      style={{ scaleX: scrollYProgress, transformOrigin: '0% 50%' }}
    />
  );
}

function MotionApp() {
  const [upsellOpen, setUpsellOpen] = useState(false);
  const [upsellPlan, setUpsellPlan] = useState('Shop Pro');
  const [cartOpen, setCartOpen] = useState(false);
  const [cart, setCart] = useState({
    planName: 'Shop Pro',
    price: '₹499 /mo',
    promptLimit: '500 prompts',
    hardwarePrebook: false,
  });
  const [cartCount, setCartCount] = useState(0);
  const [cartBump, setCartBump] = useState(0);
  const [activeBilling, setActiveBilling] = useState('monthly');
  const [activeAdminFilter, setActiveAdminFilter] = useState('all');
  const [authLoading, setAuthLoading] = useState('');

  useLayoutEffect(() => {
    window.motionApp = {
      openUpsell: () => setUpsellOpen(true),
      closeUpsell: () => setUpsellOpen(false),
      setUpsellPlan,
      openCart: () => setCartOpen(true),
      closeCart: () => setCartOpen(false),
      setCart,
      addCartItem: () => {
        setCartCount((count) => count + 1);
        setCartBump((count) => count + 1);
      },
      setBillingCycle: setActiveBilling,
      setAdminFilter: setActiveAdminFilter,
      setAuthLoading,
    };
    return () => {
      if (window.motionApp) delete window.motionApp;
    };
  }, []);

  useLayoutEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!finePointer.matches) return undefined;
    const cards = Array.from(document.querySelectorAll(
      '.hero-preview-card, [data-tilt-card], .landing-step-card, .landing-cap-card, .landing-plan-card, .landing-trust-card'
    ));
    const cleanups = cards.map((card) => {
      const onPointerMove = (event) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        const rotateY = Math.max(-10, Math.min(10, (x - 0.5) * 20));
        const rotateX = Math.max(-10, Math.min(10, (0.5 - y) * 20));
        card.style.setProperty('--tilt-x', `${rotateX.toFixed(2)}deg`);
        card.style.setProperty('--tilt-y', `${rotateY.toFixed(2)}deg`);
        card.style.setProperty('--glare-x', `${(x * 100).toFixed(1)}%`);
        card.style.setProperty('--glare-y', `${(y * 100).toFixed(1)}%`);
        card.style.setProperty('--glare-dx', `${((x - 0.5) * rect.width).toFixed(1)}px`);
        card.style.setProperty('--glare-dy', `${((y - 0.5) * rect.height).toFixed(1)}px`);
        card.classList.add('is-pointer-tilting');
      };
      const onPointerLeave = () => {
        card.style.setProperty('--tilt-x', '0deg');
        card.style.setProperty('--tilt-y', '0deg');
        card.classList.remove('is-pointer-tilting');
      };
      card.addEventListener('pointermove', onPointerMove, { passive: true });
      card.addEventListener('pointerleave', onPointerLeave, { passive: true });
      return () => {
        card.removeEventListener('pointermove', onPointerMove);
        card.removeEventListener('pointerleave', onPointerLeave);
      };
    });
    return () => cleanups.forEach((cleanup) => cleanup());
  }, []);

  const heroCtaTarget = document.getElementById('motionHeroCtaRoot');
  const heroPreviewTarget = document.getElementById('motionHeroPreviewRoot');
  const billingTarget = document.getElementById('motionBillingTabsRoot');
  const pricingTarget = document.getElementById('motionPricingGridRoot');
  const mobileNavTarget = document.getElementById('motionMobileNavRoot');
  const cartTarget = document.getElementById('motionCartRoot');
  const upsellTarget = document.getElementById('motionUpsellRoot');
  const adminTabsTarget = document.getElementById('motionAdminTabsRoot');
  const socialAuthTarget = document.getElementById('motionSocialAuthRoot');

  return (
    <>
      <ScrollProgress />
      {heroCtaTarget && createPortal(<HeroCtaRow />, heroCtaTarget)}
      {heroPreviewTarget && createPortal(<HeroPreviewCard />, heroPreviewTarget)}
      {billingTarget && createPortal(<BillingTabs activeBilling={activeBilling} />, billingTarget)}
      {pricingTarget && createPortal(<PricingGrid />, pricingTarget)}
      {mobileNavTarget && createPortal(
        <MobileNav cartCount={cartCount} cartBump={cartBump} />,
        mobileNavTarget
      )}
      {cartTarget && createPortal(
        <CartDrawer open={cartOpen} cart={cart} onClose={() => setCartOpen(false)} />,
        cartTarget
      )}
      {upsellTarget && createPortal(
        <UpsellModal
          open={upsellOpen}
          planName={upsellPlan}
          onClose={() => {
            setUpsellOpen(false);
            dispatch('motion:upsell-close');
          }}
        />,
        upsellTarget
      )}
      {adminTabsTarget && createPortal(
        <AdminTabs activeFilter={activeAdminFilter} />,
        adminTabsTarget
      )}
      {socialAuthTarget && createPortal(
        <SocialAuthButtons
          loading={authLoading}
          onProvider={(provider) => {
            setAuthLoading(provider);
            window.dispatchEvent(new CustomEvent('motion:social-auth', {
              detail: { provider },
            }));
          }}
          onMagicLink={(email) => {
            setAuthLoading('magic-link');
            window.dispatchEvent(new CustomEvent('motion:magic-link', {
              detail: { email },
            }));
          }}
        />,
        socialAuthTarget
      )}
    </>
  );
}

const motionRoot = document.getElementById('motionRoot');
if (motionRoot) {
  const root = createRoot(motionRoot);
  flushSync(() => {
    root.render(
      <MotionConfig reducedMotion="user">
        <MotionApp />
      </MotionConfig>
    );
  });
}
