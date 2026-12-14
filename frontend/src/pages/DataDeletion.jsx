import React from 'react';
import { Link } from 'react-router-dom';
import PolicyLayout, { PolicySection, POLICY_EMAIL } from '../components/PolicyLayout';

export default function DataDeletion() {
  return (
    <PolicyLayout title="Data Deletion Instructions" intro="Request removal of personal information held by ODA LeadFlow or the learning platform." path="/data-deletion">
      <PolicySection title="1. Who may make a request">
        <p>Anyone whose personal information is held by Orbal Digital Academy may request deletion, including people who submitted Facebook or Instagram Instant Forms, website applicants, registered students and alumni. You do not need a student account to make a request.</p>
      </PolicySection>
      <PolicySection title="2. How to submit your request">
        <p>Send an email to <a className="underline font-semibold" href={`mailto:${POLICY_EMAIL}?subject=Personal%20Data%20Deletion%20Request`}>{POLICY_EMAIL}</a> with the subject “Personal Data Deletion Request”. Include your name, the email address or phone number associated with your application or account, and whether you want deletion of Meta lead data, LeadFlow records, LMS account data or all applicable records. Do not send passwords, card details or unnecessary identity documents.</p>
        <p>If you only wish to stop promotional messages, you can request withdrawal of marketing consent without deleting your learning account.</p>
      </PolicySection>
      <PolicySection title="3. Verification and handling">
        <p>We will verify your identity proportionately before acting on a deletion request and may ask for further information if necessary. We will review the relevant LeadFlow, LMS and service-provider records and communicate the outcome within the applicable legal timeframe. We will not require you to create an account merely to request deletion.</p>
      </PolicySection>
      <PolicySection title="4. What can be deleted">
        <p>Depending on the request and applicable law, deletion may cover Meta lead form answers, applicant contact details, campaign associations, communication history, scheduled messages, enrollment offers, and account or profile information. We will take appropriate steps to address relevant records held by processors acting on our behalf.</p>
      </PolicySection>
      <PolicySection title="5. Information that may need to be retained">
        <p>Some information may need to be retained for lawful accounting, fraud prevention, legal claims, regulatory obligations or certificate verification where a valid basis exists. We will explain applicable exceptions. Restricted backup copies may remain until normal expiry. Minimal suppression information may be retained to honor marketing opt-outs.</p>
      </PolicySection>
      <PolicySection title="6. Meta account information">
        <p>You may separately manage your Facebook or Instagram information through Meta’s account settings. Removing an app or changing Meta settings does not necessarily erase data previously supplied to ODA. Use the instructions above to request deletion of ODA-held data.</p>
      </PolicySection>
      <PolicySection title="7. Further assistance">
        <p>If you have questions or disagree with the outcome, contact <a className="underline" href={`mailto:${POLICY_EMAIL}`}>{POLICY_EMAIL}</a>. See our <Link className="underline" to="/privacy-policy">Privacy Policy</Link> for other rights and the Nigeria Data Protection Commission complaint option.</p>
      </PolicySection>
      <a className="inline-block rounded-lg bg-[#D4AF37] px-5 py-3 font-bold text-[#243300]" href={`mailto:${POLICY_EMAIL}?subject=Personal%20Data%20Deletion%20Request`}>Email a deletion request</a>
    </PolicyLayout>
  );
}
