import { formatDay, type DailyTraffic } from "~/lib/data";
import { usd, usdShort } from "~/lib/format";

/** Round a peak value up to a readable axis maximum. */
function niceMax(value: number): number {
  if (value <= 0) return 100;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  const normalised = value / magnitude;
  const steps = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
  const step = steps.find((candidate) => normalised <= candidate) ?? 10;
  return step * magnitude;
}

const TICKS = 4;
const BAR_RATIO = 0.62;
const PLOT_HEIGHT = "h-[180px] sm:h-[240px]";

export function RevenueChart({ series }: { series: DailyTraffic[] }) {
  const peak = series.reduce((max, day) => Math.max(max, day.revenue, day.profit), 0);
  const yMax = niceMax(peak);
  const count = series.length || 1;

  const labelIndexes = series
    .map((_, i) => i)
    .filter((i) => i % 5 === 0 || i === count - 1);

  const points = series.map((day, i) => ({
    x: ((i + 0.5) / count) * 100,
    y: 100 - (day.profit / yMax) * 100,
  }));

  const linePath = points.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(" ");
  const areaPath =
    points.length > 0
      ? `M 0,100 L ${points.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(" L ")} L 100,100 Z`
      : "";

  const slotWidth = 100 / count;
  const barWidth = slotWidth * BAR_RATIO;

  return (
    <div className="px-4 pb-5 pt-5 sm:px-5">
      <div className="flex items-center justify-end gap-4 pb-4">
        <span className="flex items-center gap-1.5 text-[11px] text-muted">
          <span className="h-2 w-2 rounded-sm bg-accent/70" />
          Revenue
        </span>
        <span className="flex items-center gap-1.5 text-[11px] text-muted">
          <span className="h-[2px] w-4 rounded-full bg-good" />
          Profit
        </span>
      </div>

      <div className="flex">
        {/* Y axis */}
        <div className={`relative w-10 shrink-0 sm:w-12 ${PLOT_HEIGHT}`}>
          {Array.from({ length: TICKS + 1 }, (_, i) => (
            <span
              key={i}
              className="absolute right-2 -translate-y-1/2 text-[10px] text-faint tnum"
              style={{ top: `${(i / TICKS) * 100}%` }}
            >
              {usdShort((yMax / TICKS) * (TICKS - i))}
            </span>
          ))}
        </div>

        {/* Plot */}
        <div className="min-w-0 flex-1">
          <div className={`relative w-full ${PLOT_HEIGHT}`}>
            {Array.from({ length: TICKS + 1 }, (_, i) => (
              <div
                key={i}
                className={[
                  "absolute inset-x-0 border-t",
                  i === TICKS ? "border-line" : "border-line-soft",
                ].join(" ")}
                style={{ top: `${(i / TICKS) * 100}%` }}
              />
            ))}

            {/* Revenue bars */}
            {series.map((day, i) => (
              <div
                key={day.date}
                title={`${formatDay(day.date)} · ${usd(day.revenue)} revenue · ${usd(day.profit)} profit`}
                className="absolute bottom-0 rounded-t-[3px] bg-gradient-to-t from-accent/20 to-accent/75 transition-colors hover:from-accent/40 hover:to-accent"
                style={{
                  left: `${i * slotWidth + (slotWidth - barWidth) / 2}%`,
                  width: `${barWidth}%`,
                  height: `${Math.max((day.revenue / yMax) * 100, 0.7)}%`,
                }}
              />
            ))}

            {/* Profit line */}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="profit-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#35d39c" stopOpacity="0.20" />
                  <stop offset="100%" stopColor="#35d39c" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d={areaPath} fill="url(#profit-fill)" />
              <polyline
                points={linePath}
                fill="none"
                stroke="#35d39c"
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </div>

          {/* X axis */}
          <div className="relative mt-2 h-4">
            {labelIndexes.map((i) => {
              const day = series[i];
              if (!day) return null;
              return (
                <span
                  key={day.date}
                  className="absolute -translate-x-1/2 text-[10px] whitespace-nowrap text-faint"
                  style={{ left: `${((i + 0.5) / count) * 100}%` }}
                >
                  {formatDay(day.date)}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
