import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowRight,
  BadgeCheck,
  Check,
  ChevronRight,
  FileCheck2,
  FileText,
  FolderOpen,
  Landmark,
  LockKeyhole,
  Mail,
  MailCheck,
  MailPlus,
  MapPin,
  PackageCheck,
  Printer,
  Scale,
  ShieldCheck,
  Sparkles,
  Stamp,
  Upload,
  type LucideIcon,
} from "lucide-react";
import { publishedVerticals, type Vertical } from "../data/verticals";

const iconMap: Record<Vertical["icon"], LucideIcon> = {
  landmark: Landmark,
  scale: Scale,
  folder: FolderOpen,
  shield: ShieldCheck,
  briefcase: PackageCheck,
  globe: MapPin,
};

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Mail-a-PDF — Prepare it. Review it. Mail it." },
      {
        name: "description",
        content:
          "Upload a PDF or write a letter, review the exact document, and send real physical mail without owning a printer.",
      },
      { property: "og:title", content: "Mail-a-PDF — Prepare it. Review it. Mail it." },
      {
        property: "og:description",
        content: "Important documents deserve more than an attachment. Prepare, review, and mail them online.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  component: HomePage,
});

function BrandMark() {
  return (
    <a className="brand" href="/" aria-label="Mail-a-PDF home">
      <span className="brand-icon"><Mail size={21} strokeWidth={1.8} /></span>
      <span>mail<span className="brand-dash">-a-</span>pdf</span>
    </a>
  );
}

function Header() {
  return (
    <header className="site-header">
      <div className="header-inner">
        <BrandMark />
        <nav className="main-nav" aria-label="Main navigation">
          <a href="#how-it-works">How it works</a>
          <a href="#services">Specialized services</a>
          <a href="#mailing">Mailing options</a>
        </nav>
        <a className="header-cta" href="#start">Start a letter <ArrowRight size={15} /></a>
      </div>
    </header>
  );
}

function HeroDocument() {
  return (
    <div className="hero-art" aria-label="Illustration of a prepared letter ready for mailing">
      <div className="art-orbit orbit-one" />
      <div className="art-orbit orbit-two" />
      <div className="paper-shadow" />
      <div className="document-sheet">
        <div className="document-topline"><span>MAIL-A-PDF</span><span>DOCUMENT PREVIEW</span></div>
        <div className="document-address">
          <span className="tiny-label">RECIPIENT</span>
          <strong>Office of the Director</strong>
          <span>100 Main Street</span>
          <span>Washington, DC 20001</span>
        </div>
        <div className="document-date">December 4, 2026</div>
        <div className="document-title">Regarding your recent notice</div>
        <div className="document-lines"><i /><i /><i /><i /><i /><i className="short" /></div>
        <div className="document-signature">Sincerely,</div>
        <div className="document-bottom"><span>PAGE 1 OF 2</span><span className="document-check"><Check size={12} /> REVIEWED</span></div>
      </div>
      <div className="envelope">
        <div className="envelope-flap" />
        <div className="envelope-stamp"><Stamp size={24} /><span>POST</span></div>
        <div className="envelope-address"><i /><i /><i /></div>
      </div>
      <div className="floating-proof"><span className="proof-icon"><MailCheck size={19} /></span><span><b>Ready for mailing</b><small>Final review complete</small></span><Check size={17} className="proof-check" /></div>
      <div className="floating-seal"><ShieldCheck size={18} /><span>YOUR DOCUMENT.<br />YOUR APPROVAL.</span></div>
    </div>
  );
}

function Hero() {
  return (
    <section className="hero">
      <div className="hero-wash" />
      <div className="hero-inner">
        <div className="hero-copy">
          <div className="eyebrow light"><span className="eyebrow-dot" /> REAL MAIL. WITHOUT THE PRINTER.</div>
          <h1>Important documents deserve <em>to be delivered.</em></h1>
          <p className="hero-lede">
            Upload a PDF or write a letter. We prepare it for print, show you exactly what will be sent,
            and put real physical mail in motion — all from your browser.
          </p>
          <div className="hero-actions">
            <a className="button button-coral" href="#start">Prepare a document <ArrowRight size={17} /></a>
            <a className="button button-ghost" href="#how-it-works">See how it works <ArrowDown size={16} /></a>
          </div>
          <div className="hero-assurances">
            <span><ShieldCheck size={17} /> Private by design</span>
            <span><FileCheck2 size={17} /> Review before sending</span>
            <span><MapPin size={17} /> Physical delivery</span>
          </div>
        </div>
        <HeroDocument />
      </div>
      <div className="hero-bottomline"><span>THE SIMPLE WAY TO SEND WHAT MATTERS</span><span>PREPARE&nbsp; / &nbsp;REVIEW&nbsp; / &nbsp;MAIL</span></div>
    </section>
  );
}

function TrustStrip() {
  const items = [
    { icon: LockKeyhole, title: "Your documents stay yours", detail: "Privacy-conscious handling" },
    { icon: FileCheck2, title: "See it before it goes", detail: "Review the final PDF" },
    { icon: MailCheck, title: "Real physical mail", detail: "Printed and sent for you" },
    { icon: BadgeCheck, title: "Clear costs upfront", detail: "Approve before submission" },
  ];
  return (
    <section className="trust-strip" aria-label="Service commitments">
      {items.map(({ icon: Icon, title, detail }) => (
        <div className="trust-item" key={title}><span className="trust-icon"><Icon size={20} /></span><span><b>{title}</b><small>{detail}</small></span></div>
      ))}
    </section>
  );
}

