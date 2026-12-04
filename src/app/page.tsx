import Image from "next/image";
import Link from "next/link";
import { consultation, founder, practitioners } from "@/lib/consultation";
import BotanicalScene from "./botanical-scene";
import ConsultationGuide from "./consultation-guide";
import ProductGallery from "./product-gallery";

const email = "Varnanaturals.abi@gmail.com";
const contactPhone = consultation.phone;
const contactPhoneHref = "tel:" + contactPhone.replaceAll(" ", "");
const instagram = { handle: "@dr._abinayasri", url: "https://www.instagram.com/dr._abinayasri/" };

const contactMethods = [
  { label: "Email", footerLabel: "Email us", value: email, href: "mailto:" + email },
  { label: "Phone", footerLabel: "Call us", value: contactPhone, href: contactPhoneHref },
  { label: "Instagram", footerLabel: "Instagram", value: instagram.handle, href: instagram.url },
];

const navigation = [
  { href: "#about", label: "About" },
  { href: "#story", label: "Our Story" },
  { href: "#services", label: "Consultation topics" },
  { href: "#consultation", label: "Consultation" },
  { href: "#products", label: "Products" },
  { href: "#contact", label: "Contact" },
];

const principles = [
  {
    title: "Personalised care",
    description: "Tell us about your skincare and wellness questions and what you want to understand before choosing your next step.",
  },
  {
    title: "Clear guidance",
    description: "Take time to ask questions and talk through your choices with your practitioner.",
  },
  {
    title: "Natural wellness",
    description: "Make space for a conversation about your usual routines, lifestyle, and wellbeing.",
  },
];

const steps = [
  {
    title: "Enter your booking details",
    description: "Add your name, email and mobile number, and choose a practitioner.",
  },
  {
    title: "Pay the ₹99 consultation fee",
    description: "Use the UPI QR on the booking page and keep the reference from your payment app.",
  },
  {
    title: "Send your reference on WhatsApp",
    description: "Review and send the prepared message so the team can verify your payment.",
  },
  {
    title: "Receive confirmation by phone",
    description:
      "After verifying the payment, the team calls to arrange and confirm your appointment.",
  },
];

const questions = [
  {
    question: "How much does a consultation cost?",
    answer: "The online consultation fee is " + consultation.fee + ". For payment questions, call " + contactPhone + ".",
  },
  {
    question: "When can I arrange a consultation?",
    answer: "Consultation hours are " + consultation.hours + ". The team will call after verifying your payment.",
  },
  {
    question: "How will I know my appointment is confirmed?",
    answer: "Send your UPI reference on WhatsApp after paying. The team will verify the payment and call to confirm your appointment.",
  },
  {
    question: "What can I bring to the conversation?",
    answer: "Bring any questions about your skin, your current routine, or the wellness choices you’d like to talk through.",
  },
];

function BrandLink() {
  return (
    <a className="brand" href="#home" aria-label="Varna Naturals home">
      <Image
        src="/images/varna-logo.jpeg"
        alt=""
        width={1296}
        height={1214}
        sizes="56px"
        loading="eager"
      />
      <span className="brand-name">Varna <span>Naturals</span></span>
    </a>
  );
}

