// Data display for dashboards (built for Dime). Charts are separate, in joyride/charts.
export { Stat, StatGroup } from './components/Stat';
export type { StatProps, StatGroupProps } from './components/Stat';
export { Delta } from './components/Delta';
export type { DeltaProps } from './components/Delta';
export { Meter } from './components/Meter';
export type { MeterProps } from './components/Meter';
export { DateField, MonthField, DateRangeField } from './components/DateField';
export type { DateFieldProps, DateRangeFieldProps, DateRangeValue } from './components/DateField';
export { PeriodStepper } from './components/PeriodStepper';
export type { PeriodStepperProps } from './components/PeriodStepper';
export { Legend, Swatch, seriesColor } from './components/Legend';
export type { LegendProps, LegendItem, SwatchProps, SeriesTone } from './components/Legend';
export { formatMoney, formatPercent, formatCompact, formatDelta, formatMonth, formatDuration } from './lib/format';
export type { MoneyOptions, PercentOptions, DeltaOptions, MonthOptions } from './lib/format';