function VerticalCard({ vertical }: { vertical: Vertical }) {
  const Icon = iconMap[vertical.icon];
  return (
    <a className="vertical-card" href={vertical.href} key={vertical.id}>
      <span className="vertical-icon"><Icon size={22} /></span>
      <span className="vertical-copy"><small>{vertical.eyebrow}</small><b>{vertical.title}</b><span>{vertical.description}</span></span>
      <ChevronRight size={18} className="vertical-arrow" />
    </a>
  );
}

function Verticals() {
  return (
    <section className="vertical-section section-pad" id="services">
      <div className="section-heading">
        <div>
          <div className="eyebrow"><span className="eyebrow-dot" /> SPECIALIZED HELP</div>
          <h2>One simple service.<br /><em>More ways to put it to work.</em></h2>
        </div>
        <p>Some documents need more than a stamp. As our specialist services are ready, they’ll appear here — each focused on one problem and built to stand on its own.</p>
      </div>
      {publishedVerticals.length > 0 ? (
        <div className="vertical-grid">{publishedVerticals.map((vertical) => <VerticalCard key={vertical.id} vertical={vertical} />)}</div>
      ) : (
        <div className="vertical-empty">
          <div className="empty-mark"><FolderOpen size={23} /></div>
          <div><b>Specialized services are on the way.</b><p>We’re building these carefully. New services will appear here as soon as they’re ready to use.</p></div>
          <span className="empty-status"><span /> DIRECTORY OPEN</span>
        </div>
      )}
      <div className="vertical-footnote"><Sparkles size={15} /> New services will be added here as independent products — no clutter, no unfinished links.</div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    { number: "01", icon: Upload, title: "Bring your document", text: "Upload an existing PDF or prepare a letter in your browser. No printer or special software needed." },
    { number: "02", icon: FileCheck2, title: "Review every detail", text: "Check the pages, recipient, return address, and mailing service. Nothing is sent behind your back." },
    { number: "03", icon: MailPlus, title: "Approve and send", text: "See the actual print-and-post cost, approve the final version, and authorize the mailing." },
  ];
  return (
    <section className="how-section section-pad" id="how-it-works">
      <div className="section-heading centered">
        <div className="eyebrow"><span className="eyebrow-dot" /> A CLEAR PROCESS</div>
        <h2>From your screen<br /><em>to their mailbox.</em></h2>
        <p>No printer. No trip to the post office. No guessing what was sent.</p>
      </div>
      <div className="steps-grid">
        {steps.map(({ number, icon: Icon, title, text }) => (
          <article className="step-card" key={number}>
            <div className="step-top"><span>{number}</span><Icon size={22} /></div>
            <h3>{title}</h3><p>{text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function MailingOptions() {
  return (
    <section className="mailing-section section-pad" id="mailing">
      <div className="mailing-panel">
        <div className="mailing-copy">
          <div className="eyebrow light"><span className="eyebrow-dot" /> POSTAL OPTIONS</div>
          <h2>Choose the delivery<br /><em>your document needs.</em></h2>
          <p>Send an everyday letter or choose an enhanced postal service when the situation calls for it. Available services and exact prices are shown before you approve.</p>
          <a className="text-link light-link" href="#start">Explore the process <ArrowRight size={16} /></a>
        </div>
        <div className="mailing-options">
          <div className="mail-option"><span className="option-icon"><Mail size={19} /></span><span><b>Standard mail</b><small>For everyday correspondence</small></span><Check size={16} /></div>
          <div className="mail-option"><span className="option-icon"><Stamp size={19} /></span><span><b>Certified Mail</b><small>For eligible mailings needing proof of mailing</small></span><Check size={16} /></div>
          <div className="mail-option"><span className="option-icon"><PackageCheck size={19} /></span><span><b>Additional services</b><small>Options depend on provider and destination</small></span><Check size={16} /></div>
          <div className="mail-note"><ShieldCheck size={16} /> Nothing is submitted until you review and explicitly authorize it.</div>
        </div>
      </div>
    </section>
  );
}

function FinalCallout() {
  return (
    <section className="final-section section-pad" id="start">
      <div className="final-inner">
        <div className="final-stamp"><Mail size={26} /></div>
        <div className="eyebrow"><span className="eyebrow-dot" /> READY WHEN YOU ARE</div>
        <h2>Let's get that document<br /><em>where it needs to go.</em></h2>
        <p>Mail-a-PDF is being rebuilt around a straightforward promise: prepare carefully, review completely, and send only with your approval.</p>
        <a className="button button-dark" href="mailto:hello@mail-a-pdf.com?subject=Mail-a-PDF%20early%20access">Get launch updates <ArrowRight size={17} /></a>
        <small className="final-note">The software is designed to be free to use. Printing and postage are separate real-world costs.</small>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner"><BrandMark /><span>Documents prepared with care. Mail sent with your approval.</span><span>© {new Date().getFullYear()} Mail-a-PDF</span></div>
    </footer>
  );
}

function HomePage() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <TrustStrip />
        <Verticals />
        <HowItWorks />
        <MailingOptions />
        <FinalCallout />
      </main>
      <Footer />
    </>
  );
}