function NavigationLinks() {
  return navigation.map(({ href, label }) => (
    <a key={href} href={href}>{label}</a>
  ));
}

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header">
        <div className="shell header-inner">
          <BrandLink />
          <nav className="desktop-navigation" aria-label="Main navigation">
            <NavigationLinks />
          </nav>
          <Link className="button header-action" href="/booking">
            Begin Your Consultation
          </Link>
          <details className="mobile-navigation">
            <summary aria-label="Menu">
              <span className="menu-icon" aria-hidden="true"><span /><span /><span /></span>
            </summary>
            <nav aria-label="Main navigation"><NavigationLinks /></nav>
          </details>
        </div>
      </header>

      <main id="main" tabIndex={-1}>
        <section className="hero-stage" aria-labelledby="hero-title">
          <div className="hero shell">
            <div className="hero-copy">
              <p className="eyebrow">Doctor-led skincare and wellness</p>
              <h1 id="hero-title">Start with a conversation about your skin.</h1>
              <p className="hero-description">
                Personalised skincare and wellness guidance begins with understanding your individual needs.
              </p>
              <div className="hero-actions">
                <Link className="button" href="/booking">
                  Begin Your Consultation <span aria-hidden="true">→</span>
                </Link>
                <a className="button button-outline" href="#services">Explore consultation topics</a>
              </div>
              <p className="consultation-summary">
                <strong>{consultation.fee}</strong> · {consultation.mode} consultation
              </p>
            </div>
          </div>
          <BotanicalScene />
        </section>

        <section className="approach shell" id="about" aria-labelledby="approach">
          <div className="approach-header" data-reveal>
            <h2 id="approach">Care begins with listening.</h2>
            <p>
              Varna Naturals brings professional guidance and natural skincare together
              to help you make more informed choices about your skin and wellbeing.
            </p>
          </div>
          <ul className="principles" data-reveal>
            {principles.map(({ title, description }) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{description}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="founder-story shell" id="story" aria-labelledby="founder">
          <div id="practitioner" data-reveal>
            <p className="eyebrow">Our Story</p>
            <h2 id="founder">Meet <em>{founder.name}.</em></h2>
            <p className="founder-credential">
              <strong>{founder.qualification} · {founder.role}</strong>
            </p>
          </div>
          <div className="founder-copy" data-reveal>
            <p>
              Dr. Abinayasri&apos;s personal experience with skin concerns led her to look
              beyond the surface and learn more about the ways skin, lifestyle and well-being
              can intersect.
            </p>
            <p>
              Her personal mission is to help women feel heard, supported and more confident
              in their own skin through thoughtful, individualized guidance.
            </p>
            <a className="text-link" href="#consultation">See consultation details <span aria-hidden="true">↓</span></a>
          </div>
        </section>

        <ConsultationGuide phoneHref={contactPhoneHref} />

        <section className="approach shell" id="practitioners" aria-labelledby="practitioners-title">
          <h2 id="practitioners-title" data-reveal>Our practitioners</h2>
          <ul className="consultation-grid" data-reveal>
            {practitioners.map(({ name, qualification, role }) => (
              <li className="guide-panel" key={name}>
                <div>
                  <h3>{name}</h3>
                  <p>{role ? qualification + " · " + role : qualification}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <ProductGallery email={email} />

        <section
          className="consultation-section"
          id="consultation"
          aria-labelledby="consultation-title"
          tabIndex={-1}
        >
          <div className="shell consultation-grid">
            <div className="consultation-details" data-reveal>
              <div id="booking">
                <p className="eyebrow">Online consultation</p>
                <h2 id="consultation-title">How to arrange your consultation</h2>
              </div>
              <dl className="consultation-facts">
                <div><dt>Fee</dt><dd>{consultation.fee}</dd></div>
                <div><dt>Format</dt><dd>{consultation.mode}</dd></div>
                <div><dt>Hours</dt><dd>{consultation.hours}</dd></div>
              </dl>
            </div>
            <div className="consultation-process" data-reveal>
              <ol className="consultation-steps">
                {steps.map(({ title, description }) => (
                  <li key={title}>
                    <h3>{title}</h3>
                    <p>{description}</p>
                  </li>
                ))}
              </ol>
              <Link className="button" href="/booking">
                Continue to payment <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </section>

        <section className="faq shell" id="questions" aria-labelledby="faq-title">
          <h2 id="faq-title" data-reveal>Questions before you begin?</h2>
          <div className="faq-list" data-reveal>
            {questions.map(({ question, answer }) => (
              <details key={question}>
                <summary>{question}<span aria-hidden="true" /></summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="contact-section" id="contact" aria-labelledby="contact-title">
          <div className="contact-grid shell">
            <div className="contact-intro" data-reveal>
              <p className="eyebrow">We’re here to listen</p>
              <h2 id="contact-title">Let&apos;s stay <em>connected.</em></h2>
              <p>Questions, curiosities or a hello? We’d love to hear from you.</p>
            </div>
            <address className="contact-methods" data-reveal>
              {contactMethods.map(({ label, value, href }) => (
                <a key={label} href={href} className="contact-row">
                  <span className="contact-channel">{label}</span>
                  <span className="contact-value">{value}</span>
                  <span className="contact-arrow" aria-hidden="true">↗</span>
                </a>
              ))}
            </address>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="shell footer-grid">
          <div className="footer-brand">
            <BrandLink />
            <p className="footer-tagline">Skin · Wellness · Harmony</p>
            <p>Thoughtful skin and wellness guidance, rooted in care.</p>
          </div>
          <div className="footer-group">
            <h2 className="eyebrow" id="footer-explore">Explore</h2>
            <nav className="footer-navigation" aria-labelledby="footer-explore">
              <a href="#story">Our Story</a>
              <a href="#services">Services</a>
              <a href="#about">Our Approach</a>
              <a href="#products">Products</a>
            </nav>
          </div>
          <div className="footer-group">
            <h2 className="eyebrow" id="footer-hello">Say Hello</h2>
            <nav className="footer-navigation" aria-labelledby="footer-hello">
              {contactMethods.map(({ footerLabel, href }) => (
                <a key={footerLabel} href={href}>{footerLabel}</a>
              ))}
            </nav>
          </div>
          <div className="footer-bottom">
            <p className="footer-note">
              Consultations provide skincare and wellness guidance. For medical diagnosis or
              treatment, speak with an appropriately qualified healthcare professional.
            </p>
            <a href="#home">Back to top <span aria-hidden="true">↑</span></a>
          </div>
        </div>
      </footer>
    </>
  );
}
