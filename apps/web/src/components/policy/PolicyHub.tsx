import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Cookie,
  FileText,
  Layers,
  Mail,
  RefreshCw,
  ShieldCheck,
  Truck,
  XCircle,
} from 'lucide-react';
import {
  policyDocuments,
  type PolicyDocument,
  type PolicyTabId,
} from '../../data/policies';

interface PolicyHubProps {
  initialTab?: PolicyTabId;
  contactEmail: string;
  brandName: string;
}

const VALID_TABS = new Set<PolicyTabId>(policyDocuments.map((d) => d.id));

function PolicyIcon({
  name,
  className = 'w-5 h-5',
}: {
  name: PolicyDocument['iconName'];
  className?: string;
}) {
  switch (name) {
    case 'file-text':
      return <FileText className={className} />;
    case 'refresh-cw':
      return <RefreshCw className={className} />;
    case 'x-circle':
      return <XCircle className={className} />;
    case 'shield-check':
      return <ShieldCheck className={className} />;
    case 'truck':
      return <Truck className={className} />;
    case 'layers':
      return <Layers className={className} />;
    case 'cookie':
      return <Cookie className={className} />;
  }
}

export default function PolicyHub({
  initialTab = 'terms',
  contactEmail,
  brandName,
}: PolicyHubProps) {
  const [activeTab, setActiveTab] = useState<PolicyTabId>(initialTab);

  useEffect(() => {
    const syncFromUrl = () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const tabParam = params.get('tab') as PolicyTabId | null;
        if (tabParam && VALID_TABS.has(tabParam)) {
          setActiveTab(tabParam);
        }
      } catch {
        // Ignore URL parsing errors in restricted environments
      }
    };

    syncFromUrl();
    window.addEventListener('popstate', syncFromUrl);
    return () => window.removeEventListener('popstate', syncFromUrl);
  }, []);

  const handleSelectTab = (tabId: PolicyTabId) => {
    setActiveTab(tabId);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('tab', tabId);
      window.history.replaceState({}, '', url.toString());
    } catch {
      // Ignore history API errors
    }
  };

  const activeDoc =
    policyDocuments.find((doc) => doc.id === activeTab) ?? policyDocuments[0];

  return (
    <div className="container-shell pt-28 pb-20">
      {/* Top Back Navigation */}
      <div className="mb-6">
        <a
          href="/"
          className="inline-flex items-center gap-2 text-xs font-mono-label text-[#4f4d47] hover:text-[#171717] transition-colors px-3.5 py-2 rounded-full border border-[#DAD5CA] bg-white/80 hover:bg-white shadow-sm"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </a>
      </div>

      {/* Hero Header Banner */}
      <div
        className="rounded-2xl border border-[#DAD5CA] p-7 sm:p-10 mb-8 shadow-sm"
        style={{
          background:
            'linear-gradient(135deg, rgba(242, 184, 212, 0.28) 0%, rgba(255, 255, 255, 0.94) 50%, rgba(68, 77, 206, 0.14) 100%)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <span className="font-mono-label text-[#FF5A36]">
            [ Legal &amp; Studio Policies ]
          </span>
          <span className="font-mono-label text-[#6E6B65]">
            Effective · {activeDoc.lastUpdated}
          </span>
        </div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#171717] mb-3">
          Legal <em className="italic font-serif font-semibold">Policies.</em>
        </h1>
        <p className="text-sm sm:text-base text-[#4f4d47] max-w-2xl leading-relaxed m-0">
          Review our Terms &amp; Conditions, Refund &amp; Reprint Guarantee,
          Cancellation Policy, Privacy Policy, Shipping &amp; Delivery, Artwork
          Guidelines, and Cookie Policy for {brandName}.
        </p>
      </div>

      {/* Two-Column Architecture: Left Table of Contents + Right Content Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Sidebar: Table of Contents */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
          <div className="rounded-2xl bg-white border border-[#DAD5CA] shadow-sm overflow-hidden">
            {/* Solid Accent Header Bar */}
            <div className="bg-[#444DCE] text-white px-5 py-4 flex items-center gap-2.5">
              <FileText className="w-4 h-4 shrink-0" />
              <span className="text-xs font-mono-label tracking-wider font-semibold text-white">
                Table of Contents
              </span>
            </div>

            {/* Vertical Tab List */}
            <nav
              aria-label="Legal policy sections"
              role="tablist"
              className="p-3 space-y-1.5"
            >
              {policyDocuments.map((doc) => {
                const isActive = doc.id === activeDoc.id;
                return (
                  <button
                    key={doc.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleSelectTab(doc.id)}
                    style={
                      isActive
                        ? {
                            background: `linear-gradient(135deg, ${doc.accentFrom} 0%, ${doc.accentTo} 100%)`,
                          }
                        : undefined
                    }
                    className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl text-left text-sm transition-all ${
                      isActive
                        ? 'text-white font-semibold shadow-sm'
                        : 'text-[#2b2a27] hover:bg-[#F5F2EB] font-medium'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <PolicyIcon
                        name={doc.iconName}
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-white' : 'text-[#6E6B65]'
                        }`}
                      />
                      <span className="truncate">{doc.shortTitle}</span>
                    </span>
                    <ChevronRight
                      className={`w-4 h-4 shrink-0 transition-transform ${
                        isActive
                          ? 'text-white translate-x-0.5'
                          : 'text-[#9a968e]'
                      }`}
                    />
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Direct Support Card */}
          <div className="rounded-2xl bg-[#EAE5DA]/60 border border-[#DAD5CA] p-5 space-y-2.5">
            <div className="font-mono-label text-[#171717]">
              Questions about an order?
            </div>
            <p className="text-xs text-[#4f4d47] leading-relaxed m-0">
              Reach our Jaipur studio desk for proof clarifications, GST
              billing, or reprint support.
            </p>
            <div className="pt-1 flex flex-col gap-1.5 text-xs">
              <a
                href={`mailto:${contactEmail}`}
                className="inline-flex items-center gap-2 font-semibold text-[#171717] hover:text-[#FF5A36] transition-colors"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>{contactEmail}</span>
              </a>
              <a
                href="/contact/"
                className="inline-flex items-center gap-1 font-mono-label text-[#444DCE] hover:text-[#FF5A36] transition-colors pt-1"
              >
                <span>Open Enquiry Form ↗</span>
              </a>
            </div>
          </div>
        </aside>

        {/* Right Content Card */}
        <article
          role="tabpanel"
          aria-label={activeDoc.title}
          className="lg:col-span-8 rounded-2xl bg-white border border-[#DAD5CA] shadow-sm p-6 sm:p-10"
        >
          {/* Section Header */}
          <div className="flex items-start gap-4 mb-5">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center text-white shrink-0 shadow-sm"
              style={{
                background: `linear-gradient(135deg, ${activeDoc.accentFrom} 0%, ${activeDoc.accentTo} 100%)`,
              }}
            >
              <PolicyIcon name={activeDoc.iconName} className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#171717] m-0">
                {activeDoc.title}
              </h2>
              <p className="text-sm text-[#6E6B65] mt-1 mb-0">
                {activeDoc.subtitle}
              </p>
            </div>
          </div>

          {/* Gradient Divider Line */}
          <div
            className="h-[2px] w-full rounded-full mb-7"
            style={{
              background: `linear-gradient(90deg, ${activeDoc.accentFrom} 0%, ${activeDoc.accentTo} 100%)`,
            }}
          />

          {/* Intro Paragraph */}
          <p className="text-sm sm:text-[15px] text-[#3a3833] leading-relaxed mb-8">
            {activeDoc.intro}
          </p>

          {/* Policy Sections */}
          <div className="space-y-8">
            {activeDoc.sections.map((section) => (
              <section key={section.heading} className="space-y-3">
                <h3 className="text-lg font-bold text-[#171717] m-0">
                  {section.heading}
                </h3>

                {section.paragraphs?.map((para, idx) => (
                  <p
                    key={idx}
                    className="text-sm text-[#4f4d47] leading-relaxed m-0"
                  >
                    {para}
                  </p>
                ))}

                {section.bullets && section.bullets.length > 0 && (
                  <ul className="list-disc pl-5 space-y-2 text-sm text-[#4f4d47] leading-relaxed m-0">
                    {section.bullets.map((bullet, idx) => (
                      <li key={idx}>
                        {bullet.label ? (
                          <>
                            <strong className="text-[#171717]">
                              {bullet.label}:
                            </strong>{' '}
                            {bullet.text}
                          </>
                        ) : (
                          bullet.text
                        )}
                      </li>
                    ))}
                  </ul>
                )}

                {section.callout && (
                  <div
                    className={`mt-4 rounded-xl border-l-4 p-4 text-sm leading-relaxed ${
                      section.callout.variant === 'important'
                        ? 'bg-[#FF5A36]/5 border-[#FF5A36] text-[#3a3833]'
                        : section.callout.variant === 'tip'
                          ? 'bg-[#444DCE]/5 border-[#444DCE] text-[#3a3833]'
                          : 'bg-[#F5F2EB] border-[#171717] text-[#3a3833]'
                    }`}
                  >
                    <div className="font-bold text-[#171717] mb-1">
                      {section.callout.title}
                    </div>
                    <p className="m-0 italic text-[#4f4d47]">
                      {section.callout.body}
                    </p>
                  </div>
                )}
              </section>
            ))}
          </div>

          {/* Card Footer */}
          <div className="mt-10 pt-6 border-t border-[#EAE5DA] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#6E6B65]">
            <span>
              Published by <strong className="text-[#171717]">{brandName}</strong>{' '}
              · Jaipur, Rajasthan, India
            </span>
            <div className="flex items-center gap-4">
              <a
                href={`mailto:${contactEmail}`}
                className="font-semibold text-[#171717] underline underline-offset-4 hover:text-[#FF5A36]"
              >
                {contactEmail}
              </a>
              <a
                href="/contact/"
                className="font-semibold text-[#444DCE] underline underline-offset-4 hover:text-[#FF5A36]"
              >
                Contact Us
              </a>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
