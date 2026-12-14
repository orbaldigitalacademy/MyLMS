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
      <PolicySection title="5. Cancellations and Refunds">
        <p>Orbal Digital Academy understands that circumstances may arise that prevent a student from continuing with a training programme. However, refunds are governed by the following conditions.</p>

        <h3 className="pt-3 font-semibold text-lg text-[#304500]">5.1. General Refund Conditions</h3>
        <ul className="list-disc space-y-2 pl-6">
          <li>Students who request a refund before the commencement of training may be eligible for a refund, subject to administrative deductions where applicable.</li>
          <li>Refund requests submitted after training has commenced will be assessed based on the circumstances of the request, the extent of course access already provided, and services already delivered.</li>
          <li>Course fees paid for completed training sessions, accessed learning materials, assessments, or other services already provided may not be refundable.</li>
          <li>Students who voluntarily withdraw from a programme after accessing substantial portions of the training may not qualify for a refund.</li>
        </ul>

        <h3 className="pt-3 font-semibold text-lg text-[#304500]">5.2. Non-Refundable Circumstances</h3>
        <p>Refunds will generally not be granted in the following circumstances:</p>
        <ul className="list-disc space-y-2 pl-6">
          <li>A student changes their mind after the programme has commenced.</li>
          <li>A student fails to attend classes without formally notifying the Academy.</li>
          <li>A student fails to complete assignments or assessments.</li>
          <li>A student is unable to continue due to personal scheduling conflicts.</li>
          <li>A student violates Academy policies and is suspended or expelled.</li>
          <li>A student fails to utilise the learning resources made available to them.</li>
        </ul>

        <h3 className="pt-3 font-semibold text-lg text-[#304500]">5.3. Academy-Initiated Cancellation</h3>
        <p>Where the Academy cancels a programme without providing a reasonable alternative, affected students will be eligible for an appropriate refund of fees paid for the undelivered training.</p>

        <h3 className="pt-3 font-semibold text-lg text-[#304500]">5.4. Refund Requests</h3>
        <p>All refund requests must be submitted formally through the Academy's official email address: <a className="underline" href={`mailto:${POLICY_EMAIL}`}>{POLICY_EMAIL}</a>.</p>
        <p>The request must include:</p>
        <ul className="list-disc space-y-2 pl-6">
          <li>Student's full name.</li>
          <li>Registered email address.</li>
          <li>Course enrolled in.</li>
          <li>Payment details or evidence of payment.</li>
          <li>Reason for the refund request.</li>
        </ul>

        <h3 className="pt-3 font-semibold text-lg text-[#304500]">5.5. Refund Processing</h3>
        <p>Approved refunds will be processed within 7–14 business days after approval, subject to banking and payment processing timelines.</p>

        <p><strong>5.6.</strong> The Academy reserves the right to review refund requests on a case-by-case basis, provided such decisions are consistent with applicable consumer protection laws.</p>
        <p>Nothing in these terms removes any refund or consumer rights that apply under law.</p>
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
