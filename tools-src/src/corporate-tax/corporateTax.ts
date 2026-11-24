// UAE Corporate Tax, Federal Decree-Law No. 47 of 2022. Kept free of imports so the maths can be checked on its own.

export const ZERO_BAND = 375_000;
export const RATE = 0.09;
export const SBR_REVENUE_LIMIT = 3_000_000;
/** Brought-forward losses may offset at most 75% of taxable income before relief. */
export const LOSS_CAP = 0.75;

export interface CtInput {
  revenue: number;
  profit: number;
  addBacks: number;
  exempt: number;
  losses: number;
  electSbr: boolean;
}

export interface CtResult {
  /** Profit + add-backs − exempt income, before loss relief (may be negative). */
  adjusted: number;
  lossRelief: number;
  /** Unused brought-forward losses plus any tax loss made this period. */
  lossesCarried: number;
  taxable: number;
  zeroBand: number;
  taxedPortion: number;
  tax: number;
  /** Tax as a share of taxable income (0–0.09). */
  effective: number;
  sbrEligible: boolean;
  sbrApplied: boolean;
}

export function corporateTax(i: CtInput): CtResult {
  const losses = Math.max(i.losses, 0);
  const adjusted = i.profit + Math.max(i.addBacks, 0) - Math.max(i.exempt, 0);
  const sbrEligible = i.revenue > 0 && i.revenue <= SBR_REVENUE_LIMIT;
  const sbrApplied = sbrEligible && i.electSbr;

  if (sbrApplied) {
    // Treated as having no taxable income for the period; brought-forward losses are not used.
    return { adjusted, lossRelief: 0, lossesCarried: losses, taxable: 0, zeroBand: 0, taxedPortion: 0, tax: 0, effective: 0, sbrEligible, sbrApplied };
  }

  const before = Math.max(adjusted, 0);
  const lossRelief = Math.min(losses, before * LOSS_CAP);
  const taxable = Math.max(before - lossRelief, 0);
  const zeroBand = Math.min(taxable, ZERO_BAND);
  const taxedPortion = Math.max(taxable - ZERO_BAND, 0);
  const tax = taxedPortion * RATE;
  return {
    // Unused losses plus any tax loss made this period.
    adjusted, lossRelief, lossesCarried: losses - lossRelief + Math.max(-adjusted, 0), taxable, zeroBand, taxedPortion, tax,
    effective: taxable > 0 ? tax / taxable : 0, sbrEligible, sbrApplied,
  };
}
