const STEPS = ['Booked', 'In Transit', 'At Port', 'Delivered'];

export default function StatusTimeline({ status }) {
  const currentIdx = STEPS.indexOf(status);
  const isDelayed = status === 'Delayed';

  return (
    <div className="w-full">
      <div className="flex items-center">
        {STEPS.map((step, i) => {
          const done    = currentIdx > i;
          const active  = currentIdx === i && !isDelayed;
          const delayed = isDelayed && i === currentIdx - 1; // highlight last known step

          return (
            <div key={step} className="flex-1 flex items-center">
              <div className="flex flex-col items-center gap-1">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all
                    ${done || active ? 'bg-brand-600 border-brand-600 text-white' : 'bg-white border-gray-300 text-gray-400'}`}
                >
                  {done ? '✓' : i + 1}
                </div>
                <span
                  className={`text-xs font-medium text-center ${
                    done || active ? 'text-brand-700' : 'text-gray-400'
                  }`}
                >
                  {step}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={`flex-1 h-0.5 mx-1 ${done ? 'bg-brand-600' : 'bg-gray-200'}`} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
