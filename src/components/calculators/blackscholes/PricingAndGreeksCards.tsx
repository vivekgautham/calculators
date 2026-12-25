import React from "react";
import {
  Grid,
  Paper,
  Box,
  Typography,
  Stack,
  Chip,
  Tooltip,
  Divider,
} from "@mui/material";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import TrendingDownIcon from "@mui/icons-material/TrendingDown";
import { useBlackScholes } from "./BlackScholesContext";
import { formatDollar, formatSigned } from "./calculations";

interface GreekCardDef {
  symbol: string;
  name: string;
  analogy: string;
  tooltip: string;
  callVal: string;
  putVal: string;
  unit: string;
  accent: string;
  bg: string;
  border: string;
}

export const PricingAndGreeksCards: React.FC = () => {
  const { inputs, result } = useBlackScholes();
  const { call, put } = result;

  const greekCards: GreekCardDef[] = [
    {
      symbol: "Δ",
      name: "Delta",
      analogy: "Speedometer",
      tooltip:
        "Option price change per +$1.00 move in the underlying stock. Also approximates probability of expiring in-the-money.",
      callVal: formatSigned(call.delta, 3),
      putVal: formatSigned(put.delta, 3),
      unit: "per +$1 stock move",
      accent: "#0284c7",
      bg: "#f0f9ff",
      border: "#bae6fd",
    },
    {
      symbol: "Γ",
      name: "Gamma",
      analogy: "Accelerator",
      tooltip:
        "How much Delta itself changes per +$1.00 move in the underlying stock. Highest near the strike as expiration approaches.",
      callVal: formatSigned(call.gamma, 4),
      putVal: formatSigned(put.gamma, 4),
      unit: "Δ shift per +$1 move",
      accent: "#6d28d9",
      bg: "#f5f3ff",
      border: "#ddd6fe",
    },
    {
      symbol: "Θ",
      name: "Theta (Daily)",
      analogy: "Melting Ice Cube",
      tooltip:
        "Option value lost per calendar day from time decay alone (Annual Theta ÷ 365), assuming spot and volatility stay flat.",
      callVal: formatDollar(call.thetaDaily, 3),
      putVal: formatDollar(put.thetaDaily, 3),
      unit: "per day elapsed",
      accent: "#dc2626",
      bg: "#fef2f2",
      border: "#fecaca",
    },
    {
      symbol: "ν",
      name: "Vega",
      analogy: "Storm Surge",
      tooltip:
        "Option price change for every +1 percentage point increase in Implied Volatility (IV). Higher uncertainty lifts both Calls and Puts.",
      callVal: `+${formatDollar(call.vega, 3)}`,
      putVal: `+${formatDollar(put.vega, 3)}`,
      unit: "per +1% IV shift",
      accent: "#d97706",
      bg: "#fffbeb",
      border: "#fde68a",
    },
    {
      symbol: "ρ",
      name: "Rho",
      analogy: "Rate Wind",
      tooltip:
        "Option price change per +1.00% shift in risk-free interest rates. Positive for Calls, negative for Puts; strongest on long-dated LEAPS.",
      callVal:
        call.rho >= 0
          ? `+${formatDollar(call.rho, 3)}`
          : formatDollar(call.rho, 3),
      putVal: formatDollar(put.rho, 3),
      unit: "per +1% rate shift",
      accent: "#0f766e",
      bg: "#f0fdfa",
      border: "#99f6e4",
    },
  ];

  const getMoneynessBadgeColor = (m: "ITM" | "ATM" | "OTM") => {
    if (m === "ITM") return { bg: "#dcfce7", text: "#166534", border: "#86efac" };
    if (m === "ATM") return { bg: "#fef9c3", text: "#854d0e", border: "#fde047" };
    return { bg: "#f1f5f9", text: "#475569", border: "#cbd5e1" };
  };

  const callBadge = getMoneynessBadgeColor(call.moneyness);
  const putBadge = getMoneynessBadgeColor(put.moneyness);

  return (
    <Stack spacing={2.5}>
      {/* Top Row: Theoretical Call & Put Valuation Cards */}
      <Grid container spacing={2.5}>
        {/* Call Option Valuation */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper
            elevation={1}
            sx={{
              p: 2.5,
              borderRadius: 2.5,
              bgcolor: "#f0fdf4",
              border: "1px solid #bbf7d0",
            }}
          >
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              sx={{ mb: 1.5 }}
            >
              <Stack direction="row" spacing={1} alignItems="center">
                <TrendingUpIcon sx={{ color: "#16a34a", fontSize: 22 }} />
                <Typography
                  variant="subtitle1"
                  sx={{ fontWeight: 800, color: "#14532d" }}
                >
                  Call Option (${inputs.strike} Strike)
                </Typography>
              </Stack>
              <Chip
                label={`${call.moneyness} · ${call.itmProbabilityPct.toFixed(1)}% ITM Odds`}
                size="small"
                sx={{
                  fontWeight: 700,
                  fontSize: "11px",
                  bgcolor: callBadge.bg,
                  color: callBadge.text,
                  border: `1px solid ${callBadge.border}`,
                }}
              />
            </Stack>

            <Stack
              direction={{ xs: "column", sm: "row" }}
              justifyContent="space-between"
              alignItems={{ xs: "flex-start", sm: "baseline" }}
              spacing={1}
            >
              <Box>
                <Typography
                  variant="h3"
                  sx={{
                    fontWeight: 800,
                    color: "#14532d",
                    letterSpacing: "-0.8px",
                  }}
                >
                  {formatDollar(call.price, 2)}
                </Typography>
                <Typography
                  variant="caption"
                  sx={{ fontWeight: 700, color: "#15803d" }}
                >
                  per share ({formatDollar(call.contractValue, 2)} per 100-share
                  contract)
                </Typography>
              </Box>

              <Stack spacing={0.4} sx={{ textAlign: { xs: "left", sm: "right" } }}>
                <Typography variant="body2" sx={{ color: "#166534", fontSize: "12.5px" }}>
                  Intrinsic: <strong>{formatDollar(call.intrinsicValue)}</strong>{" "}
                  · Time Value: <strong>{formatDollar(call.timeValue)}</strong>
                </Typography>
                <Typography variant="body2" sx={{ color: "#166534", fontSize: "12.5px" }}>
                  Expiry Breakeven:{" "}
                  <strong>{formatDollar(call.breakeven)}</strong>
                </Typography>
              </Stack>
            </Stack>
          </Paper>
        </Grid>

        {/* Put Option Valuation */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper
            elevation={1}
            sx={{
              p: 2.5,
              borderRadius: 2.5,
              bgcolor: "#fff1f2",
              border: "1px solid #fecdd3",
            }}
          >
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              sx={{ mb: 1.5 }}
            >
              <Stack direction="row" spacing={1} alignItems="center">
                <TrendingDownIcon sx={{ color: "#e11d48", fontSize: 22 }} />
                <Typography
                  variant="subtitle1"
                  sx={{ fontWeight: 800, color: "#881337" }}
                >
                  Put Option (${inputs.strike} Strike)
                </Typography>
              </Stack>
              <Chip
                label={`${put.moneyness} · ${put.itmProbabilityPct.toFixed(1)}% ITM Odds`}
                size="small"
                sx={{
                  fontWeight: 700,
                  fontSize: "11px",
                  bgcolor: putBadge.bg,
                  color: putBadge.text,
                  border: `1px solid ${putBadge.border}`,
                }}
              />
            </Stack>

            <Stack
              direction={{ xs: "column", sm: "row" }}
              justifyContent="space-between"
              alignItems={{ xs: "flex-start", sm: "baseline" }}
              spacing={1}
            >
              <Box>
                <Typography
                  variant="h3"
                  sx={{
                    fontWeight: 800,
                    color: "#881337",
                    letterSpacing: "-0.8px",
                  }}
                >
                  {formatDollar(put.price, 2)}
                </Typography>
                <Typography
                  variant="caption"
                  sx={{ fontWeight: 700, color: "#be123c" }}
                >
                  per share ({formatDollar(put.contractValue, 2)} per 100-share
                  contract)
                </Typography>
              </Box>

              <Stack spacing={0.4} sx={{ textAlign: { xs: "left", sm: "right" } }}>
                <Typography variant="body2" sx={{ color: "#9f1239", fontSize: "12.5px" }}>
                  Intrinsic: <strong>{formatDollar(put.intrinsicValue)}</strong>{" "}
                  · Time Value: <strong>{formatDollar(put.timeValue)}</strong>
                </Typography>
                <Typography variant="body2" sx={{ color: "#9f1239", fontSize: "12.5px" }}>
                  Expiry Breakeven:{" "}
                  <strong>{formatDollar(put.breakeven)}</strong>
                </Typography>
              </Stack>
            </Stack>
          </Paper>
        </Grid>
      </Grid>

      {/* Bottom Row: 5 Greeks Dashboard Gauges */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, 1fr)",
            md: "repeat(3, 1fr)",
            lg: "repeat(5, 1fr)",
          },
          gap: 2,
        }}
      >
        {greekCards.map((g) => (
          <Paper
            key={g.name}
            elevation={0}
            sx={{
              p: 2,
              borderRadius: 2.5,
              bgcolor: g.bg,
              border: `1px solid ${g.border}`,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <Box>
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                sx={{ mb: 0.5 }}
              >
                <Stack direction="row" spacing={0.8} alignItems="center">
                  <Box
                    sx={{
                      width: 26,
                      height: 26,
                      borderRadius: "7px",
                      bgcolor: "#ffffff",
                      border: `1px solid ${g.border}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: 800,
                      color: g.accent,
                      fontSize: "14px",
                    }}
                  >
                    {g.symbol}
                  </Box>
                  <Typography
                    variant="subtitle2"
                    sx={{ fontWeight: 800, color: "#0f172a", fontSize: "13.5px" }}
                  >
                    {g.name}
                  </Typography>
                </Stack>

                <Tooltip title={g.tooltip} arrow>
                  <InfoOutlinedIcon
                    sx={{ fontSize: 16, color: g.accent, cursor: "help" }}
                  />
                </Tooltip>
              </Stack>

              <Typography
                variant="caption"
                sx={{
                  display: "block",
                  color: g.accent,
                  fontWeight: 700,
                  fontSize: "11px",
                  mb: 1.5,
                }}
              >
                Analogy: {g.analogy}
              </Typography>

              <Stack spacing={0.8}>
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                >
                  <Typography
                    variant="caption"
                    sx={{ fontWeight: 700, color: "#15803d" }}
                  >
                    CALL
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{
                      fontWeight: 800,
                      color: "#0f172a",
                      fontFamily: "monospace",
                    }}
                  >
                    {g.callVal}
                  </Typography>
                </Stack>

                <Divider sx={{ borderColor: g.border }} />

                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                >
                  <Typography
                    variant="caption"
                    sx={{ fontWeight: 700, color: "#be123c" }}
                  >
                    PUT
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{
                      fontWeight: 800,
                      color: "#0f172a",
                      fontFamily: "monospace",
                    }}
                  >
                    {g.putVal}
                  </Typography>
                </Stack>
              </Stack>
            </Box>

            <Typography
              variant="caption"
              sx={{
                color: "#475569",
                display: "block",
                mt: 1.5,
                fontSize: "10.5px",
                fontWeight: 600,
              }}
            >
              Sensitivity {g.unit}
            </Typography>
          </Paper>
        ))}
      </Box>
    </Stack>
  );
};

export default PricingAndGreeksCards;
