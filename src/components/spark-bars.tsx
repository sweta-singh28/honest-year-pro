/** The shape of twelve months behind one number, with the highest month in full colour. */
export function SparkBars({ values }: { values: number[] }) {
  const highest = Math.max(1, ...values);
  return (
    <div aria-hidden="true" className="flex h-9 w-24 items-end gap-1">
      {values.map((value, month) => (
        <span
          key={month}
          className={`flex-1 rounded-full ${value === highest ? "bg-ink" : "bg-ink/20"}`}
          style={{ height: `${Math.max(8, (value / highest) * 100)}%` }}
        />
      ))}
    </div>
  );
}
