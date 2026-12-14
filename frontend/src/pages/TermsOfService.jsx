import React from 'react';
import { Link } from 'react-router-dom';
import PolicyLayout, { PolicySection, POLICY_EMAIL } from '../components/PolicyLayout';

export default function TermsOfService() {
  return (
    <PolicyLayout title="Terms of Service" intro="Conditions governing applications, course enrollment and use of our learning platform." path="/terms-of-service">
      <PolicySection title="1. Scope and eligibility">
        <p>These terms apply to Orbal Digital Academy’s learning platform and ODA LeadFlow admissions services. By using the services, you agree to the applicable terms. If you cannot legally enter a contract, obtain the necessary parent or guardian authorization.</p>
      </PolicySection>
      <PolicySection title="2. Accounts and applications">
        <p>Provide accurate information and keep account credentials confidential. Notify us if you suspect unauthorized access. A lead form or course inquiry is not confirmation of admission, payment or course access.</p>
      </PolicySection>
      <PolicySection title="3. Courses and enrollment">
        <p>Course descriptions, schedules, delivery methods and requirements are shown in the relevant course information or enrollment offer. Access depends on the applicable enrollment conditions. We may adjust schedules or content for operational reasons and will communicate material changes as appropriate.</p>
      </PolicySection>
      <PolicySection title="4. Fees, discounts and payments">
        <p>The applicable fee is the fee displayed in the authorized checkout or valid personalized offer. Discounts are individual, subject to stated terms and expiry, and are not transferable. Payments must be made using authorized payment methods; course access is granted only after payment verification or authorized complimentary enrollment. Do not pay twice when a transaction is pending; contact admissions for assistance.</p>
      </PolicySection>
      <PolicySection title="5. Cancellations and refunds">
        <p>Any applicable cancellation, rescheduling and refund conditions must be disclosed before payment. Contact us with your payment reference and course details to request assistance. Nothing in these terms removes any refund or consumer rights that apply under law.</p>
      </PolicySection>
      <PolicySection title="6. Learning materials and acceptable use">
        <p>Course materials are provided for your personal learning unless another license is expressly granted. Do not share account access, redistribute protected materials without authorization, interfere with the platform, impersonate others, harass users or compromise assessment integrity.</p>
      </PolicySection>
      <PolicySection title="7. Assessments and certificates">
        <p>Certificates are issued only when the applicable course completion and assessment requirements are satisfied. Enrollment alone does not guarantee certification, employment, income or professional licensing. Certificate verification and alumni features are subject to their applicable rules.</p>
      </PolicySection>
      <PolicySection title="8. Communications and privacy">
        <p>Service messages may be sent in connection with your application, payment or enrollment. Promotional communications are subject to applicable consent requirements. See our <Link className="underline" to="/privacy-policy">Privacy Policy</Link> for information about personal data and your choices.</p>
      </PolicySection>
      <PolicySection title="9. Service availability and disputes">
        <p>We aim to provide reliable services but interruptions may occur. Any restriction or suspension of access should be proportionate to the circumstances and consistent with applicable law. These terms are governed by applicable Nigerian law, without limiting mandatory consumer protections or rights available to you. Contact us to seek resolution of any dispute.</p>
      </PolicySection>
      <PolicySection title="10. Contact and updates">
        <p>For admissions, payments or account support, contact <a className="underline" href={`mailto:${POLICY_EMAIL}`}>{POLICY_EMAIL}</a> or visit our <Link className="underline" to="/contact">Contact page</Link>. Changes to these terms do not retrospectively remove rights under an existing agreement.</p>
      </PolicySection>
    </PolicyLayout>
  );
}
