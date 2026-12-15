
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import clientApi from "../../services/clientApi";
import {
  AlertCircle,
  ArrowLeft,
  BriefcaseBusiness,
  Check,
  Landmark,
  X,
} from "lucide-react";

type ProjectStatus = "PENDING" | "PAID" | "WAIVED";

type Project = {
  id: string;
  title: string;
  date: string;
  earning: number;
  status: ProjectStatus;
  commission: string;
};

type Transaction = {
  _id: string;
  jobId: {
    _id: string;
    title: string;
    agreedPrice: number | null;
    status: string;
  };
  providerId: string;
  clientId: {
    _id: string;
    name: string;
  };
  agreedPrice: number;
  commissionRate: number;
  commissionAmount: number;
  agentId: string | null;
  agentFee: number;
  platformNet: number;
  status: "pending" | "paid" | "waived";
  paidAt: string | null;
  paidBy: string | null;
  paymentReference: string | null;
  pendingReference: string | null;
  waivedAt: string | null;
  waivedBy: string | null;
  waivedReason: string | null;
  createdAt: string;
  updatedAt: string;
};

type TransactionsResponse = {
  success: boolean;
  statusCode: number;
  message: string;
  data: {
    transactions: Transaction[];
    total: number;
    page: number;
    totalPages: number;
    balance: {
      pending: number;
      paid: number;
      waived: number;
    };
  };
};

