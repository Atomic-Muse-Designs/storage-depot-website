import { useEffect, type ReactNode } from "react";
import { Layout } from "../components/layout";
import { usePageMeta } from "../hooks/use-page-meta";
import { CITY, PHONE, PHONE_HREF, STREET } from "../lib/site";

const SITE_URL = "https://storagedepot3h.com";
const TITLE = "Privacy Policy | Storage Depot Alexander City, AL";
const DESCRIPTION =
  "Learn how Storage Depot collects, uses and protects your personal information when you visit our website, inquire about storage or interact with our advertisements.";

function PolicySection({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <section className="space-y-4 border-t border-border pt-7">
      <h2 className="text-2xl leading-tight sm:text-3xl">{heading}</h2>
      {children}
    </section>
  );
}

function PolicyList({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-1.5 pl-6 marker:text-primary">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

function PolicyLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      className="font-medium underline decoration-primary decoration-2 underline-offset-4 hover:decoration-current"
    >
      {children}
    </a>
  );
}

export default function PrivacyPolicy() {
  usePageMeta(TITLE, DESCRIPTION);
  useEffect(() => {
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) return;
    const previous = canonical.href;
    canonical.href = `${SITE_URL}/privacy-policy`;
    return () => {
      canonical.href = previous;
    };
  }, []);

  return (
    <Layout>
      <div className="border-b-4 border-primary bg-steel text-white">
        <div className="mx-auto w-full max-w-[60rem] px-5 py-11 sm:px-8 sm:py-14">
          <h1 className="display-lg">Privacy Policy</h1>
        </div>
      </div>
      <article className="mx-auto w-full max-w-[60rem] space-y-8 px-5 py-9 leading-relaxed sm:px-8 sm:py-14">
        <div className="space-y-4">
          <p>
            <strong>
              Effective Date: <time dateTime="2026-12-07">December 7, 2026</time>
            </strong>
          </p>
          <p>
            Storage Depot respects your privacy and is committed to protecting your personal
            information. This Privacy Policy explains how we collect, use and protect information
            when you visit our website, respond to our advertisements or inquire about our storage
            services.
          </p>
        </div>

        <PolicySection heading="Information We Collect">
          <p>We may collect the following information:</p>
          <PolicyList
            items={[
              "Name",
              "Email address",
              "Phone number",
              "Storage rental inquiries and preferences",
              "Information voluntarily submitted through contact forms or advertising lead forms",
              "Website usage information",
              "Browser and device information",
              "Approximate geographic location",
              "Interactions with our website and advertisements",
            ]}
          />
        </PolicySection>

        <PolicySection heading="How We Use Your Information">
          <p>We may use your information to:</p>
          <PolicyList
            items={[
              "Respond to inquiries and requests.",
              "Provide information about storage unit availability, pricing and promotions.",
              "Assist with reservations and rental services.",
              "Communicate regarding your inquiry or rental.",
              "Improve our website, services and customer experience.",
              "Measure and evaluate advertising and marketing performance.",
              "Comply with applicable legal obligations.",
            ]}
          />
        </PolicySection>

        <PolicySection heading="Google Analytics and Advertising">
          <p>
            Our website uses Google Analytics and Google Ads to understand website traffic, measure
            advertising effectiveness and improve our marketing efforts.
          </p>
          <p>
            These services may use cookies, device identifiers and similar technologies to collect
            information about website visits and interactions with our advertisements.
          </p>
          <p>
            To learn more about how Google processes information, visit{" "}
            <PolicyLink href="https://policies.google.com/technologies/partner-sites">
              Google’s partner sites privacy page
            </PolicyLink>
            .
          </p>
          <p>
            You can manage your Google advertising preferences at{" "}
            <PolicyLink href="https://myadcenter.google.com/">My Ad Center</PolicyLink>.
          </p>
          <p>
            You may also opt out of Google Analytics using the{" "}
            <PolicyLink href="https://tools.google.com/dlpage/gaoptout">
              Google Analytics opt-out browser add-on
            </PolicyLink>
            .
          </p>
        </PolicySection>

        <PolicySection heading="Advertising Lead Forms">
          <p>
            Storage Depot may collect contact information through Google Ads and other advertising
            platforms.
          </p>
          <p>
            Information submitted through these forms may be used by Storage Depot and its
            authorized management and marketing representatives to respond to storage inquiries,
            provide pricing and availability information and assist with reservations.
          </p>
          <p>Submitting an inquiry does not obligate you to rent a storage unit.</p>
        </PolicySection>

        <PolicySection heading="Cookies and Tracking Technologies">
          <p>
            Our website may use cookies and similar technologies to support website functionality,
            analyze visitor activity and measure advertising performance.
          </p>
          <p>
            You may manage or disable cookies through your browser settings. Disabling certain
            cookies may affect website functionality.
          </p>
        </PolicySection>

        <PolicySection heading="Third-Party Services">
          <p>
            We may use third-party service providers for website hosting, analytics, advertising,
            communications and reservation services.
          </p>
          <p>
            Our website may direct visitors to U-Haul or other third-party reservation platforms.
            Information submitted directly to those platforms is subject to their respective privacy
            policies and terms of service.
          </p>
        </PolicySection>

        <PolicySection heading="Information Sharing">
          <p>
            We may share information with authorized service providers, management representatives
            and marketing partners as necessary to respond to inquiries, provide services and
            measure marketing performance.
          </p>
          <p>
            We may also disclose information when required by law or necessary to protect our
            legitimate rights and interests.
          </p>
        </PolicySection>

        <PolicySection heading="Data Security and Retention">
          <p>
            We take reasonable measures to protect personal information against unauthorized access,
            disclosure or misuse.
          </p>
          <p>
            Information is retained as reasonably necessary to fulfill the purposes described in
            this policy and comply with applicable legal obligations.
          </p>
        </PolicySection>

        <PolicySection heading="Your Privacy Choices">
          <p>
            You may contact us to request access to, correction of or deletion of your personal
            information, subject to applicable legal requirements.
          </p>
          <p>You may also request that we discontinue promotional communications.</p>
        </PolicySection>

        <PolicySection heading="Changes to This Privacy Policy">
          <p>
            We may update this Privacy Policy periodically. Updates will be published on this page
            with a revised effective date.
          </p>
        </PolicySection>

        <PolicySection heading="Contact Us">
          <p>
            For questions about this Privacy Policy or the handling of your personal information,
            please contact:
          </p>
          <address className="space-y-3 not-italic">
            <p>
              <strong>Storage Depot</strong>
            </p>
            <p>
              {STREET}
              <br />
              {CITY}
            </p>
            <p>
              Phone: <PolicyLink href={PHONE_HREF}>{PHONE}</PolicyLink>
            </p>
            <p>
              Website: <PolicyLink href={SITE_URL}>{SITE_URL}</PolicyLink>
            </p>
          </address>
        </PolicySection>
      </article>
    </Layout>
  );
}
