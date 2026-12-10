import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';

import StudentSidebar from '../../components/StudentSidebar';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle
} from '../../components/ui/card';

import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';

import { paymentsAPI } from '../../services/api';

import {
  CreditCard,
  ExternalLink,
  Clock,
  Menu,
  X,
  Landmark,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Copy
} from 'lucide-react';

import { toast } from 'sonner';


// ======================================================
// STUDENT PAYMENTS COMPONENT
// ======================================================

const StudentPayments = () => {

  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [error, setError] = useState(null);


  // ====================================================
  // FETCH STUDENT PAYMENTS
  // ====================================================

  const fetchPayments = useCallback(async (refresh = false) => {

    if (refresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError(null);

    try {

      const response = await paymentsAPI.getMy();

      const records = Array.isArray(response.data)
        ? response.data
        : [];

      const normalizedPayments = records.map(payment => ({
        ...payment,

        course_price:
          payment.amount ?? payment.course_price,

        created_at:
          payment.submitted_at ?? payment.created_at,

        proof_url:
          payment.payment_proof_url ?? payment.proof_url,

        admin_note:
          payment.remarks ?? payment.admin_note,
      }));

      setPayments(normalizedPayments);

    } catch (error) {

      console.error(
        'Failed to fetch payments:',
        error
      );

      setError(
        'Unable to load your payment history. Please try again.'
      );

    } finally {

      setLoading(false);
      setRefreshing(false);

    }

  }, []);


  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);


  // ====================================================
  // FORMAT PAYMENT AMOUNT
  // ====================================================

  const formatPrice = (price, currency = 'NGN') => {

    if (
      price === null ||
      price === undefined ||
      price === '' ||
      !Number.isFinite(Number(price))
    ) {
      return '—';
    }

    try {

      return new Intl.NumberFormat('en-NG', {
        style: 'currency',
        currency: currency || 'NGN',
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
      }).format(Number(price));

    } catch {

      return new Intl.NumberFormat('en-NG', {
        style: 'currency',
        currency: 'NGN',
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
      }).format(Number(price));

    }

  };


  // ====================================================
  // FORMAT PAYMENT DATE
  // ====================================================

  const formatDate = (dateString) => {

    if (!dateString) {
      return '—';
    }

    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) {
      return '—';
    }

    return date.toLocaleString('en-NG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });

  };


  // ====================================================
  // PAYMENT STATUS BADGES
  // ====================================================

  const getStatusBadge = (status) => {

    const styles = {

      pending:
        'bg-yellow-100 text-yellow-800 hover:bg-yellow-100',

      approved:
        'bg-green-100 text-green-800 hover:bg-green-100',

      success:
        'bg-green-100 text-green-800 hover:bg-green-100',

      rejected:
        'bg-red-100 text-red-800 hover:bg-red-100',

      failed:
        'bg-red-100 text-red-800 hover:bg-red-100',

      abandoned:
        'bg-gray-100 text-gray-600 hover:bg-gray-100',

    };

    const labels = {
      pending: 'Pending',
      approved: 'Approved',
      success: 'Successful',
      rejected: 'Rejected',
      failed: 'Failed',
      abandoned: 'Abandoned',
    };

    return (
      <Badge
        className={
          styles[status] ||
          'bg-gray-100 text-gray-700'
        }
      >
        {labels[status] || status || 'Unknown'}
      </Badge>
    );

  };


  // ====================================================
  // PAYMENT METHOD BADGE
  // ====================================================

  const getPaymentMethodBadge = (method) => {

    if (method === 'paystack') {

      return (
        <Badge
          variant="outline"
          className="gap-1.5 border-sky-200
                     bg-sky-50 text-sky-700"
        >
          <CreditCard className="w-3.5 h-3.5" />
          Online Payment — Paystack
        </Badge>
      );

    }

    if (method === 'bank_transfer') {

      return (
        <Badge
          variant="outline"
          className="gap-1.5 border-emerald-200
                     bg-emerald-50 text-emerald-700"
        >
          <Landmark className="w-3.5 h-3.5" />
          Manual Bank Transfer
        </Badge>
      );

    }

    return (
      <Badge variant="outline">
        Unknown Payment Method
      </Badge>
    );

  };


  // ====================================================
  // PAYMENT STATUS DESCRIPTION
  // ====================================================

  const getStatusMessage = (payment) => {

    switch (payment.status) {

      case 'pending':

        return payment.payment_method === 'paystack'
          ? 'Awaiting payment confirmation'
          : 'Under admin review';

      case 'success':
      case 'approved':

        return 'Payment confirmed';

      case 'failed':

        return 'Payment unsuccessful';

      case 'rejected':

        return 'Payment rejected';

      case 'abandoned':

        return 'Payment was not completed';

      default:

        return '';

    }

  };


  // ====================================================
  // PAYMENT CHANNEL
  // ====================================================

  const formatPaymentChannel = (channel) => {

    const channels = {

      card: 'Debit/Credit Card',

      bank: 'Bank Account',

      bank_transfer: 'Bank Transfer',

      ussd: 'USSD',

      mobile_money: 'Mobile Money',

      qr: 'QR Code',

      eft: 'Electronic Funds Transfer',

      apple_pay: 'Apple Pay',

    };

    return channels[channel] ||
      String(channel || '').replace(/_/g, ' ');

  };


  // ====================================================
  // COPY PAYMENT REFERENCE
  // ====================================================

  const copyReference = async (reference) => {

    try {

      await navigator.clipboard.writeText(reference);

      toast.success('Payment reference copied');

    } catch {

      toast.error(
        'Unable to copy reference. Please copy it manually.'
      );

    }

  };


  // ====================================================
  // PAYMENT SUMMARY
  // ====================================================

  const successfulPayments = payments.filter(payment =>
    payment.status === 'success' ||
    payment.status === 'approved'
  );

  const pendingPayments = payments.filter(payment =>
    payment.status === 'pending'
  );

  const unsuccessfulPayments = payments.filter(payment =>
    ['failed', 'rejected', 'abandoned'].includes(
      payment.status
    )
  );

  const confirmedPaymentsNGN = successfulPayments.filter(
    payment => (payment.currency || 'NGN') === 'NGN'
  );

  const totalPaid = confirmedPaymentsNGN.reduce(
    (total, payment) => {

      const amount = Number(payment.course_price);

      return total + (
        Number.isFinite(amount) ? amount : 0
      );

    },
    0
  );


  // ====================================================
  // PAGE UI
  // ====================================================

  return (

    <div className="min-h-screen bg-background">

      {/* ============================================
          MOBILE TOP BAR
      ============================================ */}

      <div className="lg:hidden sticky top-0 z-40
                      flex items-center justify-between
                      px-4 py-3 bg-background border-b">

        <button
          onClick={() => setSidebarOpen(true)}
          aria-label="Open menu"
          data-testid="mobile-menu-open-btn"
          className="p-2 rounded-md hover:bg-muted"
        >
          <Menu className="w-6 h-6" />
        </button>

        <span className="font-serif font-bold
                         text-lg text-secondary">
          Payments
        </span>

        <div className="w-10" />

      </div>


      {/* ============================================
          MOBILE SIDEBAR
      ============================================ */}

      <div
        className={`fixed inset-0 z-50 lg:hidden
          transition-opacity ${
            sidebarOpen
              ? 'opacity-100 pointer-events-auto'
              : 'opacity-0 pointer-events-none'
          }`}
      >

        <div
          className="absolute inset-0 bg-black/50"
          onClick={() => setSidebarOpen(false)}
          data-testid="mobile-sidebar-backdrop"
        />

        <div className="absolute left-0 top-0
                        h-full w-64 bg-background shadow-xl">

          <button
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
            data-testid="mobile-menu-close-btn"
            className="absolute top-3 right-3 p-2
                       rounded-md hover:bg-white/10
                       text-white z-10"
          >
            <X className="w-5 h-5" />
          </button>

          <StudentSidebar
            onNavigate={() => setSidebarOpen(false)}
          />

        </div>

      </div>


      {/* ============================================
          DESKTOP SIDEBAR
      ============================================ */}

      <div className="hidden lg:block">
        <StudentSidebar />
      </div>


      {/* ============================================
          MAIN CONTENT
      ============================================ */}

      <main
        className="lg:ml-64 p-4 sm:p-6 lg:p-8"
        data-testid="student-payments"
      >

        {/* PAGE HEADER */}

        <div className="flex flex-col sm:flex-row
                        sm:items-center
                        sm:justify-between
                        gap-4 mb-6 sm:mb-8">

          <div>

            <h1 className="font-serif text-2xl
                           sm:text-3xl font-bold
                           text-secondary">

              Payment History

            </h1>

            <p className="text-sm sm:text-base
                          text-muted-foreground mt-1">

              Track your online and manual payments

            </p>

          </div>

          <Button
            variant="outline"
            onClick={() => fetchPayments(true)}
            disabled={loading || refreshing}
            className="gap-2 self-start sm:self-auto"
            data-testid="refresh-payments-btn"
          >

            <RefreshCw
              className={`w-4 h-4 ${
                refreshing ? 'animate-spin' : ''
              }`}
            />

            {refreshing ? 'Refreshing...' : 'Refresh'}

          </Button>

        </div>


        {/* ==========================================
            PAYMENT SUMMARY CARDS
        ========================================== */}

        {!loading && !error && (

          <div className="grid grid-cols-2
                          xl:grid-cols-4
                          gap-3 sm:gap-4 mb-6">

            {/* TOTAL PAID */}

            <Card>

              <CardContent className="p-4">

                <div className="flex items-center
                                justify-between gap-2">

                  <p className="text-xs sm:text-sm
                                text-muted-foreground">

                    Total Paid (NGN)

                  </p>

                  <CreditCard
                    className="w-5 h-5 text-primary"
                  />

                </div>

                <p className="mt-3 text-lg sm:text-2xl
                              font-bold text-primary
                              break-words">

                  {formatPrice(totalPaid)}

                </p>

              </CardContent>

            </Card>


            {/* SUCCESSFUL PAYMENTS */}

            <Card>

              <CardContent className="p-4">

                <div className="flex items-center
                                justify-between gap-2">

                  <p className="text-xs sm:text-sm
                                text-muted-foreground">

                    Successful

                  </p>

                  <CheckCircle2
                    className="w-5 h-5 text-green-600"
                  />

                </div>

                <p className="mt-3 text-2xl
                              font-bold text-green-600">

                  {successfulPayments.length}

                </p>

              </CardContent>

            </Card>


            {/* PENDING PAYMENTS */}

            <Card>

              <CardContent className="p-4">

                <div className="flex items-center
                                justify-between gap-2">

                  <p className="text-xs sm:text-sm
                                text-muted-foreground">

                    Pending

                  </p>

                  <Clock
                    className="w-5 h-5 text-yellow-600"
                  />

                </div>

                <p className="mt-3 text-2xl
                              font-bold text-yellow-600">

                  {pendingPayments.length}

                </p>

              </CardContent>

            </Card>


            {/* UNSUCCESSFUL PAYMENTS */}

            <Card>

              <CardContent className="p-4">

                <div className="flex items-center
                                justify-between gap-2">

                  <p className="text-xs sm:text-sm
                                text-muted-foreground">

                    Unsuccessful

                  </p>

                  <AlertCircle
                    className="w-5 h-5 text-red-600"
                  />

                </div>

                <p className="mt-3 text-2xl
                              font-bold text-red-600">

                  {unsuccessfulPayments.length}

                </p>

              </CardContent>

            </Card>

          </div>

        )}


        {/* ==========================================
            ALL PAYMENTS
        ========================================== */}

        <Card>

          <CardHeader>

            <CardTitle className="font-serif flex
                                  items-center gap-2
                                  text-base sm:text-lg">

              <CreditCard className="w-5 h-5
                                     text-primary
                                     shrink-0" />

              All Payments

            </CardTitle>

          </CardHeader>


          <CardContent>

            {/* LOADING STATE */}

            {loading ? (

              <div className="space-y-3 sm:space-y-4">

                {[1, 2, 3].map(i => (

                  <div
                    key={i}
                    className="p-4 rounded-lg
                               bg-muted/50 animate-pulse"
                  >

                    <div className="flex flex-col
                                    sm:flex-row
                                    sm:justify-between
                                    sm:items-center gap-2">

                      <div className="h-5 bg-muted
                                      rounded w-2/3
                                      sm:w-1/3" />

                      <div className="h-6 bg-muted
                                      rounded w-20" />

                    </div>

                  </div>

                ))}

              </div>


            ) : error ? (


              /* ERROR STATE */

              <div className="text-center py-12 px-4">

                <AlertCircle
                  className="w-14 h-14 text-red-500
                             mx-auto mb-4"
                />

                <h3 className="font-serif text-lg
                               font-bold text-secondary
                               mb-2">

                  Unable to Load Payments

                </h3>

                <p className="text-sm
                              text-muted-foreground mb-4">

                  {error}

                </p>

                <Button
                  variant="outline"
                  onClick={() => fetchPayments()}
                >

                  <RefreshCw className="w-4 h-4 mr-2" />

                  Try Again

                </Button>

              </div>


            ) : payments.length > 0 ? (


              /* PAYMENT LIST */

              <div className="space-y-3 sm:space-y-4">

                {payments.map(payment => (

                  <div

                    key={payment.id}

                    className="p-4 sm:p-5 rounded-lg
                               border border-border/50
                               hover:bg-muted/30
                               transition-colors"

                    data-testid={`payment-row-${payment.id}`}

                  >

                    <div className="flex flex-col
                                    sm:flex-row
                                    sm:items-start
                                    sm:justify-between
                                    gap-3">


                      {/* ==============================
                          LEFT PAYMENT DETAILS
                      ============================== */}

                      <div className="min-w-0 flex-1">

                        {/* COURSE TITLE */}

                        <div className="flex items-start
                                        justify-between
                                        gap-2 sm:block">

                          <h4 className="font-medium
                                         text-secondary
                                         text-sm sm:text-base
                                         break-words">

                            {payment.course_title || 'Course'}

                          </h4>


                          {/* MOBILE STATUS BADGE */}

                          <div className="sm:hidden shrink-0">

                            {getStatusBadge(payment.status)}

                          </div>

                        </div>


                        {/* PAYMENT AMOUNT */}

                        <p className="text-lg sm:text-xl
                                      font-bold text-primary
                                      price-tag mt-1">

                          {formatPrice(
                            payment.course_price,
                            payment.currency || 'NGN'
                          )}

                        </p>


                        {/* PAYMENT METHOD */}

                        <div className="mt-2">

                          {getPaymentMethodBadge(
                            payment.payment_method
                          )}

                        </div>


                        {/* PAYMENT CHANNEL */}

                        {payment.payment_channel && (

                          <p className="mt-2 text-xs
                                        text-muted-foreground">

                            Payment Channel:

                            <span className="ml-1 font-medium">

                              {formatPaymentChannel(
                                payment.payment_channel
                              )}

                            </span>

                          </p>

                        )}


                        {/* PAYMENT DATE AND PROOF */}

                        <div className="flex flex-wrap
                                        items-center gap-x-4
                                        gap-y-2 mt-3
                                        text-xs sm:text-sm
                                        text-muted-foreground">

                          <span className="flex
                                           items-center gap-1">

                            <Clock className="w-4 h-4
                                              shrink-0" />

                            <span>

                              {formatDate(payment.created_at)}

                            </span>

                          </span>


                          {/* MANUAL PAYMENT PROOF */}

                          {payment.proof_url && (

                            <a

                              href={payment.proof_url}

                              target="_blank"

                              rel="noopener noreferrer"

                              data-testid={
                                `view-proof-${payment.id}`
                              }

                              className="flex items-center
                                         gap-1 text-primary
                                         hover:underline"

                            >

                              <ExternalLink
                                className="w-4 h-4 shrink-0"
                              />

                              View Proof

                            </a>

                          )}

                        </div>


                        {/* PAYMENT CONFIRMATION DATE */}

                        {payment.paid_at && (

                          <p className="mt-2 text-xs
                                        text-muted-foreground">

                            Paid on:

                            <span className="ml-1 font-medium">

                              {formatDate(payment.paid_at)}

                            </span>

                          </p>

                        )}


                        {/* ADMIN NOTE */}

                        {payment.admin_note && (

                          <p className="mt-2 text-xs
                                        sm:text-sm
                                        text-muted-foreground
                                        italic break-words">

                            Note: {payment.admin_note}

                          </p>

                        )}


                        {/* TRANSACTION REFERENCE */}

                        {payment.reference && (

                          <div className="mt-3
                                          flex flex-wrap
                                          items-center gap-2">

                            <p className="text-xs
                                          text-muted-foreground
                                          break-all">

                              Reference:

                              <span className="ml-1
                                               font-mono
                                               font-medium">

                                {payment.reference}

                              </span>

                            </p>

                            <button

                              type="button"

                              onClick={() =>
                                copyReference(
                                  payment.reference
                                )
                              }

                              title="Copy reference"

                              aria-label="Copy payment reference"

                              className="p-1 rounded
                                         text-muted-foreground
                                         hover:bg-muted
                                         hover:text-primary"

                            >

                              <Copy className="w-3.5 h-3.5" />

                            </button>

                          </div>

                        )}


                        {/* ==============================
                            VERIFY PENDING PAYSTACK PAYMENT
                        ============================== */}

                        {payment.payment_method === 'paystack' &&
                         payment.status === 'pending' &&
                         payment.reference && (

                          <Link

                            to={
                              `/payment/callback?reference=${
                                encodeURIComponent(
                                  payment.reference
                                )
                              }`
                            }

                            className="inline-flex items-center
                                       gap-2 mt-4 px-4 py-2.5
                                       rounded-md bg-primary
                                       text-primary-foreground
                                       text-sm font-medium
                                       hover:opacity-90
                                       transition-opacity"

                            data-testid={
                              `verify-payment-${payment.id}`
                            }

                          >

                            <ShieldCheck className="w-4 h-4" />

                            Verify Payment

                          </Link>

                        )}


                        {/* SUCCESSFUL PAYMENT MESSAGE */}

                        {(payment.status === 'success' ||
                          payment.status === 'approved') && (

                          <div className="flex items-center
                                          gap-1.5 mt-3
                                          text-xs sm:text-sm
                                          text-green-600">

                            <CheckCircle2
                              className="w-4 h-4 shrink-0"
                            />

                            Payment confirmed

                          </div>

                        )}

                      </div>


                      {/* ==============================
                          DESKTOP STATUS SECTION
                      ============================== */}

                      <div className="hidden sm:block
                                      text-right shrink-0">

                        {getStatusBadge(payment.status)}

                        {getStatusMessage(payment) && (

                          <p className="text-xs
                                        text-muted-foreground
                                        mt-2">

                            {getStatusMessage(payment)}

                          </p>

                        )}

                      </div>


                      {/* ==============================
                          MOBILE STATUS MESSAGE
                      ============================== */}

                      {payment.status !== 'success' &&
                       payment.status !== 'approved' &&
                       getStatusMessage(payment) && (

                        <p className="sm:hidden text-xs
                                      text-muted-foreground">

                          {getStatusMessage(payment)}

                        </p>

                      )}

                    </div>

                  </div>

                ))}

              </div>


            ) : (


              /* EMPTY STATE */

              <div className="text-center py-10
                              sm:py-12 px-4">

                <CreditCard
                  className="w-14 h-14 sm:w-16 sm:h-16
                             text-muted-foreground
                             mx-auto mb-4"
                />

                <h3 className="font-serif text-lg
                               sm:text-xl font-bold
                               text-secondary mb-2">

                  No Payments Yet

                </h3>

                <p className="text-sm sm:text-base
                              text-muted-foreground mb-5">

                  Your payment history will appear here
                  once you initiate or submit a payment.

                </p>

                <Link
                  to="/courses"
                  className="inline-flex items-center
                             gap-2 px-5 py-2.5 rounded-md
                             bg-primary text-primary-foreground
                             text-sm font-medium
                             hover:opacity-90"
                >

                  Browse Courses

                </Link>

              </div>

            )}

          </CardContent>

        </Card>


        {/* ==========================================
            PAYMENT INFORMATION
        ========================================== */}

        <div className="mt-6 rounded-lg border
                        bg-muted/30 p-4">

          <div className="flex items-start gap-3">

            <ShieldCheck
              className="w-6 h-6 text-primary
                         shrink-0 mt-0.5"
            />

            <div>

              <h4 className="font-medium
                             text-sm text-secondary">

                Secure Payment Information

              </h4>

              <p className="mt-1 text-xs sm:text-sm
                            text-muted-foreground">

                Paystack payments are verified
                automatically. If you have completed
                a payment but it is still pending,
                click Verify Payment to confirm
                the transaction.

              </p>

              <p className="mt-2 text-xs sm:text-sm
                            text-muted-foreground">

                Manual bank transfers require
                administrator approval before
                course access is granted.

              </p>

            </div>

          </div>

        </div>

      </main>

    </div>

  );

};

export default StudentPayments;
