import Modal from "../../../components/ui/Modal";

const fmt = (n) =>
  new Intl.NumberFormat("es-CO", {
    style: "currency", currency: "COP", maximumFractionDigits: 0,
  }).format(n ?? 0);

const formatDate = (dateStr) => {
  if (!dateStr) return "—";
  return new Intl.DateTimeFormat("es-CO", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(dateStr));
};

const TYPE_LABEL = {
  CONSIGNACION:  "Consignación",
  RETIRO:        "Retiro",
  TRANSFERENCIA: "Transferencia",
};

/* ── Skeleton ── */
const SkeletonItem = () => (
  <li className="flex items-center justify-between gap-3 px-4 py-3 bg-white animate-pulse">
    <div className="space-y-1.5 flex-1">
      <div className="h-3 w-28 bg-gray-100 rounded-full"/>
      <div className="h-3 w-40 bg-gray-100 rounded-full"/>
    </div>
    <div className="h-4 w-20 bg-gray-100 rounded-full"/>
  </li>
);

/* ── Empty ── */
const EmptyState = () => (
  <div className="flex flex-col items-center gap-3 py-10 text-center">
    <div className="w-12 h-12 rounded-full bg-[#DCFCE7] flex items-center justify-center">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" className="text-[#16A34A]">
        <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    </div>
    <p className="text-sm font-medium text-gray-600">Sin movimientos</p>
    <p className="text-xs text-gray-400">Esta cuenta aún no tiene transacciones registradas.</p>
  </div>
);

/* ── Movimiento ── */
const MovementItem = ({ tx, accountNumber }) => {
  // Desde el punto de vista de esta cuenta: si es la cuenta origen, el movimiento es un débito
  const isDebit     = String(tx.sourceAccountNumber) === accountNumber;
  const counterpart = isDebit ? tx.destinationAccountNumber : tx.sourceAccountNumber;

  return (
    <li className="flex items-center justify-between gap-3 px-4 py-3 bg-white hover:bg-gray-50/60 transition-colors">
      <div className="flex items-center gap-3 min-w-0">
        <span className={`
          w-8 h-8 shrink-0 rounded-full flex items-center justify-center
          ${isDebit ? "bg-red-50 text-red-600" : "bg-[#DCFCE7] text-[#16A34A]"}
        `}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
            {isDebit
              ? <path d="M12 5v14M19 12l-7 7-7-7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
              : <path d="M12 19V5M5 12l7-7 7 7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            }
          </svg>
        </span>
        <div className="min-w-0">
          <p className="text-sm font-medium text-gray-800">
            {TYPE_LABEL[tx.transactionType] ?? tx.transactionType}
            <span className="ml-2 text-xs font-normal text-gray-400">
              {isDebit ? "Débito" : "Crédito"}
            </span>
          </p>
          <p className="text-xs text-gray-400 truncate tabular-nums">
            {formatDate(tx.transactionDate)}
            {counterpart && ` · ${isDebit ? "a" : "desde"} ${counterpart}`}
          </p>
        </div>
      </div>

      <span className={`text-sm font-semibold tabular-nums whitespace-nowrap ${isDebit ? "text-red-600" : "text-[#16A34A]"}`}>
        {isDebit ? "−" : "+"}{fmt(tx.amount)}
      </span>
    </li>
  );
};

/* ── Componente principal ── */
const AccountStatementModal = ({ account, transactions = [], isLoading = false, onClose }) => {
  if (!account) return null;

  const accountNumber = String(account.accountNumber);

  return (
    <Modal
      isOpen={Boolean(account)}
      onClose={onClose}
      title={`Estado de cuenta · ${accountNumber}`}
      size="lg"
    >
      {/* Resumen */}
      <div className="grid grid-cols-2 gap-3 mb-5">
        <div className="rounded-xl bg-gray-50 border border-gray-100 px-4 py-3">
          <p className="text-xs text-gray-400 uppercase tracking-wide font-medium">Saldo actual</p>
          <p className="text-lg font-bold text-gray-900 tabular-nums mt-0.5">{fmt(account.balance)}</p>
        </div>
        <div className="rounded-xl bg-gray-50 border border-gray-100 px-4 py-3">
          <p className="text-xs text-gray-400 uppercase tracking-wide font-medium">Movimientos</p>
          <p className="text-lg font-bold text-gray-900 tabular-nums mt-0.5">
            {isLoading ? "…" : transactions.length}
          </p>
        </div>
      </div>

      {/* Lista de movimientos */}
      {isLoading ? (
        <ul className="divide-y divide-gray-100 border border-gray-200 rounded-xl overflow-hidden">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonItem key={i}/>)}
        </ul>
      ) : transactions.length === 0 ? (
        <EmptyState/>
      ) : (
        <ul className="divide-y divide-gray-100 border border-gray-200 rounded-xl overflow-hidden">
          {transactions.map((tx) => (
            <MovementItem key={tx.id} tx={tx} accountNumber={accountNumber}/>
          ))}
        </ul>
      )}

      <button
        onClick={onClose}
        className="
          w-full mt-6 px-4 py-2.5 rounded-xl text-sm font-medium
          text-gray-600 border border-gray-200
          hover:bg-gray-50 hover:border-gray-300
          transition-colors focus:outline-none focus:ring-2 focus:ring-gray-300
        "
      >
        Cerrar
      </button>
    </Modal>
  );
};

export default AccountStatementModal;
