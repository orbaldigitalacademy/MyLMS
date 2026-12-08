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

    <div className="min-h-screen bg-[#F5F3F0] px-4 py-12">

      <div className="mx-auto max-w-2xl overflow-hidden
                      rounded-2xl bg-white shadow-xl
                      border border-[#E5DFD0]">

        {/* GOLD TOP BORDER */}

        <div className="h-2 bg-gradient-to-r
                        from-[#304500]
                        via-[#D4AF37]
                        to-[#304500]"
        />

        <div className="p-6 md:p-10">

          {/* PAGE HEADER */}

          <h1 className="text-center text-2xl md:text-3xl
                         font-bold text-[#304500]">

            ORBAL DIGITAL ACADEMY

          </h1>

          <p className="mt-2 text-center text-[#756B60]">

            Certificate Verification Portal

          </p>

          <div className="mx-auto mt-5 h-1 w-24
                          rounded-full bg-[#D4AF37]"
          />

          {/* =====================================
              STATE 1: NO CERTIFICATE ID
          ====================================== */}

          {!certificateId ? (

            <div className="mt-10">

              <div className="flex flex-col items-center">

                <div className="rounded-full
                                bg-[#F8F1D8] p-5">

                  <ShieldCheck
                    size={55}
                    className="text-[#304500]"
                  />

                </div>

                <h2 className="mt-5 text-2xl md:text-3xl
                               font-bold text-[#304500]">

                  Verify a Certificate

                </h2>

                <p className="mt-3 max-w-md text-center
                              text-[#756B60]">

                  Enter the unique Certificate ID printed
                  on your certificate to confirm its
                  authenticity.

                </p>

              </div>

              {/* VERIFICATION FORM */}

              <form
                onSubmit={handleVerify}
                className="mx-auto mt-8 max-w-md"
              >

                <label
                  htmlFor="certificate-input"
                  className="mb-2 block font-medium
                             text-[#304500]"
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
                             border-[#D8CDAF]
                             bg-[#FDFCF9]
                             px-4 py-3
                             text-[#304500]
                             uppercase
                             placeholder:text-[#9A9286]
                             focus:border-[#D4AF37]
                             focus:outline-none
                             focus:ring-2
                             focus:ring-[#D4AF37]/30"
                />

                <button
                  type="submit"
                  disabled={!inputId.trim()}
                  className="mt-4 flex w-full items-center
                             justify-center gap-2
                             rounded-lg
                             bg-[#D4AF37]
                             px-6 py-3
                             font-semibold
                             text-[#243300]
                             shadow-sm
                             transition
                             hover:bg-[#C5A028]
                             disabled:cursor-not-allowed
                             disabled:opacity-50"
                >

                  <Search className="h-5 w-5" />

                  Verify Certificate

                </button>

              </form>

              <p className="mt-5 text-center text-sm
                            text-[#756B60]">

                You can find your unique Certificate ID
                on your issued certificate.

              </p>

              <div className="mt-6 flex items-center
                              justify-center gap-2
                              text-sm text-[#304500]">

                <ShieldCheck className="h-4 w-4" />

                Secure Certificate Authentication

              </div>

            </div>

          ) : loading || verifiedId !== certificateId ? (

            /* =====================================
                STATE 2: LOADING
            ====================================== */

            <div className="mt-12 flex flex-col
                            items-center gap-3">

              <Loader2 className="h-10 w-10
                                  animate-spin
                                  text-[#D4AF37]"
              />

              <p className="text-[#756B60]">

                Verifying certificate...

              </p>

            </div>

          ) : certificate ? (

            /* =====================================
                STATE 3: SUCCESSFUL VERIFICATION
            ====================================== */

            <div className="mt-10">

              <div className="flex flex-col items-center">

                <div className="rounded-full
                                bg-[#F0F5E6] p-5">

                  <BadgeCheck
                    size={60}
                    className="text-[#304500]"
                  />

                </div>

                <h2 className="mt-4 text-2xl font-bold
                               text-[#304500]">

                  Certificate Verified

                </h2>

                <p className="mt-2 text-center
                              text-sm text-[#756B60]">

                  This certificate has been successfully
                  authenticated.

                </p>

              </div>

              {/* CERTIFICATE INFORMATION */}

              <div className="mt-8 space-y-4
                              rounded-xl
                              border border-[#E5DFD0]
                              bg-[#FAF8F1] p-6
                              text-[#4B453C]">

                <p>

                  <strong className="text-[#304500]">
                    Student:
                  </strong>{" "}

                  {certificate.student_name}

                </p>

                <p>

                  <strong className="text-[#304500]">
                    Course:
                  </strong>{" "}

                  {certificate.course_title}

                </p>

                <p>

                  <strong className="text-[#304500]">
                    Certificate ID:
                  </strong>{" "}

                  <span className="break-all">
                    {certificate.certificate_id}
                  </span>

                </p>

                <p>

                  <strong className="text-[#304500]">
                    Date Awarded:
                  </strong>{" "}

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

                  <strong className="text-[#304500]">
                    Issued By:
                  </strong>{" "}

                  Orbal Digital Academy

                </p>

                {/* VERIFICATION STATUS */}

                <div className="border-t
                                border-[#D8CDAF] pt-4">

                  <div className="inline-flex items-center
                                  gap-2 rounded-full
                                  bg-[#E7EED9]
                                  px-4 py-2
                                  font-semibold
                                  text-[#304500]">

                    <ShieldCheck className="h-5 w-5" />

                    Status: Verified

                  </div>

                </div>

              </div>

              {/* VERIFY ANOTHER CERTIFICATE */}

              <div className="mt-8 flex justify-center">

                <Link
                  to="/verify"
                  className="inline-flex items-center
                             justify-center gap-2
                             rounded-lg
                             bg-[#D4AF37]
                             px-6 py-3
                             font-semibold
                             text-[#243300]
                             transition
                             hover:bg-[#C5A028]"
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

            <div className="mt-12 flex flex-col
                            items-center">

              <div className="rounded-full bg-red-50 p-5">

                <ShieldX
                  size={55}
                  className="text-red-700"
                />

              </div>

              <h2 className="mt-4 text-center
                             text-xl font-bold
                             text-red-700">

                Verification Unsuccessful

              </h2>

              <p className="mt-3 text-center text-red-700">

                {error}

              </p>

              <div className="mt-5 rounded-lg
                              border border-[#E5DFD0]
                              bg-[#FAF8F1]
                              px-5 py-3 text-center">

                <p className="text-sm text-[#756B60]">

                  Certificate ID Entered

                </p>

                <p className="break-all font-semibold
                              text-[#304500]">

                  {certificateId}

                </p>

              </div>

              <p className="mt-5 max-w-md text-center
                            text-sm text-[#756B60]">

                Please confirm that you entered the
                correct Certificate ID and try again.

              </p>

              <Link
                to="/verify"
                className="mt-6 inline-flex items-center
                           justify-center gap-2
                           rounded-lg bg-[#D4AF37]
                           px-6 py-3
                           font-semibold
                           text-[#243300]
                           transition
                           hover:bg-[#C5A028]"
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
                         text-sm font-medium
                         text-[#304500]
                         hover:text-[#8A6D13]
                         hover:underline"
            >

              <ArrowLeft className="h-4 w-4" />

              Back to Homepage

            </Link>

          </div>

          {/* PAGE FOOTER */}

          <div className="mt-8 border-t
                          border-[#E5DFD0] pt-6">

            <p className="text-center text-xs
                          text-[#756B60]">

              © {new Date().getFullYear()}
              {" "}Orbal Digital Academy

            </p>

            <p className="mt-1 text-center text-xs
                          text-[#756B60]">

              Certificate Authentication Portal

            </p>

          </div>

        </div>

      </div>

    </div>

  );
}
