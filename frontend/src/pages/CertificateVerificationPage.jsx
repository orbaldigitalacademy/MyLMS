import { useEffect, useState } from "react";

import {
  BadgeCheck,
  ShieldX,
  Loader2,
  ShieldCheck,
  Search,
  ArrowLeft,
} from "lucide-react";

import api from "../services/api";

import {
  useParams,
  useNavigate,
  Link,
} from "react-router-dom";

export default function CertificateVerificationPage() {

  const { certificateId } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(Boolean(certificateId));
  const [certificate, setCertificate] = useState(null);
  const [error, setError] = useState("");
  const [inputId, setInputId] = useState("");
  const [verifiedId, setVerifiedId] = useState(null);

  // ==========================================
  // MANUAL CERTIFICATE VERIFICATION
  // ==========================================

  const handleVerify = (e) => {
    e.preventDefault();

    const id = inputId.trim().toUpperCase();

    if (!id) return;

    navigate(`/verify/${encodeURIComponent(id)}`);
  };

  // ==========================================
  // AUTOMATIC CERTIFICATE VERIFICATION
  // ==========================================

  useEffect(() => {

    // Do not verify if no certificate ID is provided
    if (!certificateId) {
      setLoading(false);
      setCertificate(null);
      setError("");
      setInputId("");
      setVerifiedId(null);
      return;
    }

    let active = true;

    async function verifyCertificate() {

      setLoading(true);
      setError("");
      setCertificate(null);
      setVerifiedId(null);

      try {

        const response = await api.get(
          `/enrollments/certificates/verify/${encodeURIComponent(
            certificateId
          )}`
        );

        if (!active) return;

        if (response.data.valid) {

          setCertificate(response.data);

        } else {

          setError(
            "This certificate could not be verified."
          );

        }

      } catch (err) {

        if (!active) return;

        setError(
          err.response?.status === 404
            ? "Certificate not found."
            : "Unable to verify certificate at this time. Please try again."
        );

      } finally {

        if (active) {
          setVerifiedId(certificateId);
          setLoading(false);
        }

      }
    }

    verifyCertificate();

    return () => {
      active = false;
    };

  }, [certificateId]);

  // ==========================================
  // PAGE INTERFACE
  // ==========================================

  return (

    <div className="min-h-screen bg-slate-100 px-4 py-12">

      <div className="mx-auto max-w-2xl rounded-2xl bg-white p-6 md:p-8 shadow-lg">

        {/* PAGE HEADER */}

        <h1 className="text-center text-2xl font-bold text-blue-900">

          ORBAL DIGITAL ACADEMY

        </h1>

        <p className="mt-2 text-center text-slate-500">

          Certificate Verification Portal

        </p>

        {/* =====================================
            STATE 1: NO CERTIFICATE ID
        ====================================== */}

        {!certificateId ? (

          <div className="mt-10">

            <div className="flex flex-col items-center">

              <div className="rounded-full bg-blue-50 p-5">

                <ShieldCheck
                  size={55}
                  className="text-blue-900"
                />

              </div>

              <h2 className="mt-5 text-2xl font-bold text-blue-900">

                Verify a Certificate

              </h2>

              <p className="mt-3 max-w-md text-center text-slate-600">

                Enter the unique Certificate ID printed on
                your certificate to confirm its authenticity.

              </p>

            </div>

            {/* VERIFICATION FORM */}

            <form
              onSubmit={handleVerify}
              className="mx-auto mt-8 max-w-md"
            >

              <label
                htmlFor="certificate-input"
                className="mb-2 block font-medium text-slate-700"
              >

                Certificate ID

              </label>

              <input
                id="certificate-input"
                type="text"
                value={inputId}
                onChange={(e) =>
                  setInputId(e.target.value.toUpperCase())
                }
                placeholder="e.g. ODA-XXXXXXXXXXXX"
                required
                autoComplete="off"
                className="w-full rounded-lg border
                           border-slate-300 px-4 py-3
                           text-slate-900 uppercase
                           focus:border-blue-600
                           focus:outline-none
                           focus:ring-2
                           focus:ring-blue-200"
              />

              <button
                type="submit"
                disabled={!inputId.trim()}
                className="mt-4 flex w-full items-center
                           justify-center gap-2 rounded-lg
                           bg-blue-900 px-6 py-3
                           font-semibold text-white
                           transition hover:bg-blue-800
                           disabled:cursor-not-allowed
                           disabled:opacity-50"
              >

                <Search className="h-5 w-5" />

                Verify Certificate

              </button>

            </form>

            <p className="mt-5 text-center text-sm text-slate-500">

              You can find your unique Certificate ID
              on your issued certificate.

            </p>

          </div>

        ) : loading || verifiedId !== certificateId ? (

          /* =====================================
              STATE 2: LOADING
          ====================================== */

          <div className="mt-12 flex flex-col items-center gap-3">

            <Loader2 className="h-10 w-10 animate-spin text-blue-700" />

            <p className="text-slate-600">

              Verifying certificate...

            </p>

          </div>

        ) : certificate ? (

          /* =====================================
              STATE 3: SUCCESSFUL VERIFICATION
          ====================================== */

          <div className="mt-10">

            <div className="flex flex-col items-center text-green-700">

              <BadgeCheck size={55} />

              <h2 className="mt-3 text-xl font-bold">

                Certificate Verified

              </h2>

              <p className="mt-2 text-center text-sm">

                This certificate has been successfully
                authenticated.

              </p>

            </div>

            {/* CERTIFICATE INFORMATION */}

            <div className="mt-8 space-y-4 rounded-xl bg-slate-50 p-6">

              <p>

                <strong>Student:</strong>{" "}

                {certificate.student_name}

              </p>

              <p>

                <strong>Course:</strong>{" "}

                {certificate.course_title}

              </p>

              <p>

                <strong>Certificate ID:</strong>{" "}

                <span className="break-all">

                  {certificate.certificate_id}

                </span>

              </p>

              <p>

                <strong>Date Awarded:</strong>{" "}

                {certificate.issued_at
                  ? new Date(
                      certificate.issued_at
                    ).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })
                  : "Not available"}

              </p>

              <p>

                <strong>Issued By:</strong>{" "}

                Orbal Digital Academy

              </p>

              <div className="border-t border-slate-200 pt-4">

                <p className="flex items-center gap-2 font-semibold text-green-700">

                  <ShieldCheck className="h-5 w-5" />

                  Status: Verified

                </p>

              </div>

            </div>

            {/* VERIFY ANOTHER CERTIFICATE */}

            <div className="mt-8 flex justify-center">

              <Link
                to="/verify"
                className="inline-flex items-center
                           justify-center gap-2 rounded-lg
                           bg-blue-900 px-6 py-3
                           font-medium text-white
                           transition hover:bg-blue-800"
              >

                <Search className="h-4 w-4" />

                Verify Another Certificate

              </Link>

            </div>

          </div>

        ) : (

          /* =====================================
              STATE 4: UNSUCCESSFUL VERIFICATION
          ====================================== */

          <div className="mt-12 flex flex-col items-center text-red-700">

            <ShieldX size={55} />

            <h2 className="mt-3 text-center text-xl font-bold">

              Verification Unsuccessful

            </h2>

            <p className="mt-3 text-center">

              {error}

            </p>

            <div className="mt-5 rounded-lg bg-slate-100 px-5 py-3 text-center">

              <p className="text-sm text-slate-500">

                Certificate ID Entered

              </p>

              <p className="break-all font-semibold text-slate-800">

                {certificateId}

              </p>

            </div>

            <p className="mt-5 max-w-md text-center text-sm text-slate-600">

              Please confirm that you entered the correct
              Certificate ID and try again.

            </p>

            <Link
              to="/verify"
              className="mt-6 inline-flex items-center
                         justify-center gap-2 rounded-lg
                         bg-blue-900 px-6 py-3
                         font-medium text-white
                         transition hover:bg-blue-800"
            >

              <Search className="h-4 w-4" />

              Try Again

            </Link>

          </div>

        )}

        {/* BACK TO HOMEPAGE */}

        <div className="mt-8 flex justify-center">

          <Link
            to="/"
            className="inline-flex items-center gap-2
                       text-sm font-medium text-blue-900
                       hover:underline"
          >

            <ArrowLeft className="h-4 w-4" />

            Back to Homepage

          </Link>

        </div>

        {/* PAGE FOOTER */}

        <p className="mt-10 text-center text-xs text-slate-400">

          © Orbal Digital Academy — Certificate Authentication

        </p>

      </div>

    </div>

  );
}