export default function CommissionPage() {
  const navigate = useNavigate();

  const [projects, setProjects] = useState<Project[]>([]);
  const [commissionDue, setCommissionDue] = useState(0);
  const [paidCommission, setPaidCommission] = useState(0);
  const [waivedCommission, setWaivedCommission] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showBankDetails, setShowBankDetails] = useState(false);
  const [showVerification, setShowVerification] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentAmountError, setPaymentAmountError] = useState("");

  const handleBack = () => {
    navigate(-1);
  };

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await clientApi.get(
          "/transactions/my?page=1&limit=20"
        );

        const result: TransactionsResponse = response.data;

        console.log("COMMISSION TRANSACTIONS RESPONSE:", result);

        if (!result.success) {
          throw new Error(
            result.message || "Failed to fetch commission transactions."
          );
        }

        const transactionData = result.data;

        setCommissionDue(transactionData.balance.pending);
        setPaidCommission(transactionData.balance.paid);
        setWaivedCommission(transactionData.balance.waived);

        const formattedProjects: Project[] =
          transactionData.transactions.map((transaction) => ({
            id: transaction._id,
            title: transaction.jobId?.title || "Untitled Job",
            date: formatDate(transaction.createdAt),
            earning: transaction.agreedPrice || 0,
            commission: formatCurrency(transaction.commissionAmount),
            status: mapStatus(transaction.status),
          }));

        setProjects(formattedProjects);
      } catch (err) {
        console.error("COMMISSION FETCH ERROR:", err);

        setError(
          err instanceof Error
            ? err.message
            : "Failed to load commission data."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, []);

  const handleProceedToBankDetails = () => {
    const amount = Number(paymentAmount);

    if (
      !paymentAmount.trim() ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      setPaymentAmountError("Please enter a valid payment amount.");
      return;
    }

    if (amount > commissionDue) {
      setPaymentAmountError(
        "Amount cannot exceed your outstanding commission."
      );
      return;
    }

    setPaymentAmountError("");
    setShowPaymentModal(false);
    setShowBankDetails(true);
  };

  return (
    <div className="min-h-screen w-full bg-white font-sans text-[#263238]">
      <main className="min-w-0 w-full bg-[#FCFDFD]">
        <div className="px-4 pb-10 pt-6 sm:px-6 sm:pt-8 lg:px-10 lg:pt-7">
          {/* Page Title */}
          <div className="mb-5">
            <h1 className="text-[25px] font-semibold tracking-[-0.3px] text-[#263238]">
              Commission
            </h1>
          </div>

          {/* Commission Hero Card */}
          <section
            className="relative flex min-h-[145px] w-full items-center justify-center overflow-hidden rounded-[16px] px-6 py-6 shadow-[0_5px_20px_rgba(16,52,74,0.08)]"
            style={{
              background:
                "linear-gradient(108deg, #123A53 0%, #153E54 38%, #4E4140 67%, #A76B43 100%)",
            }}
          >
            <div className="pointer-events-none absolute -right-20 top-[-80px] h-[240px] w-[240px] rounded-full bg-[#D8894F]/20 blur-3xl" />

            <div className="relative z-10 flex flex-col items-center justify-center text-center">
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-[2px] text-white/80">
                COMMISSION DUE
              </p>

              <h2 className="text-[38px] font-bold leading-[1.1] tracking-[-1px] text-white sm:text-[42px]">
                {loading ? "Loading..." : formatCurrency(commissionDue)}
              </h2>

              <div className="mt-3 inline-flex items-center rounded-full border border-white/10 bg-white/15 px-3 py-[5px] backdrop-blur-sm">
                <span className="text-[11px] font-medium text-white/90">
                  Total paid: {formatCurrency(paidCommission)}
                </span>
              </div>
            </div>
          </section>

          {/* Error */}
          {error && (
            <div className="mt-4 rounded-[10px] bg-red-50 px-4 py-3 text-[12px] text-red-600">
              {error}
            </div>
          )}

          {/* Notice + Payment */}
          <section className="mt-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex min-h-[50px] flex-1 items-center rounded-[10px] bg-[#FFFDF3] px-4 py-3">
              <div className="mr-3 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FFF3C7]">
                <AlertCircle
                  size={15}
                  strokeWidth={2}
                  className="text-[#B88922]"
                />
              </div>

              <p className="text-[12px] leading-5 text-[#9B7A2E]">
                You must pay your commission after 3 completed jobs to
                continue accepting new jobs.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setPaymentAmount("");
                setPaymentAmountError("");
                setShowPaymentModal(true);
              }}
              disabled={loading || commissionDue <= 0}
              className="flex h-[50px] w-full shrink-0 items-center justify-center rounded-[9px] bg-[#10344A] px-7 text-[13px] font-semibold text-white shadow-[0_4px_12px_rgba(16,52,74,0.14)] transition-all duration-200 hover:bg-[#17465F] hover:shadow-[0_6px_16px_rgba(16,52,74,0.18)] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 sm:w-[205px]"
            >
              Pay Commission Now
            </button>
          </section>

          {/* Recent Projects */}
          <section className="mt-8">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-[17px] font-semibold text-[#263238]">
                Recent Projects
              </h2>

              <button
                type="button"
                className="text-[12px] font-medium text-[#B87948] transition-colors hover:text-[#965B32]"
              >
                View All
              </button>
            </div>

            {loading ? (
              <div className="rounded-[12px] border border-[#EDF0F1] bg-white p-8 text-center text-[13px] text-[#899399]">
                Loading commission transactions...
              </div>
            ) : projects.length === 0 ? (
              <div className="rounded-[12px] border border-[#EDF0F1] bg-white p-8 text-center text-[13px] text-[#899399]">
                No commission transactions found.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {projects.map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>
            )}
          </section>

          {/* Back Button */}
          <div className="mt-8">
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex h-[40px] items-center gap-2 rounded-[8px] bg-[#10344A] px-5 text-[12px] font-medium text-white shadow-[0_3px_10px_rgba(16,52,74,0.12)] transition-all duration-200 hover:bg-[#17465F] hover:shadow-[0_5px_13px_rgba(16,52,74,0.16)]"
            >
              <ArrowLeft size={15} strokeWidth={2} />
              Back
            </button>
          </div>
        </div>
      </main>

      {/* CAUTION / AMOUNT ENTRY MODAL */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D2635]/35 px-4 backdrop-blur-[2px]">
          <div className="relative w-full max-w-[430px] rounded-[16px] bg-white px-8 py-8 shadow-[0_20px_60px_rgba(0,0,0,0.18)]">
            <button
              type="button"
              onClick={() => setShowPaymentModal(false)}
              className="absolute right-5 top-5 flex h-8 w-8 items-center justify-center rounded-full text-[#68747A] transition-colors hover:bg-[#F4F6F7] hover:text-[#263238]"
              aria-label="Close"
            >
              <X size={18} strokeWidth={2} />
            </button>

            <div className="flex flex-col items-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FFF5D8]">
                <AlertCircle
                  size={24}
                  strokeWidth={2}
                  className="text-[#C28A2A]"
                />
              </div>

              <h2 className="mt-4 text-[20px] font-semibold text-[#263238]">
                Commission Payment
              </h2>

              <p className="mt-3 max-w-[330px] text-[13px] leading-[22px] text-[#737E84]">
                Enter the amount you want to pay towards your outstanding
                commission.
              </p>

              <div className="mt-6 w-full text-left">
                <label
                  htmlFor="commission-payment-amount"
                  className="mb-2 block text-[12px] font-semibold text-[#263238]"
                >
                  Amount to Pay (₦)
                </label>

                <input
                  id="commission-payment-amount"
                  type="number"
                  min="0.01"
                  max={commissionDue}
                  step="0.01"
                  value={paymentAmount}
                  onChange={(e) => {
                    setPaymentAmount(e.target.value);
                    setPaymentAmountError("");
                  }}
                  placeholder="Enter amount"
                  className="h-[48px] w-full rounded-[9px] border border-[#D9DEE5] px-4 text-[14px] text-[#263238] outline-none transition focus:border-[#10344A]"
                />

                <p className="mt-2 text-[11px] text-[#737E84]">
                  Outstanding commission: {formatCurrency(commissionDue)}
                </p>

                {paymentAmountError && (
                  <p className="mt-2 text-[11px] text-red-600">
                    {paymentAmountError}
                  </p>
                )}

                {Number(paymentAmount) > 0 &&
                  Number(paymentAmount) <= commissionDue && (
                    <div className="mt-3 rounded-[9px] border border-[#D9E8EF] bg-[#F3F8FA] px-4 py-3">
                      <p className="text-[11px] text-[#737E84]">
                        You are about to pay
                      </p>
                      <p className="mt-1 text-[20px] font-bold text-[#10344A]">
                        {formatCurrency(Number(paymentAmount))}
                      </p>
                    </div>
                  )}
              </div>

              <button
                type="button"
                onClick={handleProceedToBankDetails}
                className="mt-7 flex h-[46px] w-full items-center justify-center rounded-[9px] bg-[#10344A] text-[13px] font-semibold text-white shadow-[0_4px_12px_rgba(230,145,65,0.28)] transition-all duration-200 hover:bg-[#17465F] hover:shadow-[0_6px_16px_rgba(230,145,65,0.35)] active:scale-[0.99]"
              >
                Proceed
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TRANSFER FUNDS MODAL */}
      {showBankDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D2635]/35 px-4 backdrop-blur-[2px]">
          <div className="relative w-full max-w-[500px] rounded-[16px] bg-white px-8 py-8 shadow-[0_20px_60px_rgba(0,0,0,0.18)]">
            <button
              type="button"
              onClick={() => setShowBankDetails(false)}
              className="absolute right-5 top-5 flex h-8 w-8 items-center justify-center rounded-full text-[#68747A] transition-colors hover:bg-[#F4F6F7] hover:text-[#263238]"
              aria-label="Close"
            >
              <X size={18} strokeWidth={2} />
            </button>

            <div className="flex flex-col items-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EEF4F7]">
                <Landmark
                  size={24}
                  strokeWidth={2}
                  className="text-[#10344A]"
                />
              </div>

              <h2 className="mt-4 text-[20px] font-semibold text-[#263238]">
                Transfer Funds
              </h2>

              <p className="mt-3 max-w-[390px] text-[13px] leading-[22px] text-[#737E84]">
                Please transfer the amount displayed below to the bank account
                details provided.
              </p>
            </div>

            {/* SELECTED PAYMENT AMOUNT */}
            <div className="mt-5 rounded-[10px] border border-[#D9E8EF] bg-[#F3F8FA] px-5 py-4 text-center">
              <p className="text-[11px] font-medium text-[#737E84]">
                Amount to Transfer
              </p>

              <p className="mt-1 text-[26px] font-bold text-[#10344A]">
                {formatCurrency(Number(paymentAmount))}
              </p>
            </div>

            <div className="mt-5 rounded-[10px] border border-[#EDF0F1] bg-[#FBFCFC] px-5 py-2">
              <div className="flex min-h-[55px] items-center justify-between gap-5 border-b border-[#EDF0F1]">
                <span className="text-[12px] font-medium text-[#7A858B]">
                  Bank Name
                </span>
                <span className="text-right text-[12px] font-semibold text-[#263238]">
                  Horizonatl Finaancial Bank
                </span>
              </div>

              <div className="flex min-h-[55px] items-center justify-between gap-5 border-b border-[#EDF0F1]">
                <span className="text-[12px] font-medium text-[#7A858B]">
                  Account Number
                </span>
                <span className="text-right text-[12px] font-semibold tracking-[0.3px] text-[#263238]">
                  2234578998
                </span>
              </div>

              <div className="flex min-h-[55px] items-center justify-between gap-5">
                <span className="text-[12px] font-medium text-[#7A858B]">
                  Account Name
                </span>
                <span className="text-right text-[12px] font-semibold text-[#263238]">
                  SaaS Flow Pro Inc.
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowBankDetails(false);
                setShowVerification(true);

                setTimeout(() => {
                  setShowVerification(false);
                  setShowSuccess(true);
                }, 3000);
              }}
              className="mt-6 flex h-[47px] w-full items-center justify-center rounded-[9px] bg-[#10344A] text-[13px] font-semibold text-white shadow-[0_4px_12px_rgba(230,145,65,0.28)] transition-all duration-200 hover:bg-[#17465F] hover:shadow-[0_6px_16px_rgba(230,145,65,0.35)] active:scale-[0.99]"
            >
              I have paid
            </button>
          </div>
        </div>
      )}

      {/* VERIFICATION IN PROGRESS MODAL */}
      {showVerification && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D2635]/35 px-4 backdrop-blur-[2px]">
          <div className="relative flex w-full max-w-[430px] flex-col items-center rounded-[16px] bg-white px-8 py-10 shadow-[0_20px_60px_rgba(0,0,0,0.18)]">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FFF5EA]">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#E69141]">
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <circle
                    cx="12"
                    cy="12"
                    r="8"
                    stroke="#E69141"
                    strokeWidth="1.8"
                  />
                  <path
                    d="M12 7V12L15 14"
                    stroke="#E69141"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>

            <h2 className="mt-5 text-[20px] font-semibold text-[#263238]">
              Verification in progress
            </h2>

            <div className="relative mt-8 flex h-[58px] w-[58px] items-center justify-center">
              <div className="absolute h-[58px] w-[58px] animate-spin rounded-full border-[4px] border-[#F6E5D3] border-t-[#E69141]" />
              <div className="h-[38px] w-[38px] rounded-full bg-white" />
            </div>

            <p className="mt-6 max-w-[340px] text-center text-[13px] leading-[21px] text-[#737E84]">
              We are verifying your payment. Please wait while we confirm your
              transaction.
            </p>
          </div>
        </div>
      )}

      {/* SUCCESS MODAL */}
      {showSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D2635]/35 px-4 backdrop-blur-[2px]">
          <div className="relative flex w-full max-w-[430px] flex-col items-center rounded-[16px] bg-white px-8 py-10 shadow-[0_20px_60px_rgba(0,0,0,0.18)]">
            <div className="flex h-[72px] w-[72px] items-center justify-center rounded-[10px] border border-[#E3EAF0] bg-white shadow-[0_10px_24px_rgba(16,52,74,0.18)]">
              <div className="flex h-[42px] w-[42px] items-center justify-center rounded-full bg-[#EEF7F2]">
                <Check
                  size={25}
                  strokeWidth={2.5}
                  className="text-[#31935A]"
                />
              </div>
            </div>

            <h2 className="mt-6 text-[20px] font-semibold text-[#263238]">
              Save successfully
            </h2>

            <p className="mt-2 text-center text-[13px] text-[#737E84]">
              Payment of {formatCurrency(Number(paymentAmount))} submitted.
            </p>

            <button
              type="button"
              onClick={() => setShowSuccess(false)}
              className="mt-7 flex h-[46px] w-full items-center justify-center rounded-[9px] bg-[#10344A] text-[13px] font-semibold text-white shadow-[0_4px_12px_rgba(230,145,65,0.28)] transition-all duration-200 hover:bg-[#17465F] hover:shadow-[0_6px_16px_rgba(230,145,65,0.35)] active:scale-[0.99]"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* PROJECT CARD */

