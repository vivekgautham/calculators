export interface BlackScholesInputs {
  spot: number;
  strike: number;
  daysToExpiry: number;
  volatilityPct: number; // e.g., 20 for 20%
  riskFreeRatePct: number; // e.g., 4.5 for 4.5%
  dividendYieldPct: number; // e.g., 0 for 0%
}

export interface OptionSideMetrics {
  price: number;
  contractValue: number; // price * 100
  intrinsicValue: number;
  timeValue: number;
  breakeven: number;
  moneyness: "ITM" | "ATM" | "OTM";
  itmProbabilityPct: number;
  delta: number;
  gamma: number;
  thetaDaily: number; // per calendar day (/ 365)
  thetaAnnual: number;
  vega: number; // per +1% IV point
  rho: number; // per +1% interest rate point
}

export interface BlackScholesResult {
  d1: number;
  d2: number;
  timeYears: number;
  call: OptionSideMetrics;
  put: OptionSideMetrics;
}

const SQRT_2PI = Math.sqrt(2 * Math.PI);

/** Standard normal probability density function phi(x) */
export function normalPdf(x: number): number {
  return Math.exp(-0.5 * x * x) / SQRT_2PI;
}

/** Standard normal cumulative distribution function N(x) (Abramowitz & Stegun 7.1.26) */
export function normalCdf(x: number): number {
  if (!Number.isFinite(x)) {
    return x > 0 ? 1 : 0;
  }
  const sign = x < 0 ? -1 : 1;
  const absX = Math.abs(x) / Math.sqrt(2);

  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const p = 0.3275911;

  const t = 1.0 / (1.0 + p * absX);
  const y =
    1.0 -
    ((((a5 * t + a4) * t + a3) * t + a2) * t + a1) *
      t *
      Math.exp(-absX * absX);

  return 0.5 * (1.0 + sign * y);
}

export function calculateBlackScholes(
  inputs: BlackScholesInputs,
): BlackScholesResult {
  const S = Math.max(0.01, inputs.spot);
  const K = Math.max(0.01, inputs.strike);
  const T = Math.max(0, inputs.daysToExpiry) / 365;
  const sigma = Math.max(0.0001, inputs.volatilityPct / 100);
  const r = inputs.riskFreeRatePct / 100;
  const q = inputs.dividendYieldPct / 100;

  const callIntrinsic = Math.max(0, S - K);
  const putIntrinsic = Math.max(0, K - S);

  const pctDiff = Math.abs(S - K) / K;
  const callMoneyness: "ITM" | "ATM" | "OTM" =
    pctDiff <= 0.005 ? "ATM" : S > K ? "ITM" : "OTM";
  const putMoneyness: "ITM" | "ATM" | "OTM" =
    pctDiff <= 0.005 ? "ATM" : K > S ? "ITM" : "OTM";

  // Handle expiration boundary cleanly (T === 0)
  if (T <= 1e-8) {
    const callDelta = S > K ? 1 : S < K ? 0 : 0.5;
    const putDelta = S < K ? -1 : S > K ? 0 : -0.5;
    return {
      d1: 0,
      d2: 0,
      timeYears: 0,
      call: {
        price: callIntrinsic,
        contractValue: callIntrinsic * 100,
        intrinsicValue: callIntrinsic,
        timeValue: 0,
        breakeven: K + callIntrinsic,
        moneyness: callMoneyness,
        itmProbabilityPct: callDelta * 100,
        delta: callDelta,
        gamma: 0,
        thetaDaily: 0,
        thetaAnnual: 0,
        vega: 0,
        rho: 0,
      },
      put: {
        price: putIntrinsic,
        contractValue: putIntrinsic * 100,
        intrinsicValue: putIntrinsic,
        timeValue: 0,
        breakeven: Math.max(0, K - putIntrinsic),
        moneyness: putMoneyness,
        itmProbabilityPct: Math.abs(putDelta) * 100,
        delta: putDelta,
        gamma: 0,
        thetaDaily: 0,
        thetaAnnual: 0,
        vega: 0,
        rho: 0,
      },
    };
  }

  const sqrtT = Math.sqrt(T);
  const d1 =
    (Math.log(S / K) + (r - q + 0.5 * sigma * sigma) * T) / (sigma * sqrtT);
  const d2 = d1 - sigma * sqrtT;

  const discountR = Math.exp(-r * T);
  const discountQ = Math.exp(-q * T);

  const Nd1 = normalCdf(d1);
  const Nd2 = normalCdf(d2);
  const NminusD1 = normalCdf(-d1);
  const NminusD2 = normalCdf(-d2);
  const pdfD1 = normalPdf(d1);

  const callPrice = Math.max(0, S * discountQ * Nd1 - K * discountR * Nd2);
  const putPrice = Math.max(
    0,
    K * discountR * NminusD2 - S * discountQ * NminusD1,
  );

  const callDelta = discountQ * Nd1;
  const putDelta = -discountQ * NminusD1;

  // Shared Gamma and Vega for European Call & Put at same strike/expiry
  const gamma = (discountQ * pdfD1) / (S * sigma * sqrtT);
  const vegaPer1Pct = (S * discountQ * pdfD1 * sqrtT) / 100;

  // Annualized Theta
  const sharedDecayTerm = -(S * discountQ * pdfD1 * sigma) / (2 * sqrtT);
  const callThetaAnnual =
    sharedDecayTerm - r * K * discountR * Nd2 + q * S * discountQ * Nd1;
  const putThetaAnnual =
    sharedDecayTerm +
    r * K * discountR * NminusD2 -
    q * S * discountQ * NminusD1;

  // Rho per +1% rate shift
  const callRhoPer1Pct = (K * T * discountR * Nd2) / 100;
  const putRhoPer1Pct = (-K * T * discountR * NminusD2) / 100;

  return {
    d1,
    d2,
    timeYears: T,
    call: {
      price: callPrice,
      contractValue: callPrice * 100,
      intrinsicValue: callIntrinsic,
      timeValue: Math.max(0, callPrice - callIntrinsic),
      breakeven: K + callPrice,
      moneyness: callMoneyness,
      itmProbabilityPct: Nd2 * 100,
      delta: callDelta,
      gamma,
      thetaDaily: callThetaAnnual / 365,
      thetaAnnual: callThetaAnnual,
      vega: vegaPer1Pct,
      rho: callRhoPer1Pct,
    },
    put: {
      price: putPrice,
      contractValue: putPrice * 100,
      intrinsicValue: putIntrinsic,
      timeValue: Math.max(0, putPrice - putIntrinsic),
      breakeven: Math.max(0, K - putPrice),
      moneyness: putMoneyness,
      itmProbabilityPct: NminusD2 * 100,
      delta: putDelta,
      gamma,
      thetaDaily: putThetaAnnual / 365,
      thetaAnnual: putThetaAnnual,
      vega: vegaPer1Pct,
      rho: putRhoPer1Pct,
    },
  };
}

export function formatDollar(val: number, decimals = 2): string {
  const sign = val < 0 ? "-" : "";
  return `${sign}$${Math.abs(val).toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export function formatSigned(val: number, decimals = 3): string {
  const prefix = val > 0 ? "+" : val < 0 ? "-" : "";
  return `${prefix}${Math.abs(val).toFixed(decimals)}`;
}
