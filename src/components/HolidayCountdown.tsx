import React, { useEffect, useState } from 'react';
import { Sparkles, TreePine } from 'lucide-react';
import {
  getHolidayCountdowns,
  padCountdownUnit,
  type CountdownTarget,
  type HolidayCountdowns,
} from '../utils/holidayCountdown';

interface HolidayCountdownProps {
  /** Optional deterministic ISO date override via ?now= for inspection */
  fixedNow?: Date | null;
}

const CountdownBlock: React.FC<{
  target: CountdownTarget;
  accentClass: string;
  icon: React.ReactNode;
}> = ({ target, accentClass, icon }) => {
  return (
    <div
      className="flex min-w-0 flex-1 flex-col items-center gap-0.5 sm:flex-row sm:flex-none sm:gap-2.5"
      data-countdown-id={target.id}
    >
      <div className="flex items-center gap-1.5">
        <span className={accentClass} aria-hidden="true">
          {icon}
        </span>
        <span className="truncate text-[10px] font-medium tracking-wider text-white/65 uppercase sm:text-[11px]">
          {target.label}
        </span>
      </div>

      {target.isToday ? (
        <span className="font-mono text-xs font-semibold tracking-tight text-amber-300 sm:text-sm">
          {target.celebrationText}
        </span>
      ) : (
        <div
          className="flex items-baseline gap-1 font-mono text-xs font-semibold tracking-tight text-white tabular-nums sm:gap-1.5 sm:text-sm"
          aria-label={`${target.days} days, ${target.hours} hours, ${target.minutes} minutes, ${target.seconds} seconds until ${target.label}`}
        >
          <span>
            {target.days}
            <span className="ml-0.5 text-[10px] font-normal text-white/45">d</span>
          </span>
          <span>
            {padCountdownUnit(target.hours)}
            <span className="ml-0.5 text-[10px] font-normal text-white/45">h</span>
          </span>
          <span>
            {padCountdownUnit(target.minutes)}
            <span className="ml-0.5 text-[10px] font-normal text-white/45">m</span>
          </span>
          <span>
            {padCountdownUnit(target.seconds)}
            <span className="ml-0.5 text-[10px] font-normal text-white/45">s</span>
          </span>
        </div>
      )}
    </div>
  );
};

/**
 * Compact, responsive top countdown bar displaying live time remaining
 * until Christmas and New Year without overlapping the glowing tree star.
 */
export const HolidayCountdown: React.FC<HolidayCountdownProps> = ({ fixedNow = null }) => {
  const [countdowns, setCountdowns] = useState<HolidayCountdowns>(() =>
    getHolidayCountdowns(fixedNow ?? new Date())
  );

  useEffect(() => {
    if (fixedNow) {
      setCountdowns(getHolidayCountdowns(fixedNow));
      return;
    }

    const update = () => setCountdowns(getHolidayCountdowns(new Date()));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [fixedNow]);

  return (
    <header
      aria-label="Countdown to Christmas and New Year"
      className="relative z-20 flex w-full shrink-0 justify-center px-3 pt-[max(0.5rem,env(safe-area-inset-top))] pb-1"
      style={{ contain: 'layout style paint' }}
    >
      <div className="flex w-full max-w-[390px] items-center justify-between gap-2.5 rounded-xl border border-white/12 bg-black/88 px-3 py-1.5 sm:w-auto sm:max-w-none sm:gap-5 sm:px-4 sm:py-2">
        <CountdownBlock
          target={countdowns.christmas}
          accentClass="text-emerald-400"
          icon={<TreePine className="h-3.5 w-3.5 shrink-0" />}
        />

        <div className="h-6 w-px shrink-0 bg-white/12 sm:h-4" aria-hidden="true" />

        <CountdownBlock
          target={countdowns.newYear}
          accentClass="text-amber-300"
          icon={<Sparkles className="h-3.5 w-3.5 shrink-0" />}
        />
      </div>
    </header>
  );
};