function ProjectCard({ project }: { project: Project }) {
  const isPaid = project.status === "PAID";
  const isWaived = project.status === "WAIVED";

  return (
    <article className="group min-h-[177px] rounded-[12px] border border-[#EDF0F1] bg-white p-5 shadow-[0_2px_9px_rgba(24,42,52,0.025)] transition-all duration-200 hover:-translate-y-[1px] hover:shadow-[0_5px_16px_rgba(24,42,52,0.07)]">
      <div className="flex items-start justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F1F4F5]">
            <BriefcaseBusiness
              size={17}
              strokeWidth={1.8}
              className="text-[#315A70]"
            />
          </div>

          <div className="min-w-0 pt-[1px]">
            <h3 className="truncate text-[13px] font-semibold text-[#263238]">
              {project.title}
            </h3>

            <p className="mt-[5px] text-[10px] text-[#899399]">
              {project.date}
            </p>
          </div>
        </div>

        <span
          className={`ml-3 shrink-0 rounded-full px-3 py-[5px] text-[9px] font-semibold tracking-[0.3px] ${
            isPaid
              ? "bg-[#EDF8F1] text-[#31935A]"
              : isWaived
              ? "bg-[#F1F4F5] text-[#68747A]"
              : "bg-[#FFF7E5] text-[#B98222]"
          }`}
        >
          {project.status}
        </span>
      </div>

      <div className="mt-6 grid grid-cols-2">
        <div>
          <p className="text-[9px] font-semibold uppercase tracking-[1px] text-[#9AA3A8]">
            EARNING
          </p>

          <p className="mt-1 text-[14px] font-semibold text-[#37434A]">
            {formatCurrency(project.earning)}
          </p>
        </div>

        <div>
          <p className="text-[9px] font-semibold uppercase tracking-[1px] text-[#9AA3A8]">
            COMMISSION
          </p>

          <p
            className={`mt-1 text-[14px] font-semibold ${
              isPaid
                ? "text-[#31935A]"
                : isWaived
                ? "text-[#68747A]"
                : "text-[#C28A2A]"
            }`}
          >
            {project.commission}
          </p>
        </div>
      </div>
    </article>
  );
}

/* HELPERS */

function formatCurrency(amount: number) {
  return `₦${amount.toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDate(dateString: string) {
  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return `Completed ${date.toLocaleDateString("en-NG", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })}`;
}

function mapStatus(status: Transaction["status"]): ProjectStatus {
  switch (status) {
    case "paid":
      return "PAID";
    case "waived":
      return "WAIVED";
    case "pending":
    default:
      return "PENDING";
  }
}
