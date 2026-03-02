export default function CriticalAlertToast({ alerts = [], onDismiss }) {
    if (alerts.length === 0) {
        return null;
    }

    return (
        <div className="fixed bottom-5 right-5 z-50 flex w-full max-w-sm flex-col gap-3">
            {alerts.map((alert) => (
                <div
                    key={alert.id}
                    className="rounded-xl border border-red-500/70 bg-red-600/95 p-4 text-white shadow-2xl shadow-red-900/40"
                >
                    <div className="flex items-start justify-between gap-2">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-[0.2em]">
                                Alerte Critique
                            </p>
                            <p className="mt-1 text-sm font-semibold">{alert.message}</p>
                            <p className="mt-2 text-xs text-red-100">{alert.occurredAt}</p>
                        </div>
                        <button
                            type="button"
                            onClick={() => onDismiss(alert.id)}
                            className="rounded-lg border border-white/40 px-2 py-1 text-xs font-bold"
                        >
                            Fermer
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
}
