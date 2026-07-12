const STEPS = ["placed", "confirmed", "shipped", "delivered"];

export default function OrderTracker({ status }) {
  if (status === "cancelled") {
    return (
      <div className="flex items-center gap-2 text-wine text-xs uppercase tracking-wider font-medium">
        <span className="w-2 h-2 rounded-full bg-wine" />
        Order cancelled
      </div>
    );
  }

  const currentIndex = STEPS.indexOf(status);

  return (
    <div className="flex items-center w-full max-w-md">
      {STEPS.map((step, i) => {
        const done = i <= currentIndex;
        const isLast = i === STEPS.length - 1;
        return (
          <div key={step} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center gap-1">
              <div
                className={`w-3 h-3 rounded-full shrink-0 ${
                  done ? "bg-olive" : "bg-stone/60 border border-ink/20"
                }`}
              />
              <span
                className={`text-[10px] uppercase tracking-wider whitespace-nowrap ${
                  done ? "text-olive font-medium" : "text-ink/30"
                }`}
              >
                {step}
              </span>
            </div>
            {!isLast && (
              <div className={`h-[2px] flex-1 mx-1 ${i < currentIndex ? "bg-olive" : "bg-stone/60"}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}
