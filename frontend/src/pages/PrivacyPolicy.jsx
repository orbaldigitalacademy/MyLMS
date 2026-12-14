import React from 'react';
import { Link } from 'react-router-dom';
import PolicyLayout, { PolicySection, POLICY_EMAIL } from '../components/PolicyLayout';

export default function PrivacyPolicy() {
  return (
    <PolicyLayout title="Privacy Policy" intro="How we collect, use and protect personal information in our academy and admissions systems." path="/privacy-policy">
      <PolicySection title="1. Who we are">
        <p>Orbal Digital Academy (ODA) operates the learning platform at www.orbalacademy.com and the ODA LeadFlow admissions system at enroll.orbalacademy.com. This notice covers prospective students, learners, alumni and visitors using these services.</p>
        <p>For questions about personal information, contact our privacy contact at <a className="underline" href={`mailto:${POLICY_EMAIL}`}>{POLICY_EMAIL}</a>.</p>
      </PolicySection>
      <PolicySection title="2. Information we collect">
        <p>Applications may include your name, email address, phone number, country or city, course interest, experience level, laptop availability, weekly commitment, message and communication preferences. Student accounts may include login details, profile information, course enrollment, learning progress, assessment results, certificates and alumni information you choose to provide.</p>
        <p>Payment records may include the amount, currency, reference, payment status and bank transfer evidence you submit. Paystack handles card checkout; please do not send full card numbers, PINs or passwords to our admissions team.</p>
        <p>Our services may record technical information such as IP addresses, browser details, session information, timestamps and operational logs.</p>
      </PolicySection>
      <PolicySection title="3. Facebook and Instagram lead information">
        <p>When you submit a Meta Instant Form for our courses, Meta may provide your submitted contact details and form answers. Our LeadFlow integration may also receive lead, Page, form, advertisement, campaign and platform identifiers and submission times. We use this information to respond to your application, match your course interest, manage admissions, measure campaign outcomes and send permitted communications.</p>
        <p>We do not use the integration to obtain your Facebook or Instagram password. Submitting an Instant Form does not create a paid enrollment or authorize unrelated marketing. We use Meta-provided data only for the disclosed admissions purposes and in accordance with applicable Meta terms.</p>
      </PolicySection>
      <PolicySection title="4. Purposes and lawful grounds">
        <p>We use information to respond to inquiries and take steps requested before enrollment; administer courses, accounts, payments and certificates; provide support and service notices; secure our services and prevent misuse; comply with legal obligations; and evaluate admissions and training performance.</p>
        <p>Depending on the purpose, processing relies on your consent, steps before or performance of a contract, compliance with law, or legitimate interests such as service security and administration, where those interests do not override your rights. Promotional email, SMS or WhatsApp communications are subject to applicable consent and channel requirements. You can withdraw consent or object to direct marketing at any time.</p>
      </PolicySection>
      <PolicySection title="5. Sharing and service providers">
        <p>Authorized academy personnel and service providers may process information as necessary for admissions, training, support and infrastructure. Our service stack includes MongoDB Atlas for storage, Render and Vercel for hosting, Resend for email, Paystack for payments, and Meta for lead retrieval. Where enabled, communication providers such as Twilio and AI-assisted lead scoring services may process limited information necessary for their functions.</p>
        <p>We do not sell personal information. We may disclose information where lawfully required, to protect rights or security, or to provide a service you request. Public alumni profiles and certificate verification may disclose limited information in accordance with their purpose and applicable visibility settings.</p>
      </PolicySection>
      <PolicySection title="6. International processing and security">
        <p>Some providers may process data outside Nigeria. Where international transfers occur, we must establish a lawful transfer basis and appropriate safeguards under applicable data protection law. Access restrictions, authentication and secure transport are among the measures used to protect information. No online service can guarantee absolute security.</p>
      </PolicySection>
      <PolicySection title="7. Retention">
        <p>We retain data for the period necessary for the purpose for which it was collected, considering the status of an application, duration of enrollment, applicable accounting and legal obligations, disputes, certificate verification needs and security. When data is no longer required, it should be securely deleted or anonymized. Limited suppression records may be retained to respect your decision not to receive marketing. Backup copies may remain until their normal expiry, subject to restricted access.</p>
      </PolicySection>
      <PolicySection title="8. Your rights and choices">
        <p>Subject to applicable law, you may request access, correction, erasure, restriction, portability, or object to processing; withdraw consent; and seek review of relevant automated decisions. Lead scores help prioritize admissions follow-up and should not replace appropriate human review. Contact us to exercise your rights or visit our <Link className="underline" to="/data-deletion">Data Deletion page</Link>.</p>
        <p>You may also lodge a complaint with the Nigeria Data Protection Commission (NDPC) at <a className="underline" href="https://ndpc.gov.ng/">ndpc.gov.ng</a>.</p>
      </PolicySection>
      <PolicySection title="9. Browser storage and children">
        <p>The LMS uses browser storage to maintain authentication and application functionality. If optional analytics or tracking technologies are introduced, their use must be disclosed and appropriate choices provided. If you are below the applicable age of consent, involve a parent or guardian before submitting personal information or enrolling.</p>
      </PolicySection>
      <PolicySection title="10. Changes and contact">
        <p>We may update this notice to reflect changes in our services or legal requirements. Material changes will be communicated where required. Contact <a className="underline" href={`mailto:${POLICY_EMAIL}`}>{POLICY_EMAIL}</a> for privacy inquiries.</p>
      </PolicySection>
    </PolicyLayout>
  );
}
