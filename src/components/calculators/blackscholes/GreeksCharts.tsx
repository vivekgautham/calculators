import React, { useMemo, useState } from "react";
import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
import {
  Paper,
  Box,
  Typography,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import { useBlackScholes } from "./BlackScholesContext";
import {
  calculateBlackScholes,
  formatDollar,
  formatSigned,
} from "./calculations";

type ChartView = "payoff" | "greeks" | "decay";
type GreekMetric = "delta" | "gamma" | "thetaDaily" | "vega" | "rho";

const GREEK_LABELS: Record<GreekMetric, { title: string; yAxis: string }> = {
  delta: {
    title: "Delta (Δ) Across Spot Prices",
    yAxis: "Delta (Δ per +$1 Spot Move)",
  },
  gamma: {
    title: "Gamma (Γ) Curvature Near Strike",
    yAxis: "Gamma (Δ Change per +$1 Move)",
  },
  thetaDaily: {
    title: "Daily Theta (Θ) Time Decay Profile",
    yAxis: "Daily Theta ($/day)",
  },
  vega: {
    title: "Vega (ν) Volatility Sensitivity",
    yAxis: "Vega ($ per +1% IV)",
  },
  rho: {
    title: "Rho (ρ) Interest Rate Sensitivity",
    yAxis: "Rho ($ per +1% Rate)",
  },
};

export const GreeksCharts: React.FC = () => {
  const { inputs, result } = useBlackScholes();
  const [view, setView] = useState<ChartView>("payoff");
  const [optionSide, setOptionSide] = useState<"call" | "put">("call");
  const [selectedGreek, setSelectedGreek] = useState<GreekMetric>("delta");

  // Generate 81-point Spot grid spanning [0.65 * center, 1.35 * center]
  const spotSeriesData = useMemo(() => {
    const center = inputs.strike;
    const minSpot = Math.max(1, center * 0.65);
    const maxSpot = center * 1.35;
    const steps = 80;
    const stepSize = (maxSpot - minSpot) / steps;

    const callToday: [number, number][] = [];
    const callExpiry: [number, number][] = [];
    const putToday: [number, number][] = [];
    const putExpiry: [number, number][] = [];

    const callGreekPoints: Record<GreekMetric, [number, number][]> = {
      delta: [],
      gamma: [],
      thetaDaily: [],
      vega: [],
      rho: [],
    };
    const putGreekPoints: Record<GreekMetric, [number, number][]> = {
      delta: [],
      gamma: [],
      thetaDaily: [],
      vega: [],
      rho: [],
    };

    for (let i = 0; i <= steps; i++) {
      const s = Number((minSpot + i * stepSize).toFixed(2));
      const res = calculateBlackScholes({ ...inputs, spot: s });

      callToday.push([s, Number(res.call.price.toFixed(4))]);
      callExpiry.push([s, Number(Math.max(0, s - inputs.strike).toFixed(4))]);
      putToday.push([s, Number(res.put.price.toFixed(4))]);
      putExpiry.push([s, Number(Math.max(0, inputs.strike - s).toFixed(4))]);

      callGreekPoints.delta.push([s, Number(res.call.delta.toFixed(4))]);
      callGreekPoints.gamma.push([s, Number(res.call.gamma.toFixed(5))]);
      callGreekPoints.thetaDaily.push([
        s,
        Number(res.call.thetaDaily.toFixed(4)),
      ]);
      callGreekPoints.vega.push([s, Number(res.call.vega.toFixed(4))]);
      callGreekPoints.rho.push([s, Number(res.call.rho.toFixed(4))]);

      putGreekPoints.delta.push([s, Number(res.put.delta.toFixed(4))]);
      putGreekPoints.gamma.push([s, Number(res.put.gamma.toFixed(5))]);
      putGreekPoints.thetaDaily.push([
        s,
        Number(res.put.thetaDaily.toFixed(4)),
      ]);
      putGreekPoints.vega.push([s, Number(res.put.vega.toFixed(4))]);
      putGreekPoints.rho.push([s, Number(res.put.rho.toFixed(4))]);
    }

    return {
      callToday,
      callExpiry,
      putToday,
      putExpiry,
      callGreekPoints,
      putGreekPoints,
    };
  }, [inputs]);

  // Generate Theta Time-Decay Waterfall from max(90, current DTE) -> 0 days left
  const decaySeriesData = useMemo(() => {
    const startDays = Math.max(60, inputs.daysToExpiry);
    const callDecay: [number, number][] = [];
    const putDecay: [number, number][] = [];
    const steps = Math.min(startDays, 90);

    for (let i = 0; i <= steps; i++) {
      const dte = Number((startDays * (1 - i / steps)).toFixed(1));
      const res = calculateBlackScholes({ ...inputs, daysToExpiry: dte });
      // Plot X from left (most days remaining) to right (0 days / expiration)
      callDecay.push([dte, Number(res.call.price.toFixed(4))]);
      putDecay.push([dte, Number(res.put.price.toFixed(4))]);
    }

    return { startDays, callDecay, putDecay };
  }, [inputs]);

  const chartOptions: Highcharts.Options = useMemo(() => {
    const baseStyle = {
      fontFamily:
        '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    };

    if (view === "payoff") {
      const isCall = optionSide === "call";
      return {
        chart: {
          type: "spline",
          height: 430,
          backgroundColor: "transparent",
          style: baseStyle,
        },
        title: { text: undefined },
        credits: { enabled: false },
        xAxis: {
          title: {
            text: "Underlying Stock Price ($)",
            style: { color: "#475569", fontWeight: "700" },
          },
          gridLineWidth: 1,
          gridLineColor: "#f1f5f9",
          plotLines: [
            {
              value: inputs.spot,
              color: "#0284c7",
              width: 2,
              dashStyle: "Solid",
              zIndex: 4,
              label: {
                text: `Spot: $${inputs.spot}`,
                style: {
                  color: "#0284c7",
                  fontWeight: "700",
                  fontSize: "11px",
                },
              },
            },
            {
              value: inputs.strike,
              color: "#64748b",
              width: 1.5,
              dashStyle: "Dash",
              zIndex: 3,
              label: {
                text: `Strike: $${inputs.strike}`,
                style: {
                  color: "#475569",
                  fontWeight: "600",
                  fontSize: "11px",
                },
              },
            },
          ],
        },
        yAxis: {
          title: {
            text: "Option Value per Share ($)",
            style: { color: "#475569", fontWeight: "700" },
          },
          gridLineColor: "#f1f5f9",
          min: 0,
        },
        tooltip: {
          shared: true,
          valuePrefix: "$",
          valueDecimals: 2,
        },
        legend: {
          enabled: true,
          itemStyle: { fontWeight: "600", color: "#334155" },
        },
        series: [
          {
            type: "spline",
            name: isCall
              ? `Call Value Today (${inputs.daysToExpiry}d left)`
              : `Put Value Today (${inputs.daysToExpiry}d left)`,
            data: isCall
              ? spotSeriesData.callToday
              : spotSeriesData.putToday,
            color: isCall ? "#16a34a" : "#e11d48",
            lineWidth: 3,
            marker: { enabled: false },
          },
          {
            type: "line",
            name: "Intrinsic Value at Expiration (0d)",
            data: isCall
              ? spotSeriesData.callExpiry
              : spotSeriesData.putExpiry,
            color: "#94a3b8",
            dashStyle: "ShortDash",
            lineWidth: 2,
            marker: { enabled: false },
          },
        ],
      };
    }

    if (view === "greeks") {
      const meta = GREEK_LABELS[selectedGreek];
      const sameForCallAndPut =
        selectedGreek === "gamma" || selectedGreek === "vega";

      const series: Highcharts.SeriesOptionsType[] = sameForCallAndPut
        ? [
            {
              type: "spline",
              name: `Call & Put ${selectedGreek === "gamma" ? "Gamma (Γ)" : "Vega (ν)"}`,
              data: spotSeriesData.callGreekPoints[selectedGreek],
              color: selectedGreek === "gamma" ? "#7c3aed" : "#d97706",
              lineWidth: 3,
              marker: { enabled: false },
            },
          ]
        : [
            {
              type: "spline",
              name: "Call Option",
              data: spotSeriesData.callGreekPoints[selectedGreek],
              color: "#16a34a",
              lineWidth: 3,
              marker: { enabled: false },
            },
            {
              type: "spline",
              name: "Put Option",
              data: spotSeriesData.putGreekPoints[selectedGreek],
              color: "#e11d48",
              lineWidth: 2.5,
              dashStyle: "ShortDash",
              marker: { enabled: false },
            },
          ];

      return {
        chart: {
          type: "spline",
          height: 430,
          backgroundColor: "transparent",
          style: baseStyle,
        },
        title: { text: undefined },
        credits: { enabled: false },
        xAxis: {
          title: {
            text: "Underlying Stock Price ($)",
            style: { color: "#475569", fontWeight: "700" },
          },
          gridLineWidth: 1,
          gridLineColor: "#f1f5f9",
          plotLines: [
            {
              value: inputs.spot,
              color: "#0284c7",
              width: 2,
              zIndex: 4,
              label: {
                text: `Spot: $${inputs.spot}`,
                style: {
                  color: "#0284c7",
                  fontWeight: "700",
                  fontSize: "11px",
                },
              },
            },
            {
              value: inputs.strike,
              color: "#94a3b8",
              width: 1.5,
              dashStyle: "Dash",
              zIndex: 3,
              label: {
                text: `Strike: $${inputs.strike}`,
                style: {
                  color: "#64748b",
                  fontWeight: "600",
                  fontSize: "11px",
                },
              },
            },
          ],
        },
        yAxis: {
          title: {
            text: meta.yAxis,
            style: { color: "#475569", fontWeight: "700" },
          },
          gridLineColor: "#f1f5f9",
        },
        tooltip: {
          shared: true,
          valueDecimals: selectedGreek === "gamma" ? 4 : 3,
        },
        legend: {
          enabled: true,
          itemStyle: { fontWeight: "600", color: "#334155" },
        },
        series,
      };
    }

    // view === "decay" (Theta Waterfall)
    return {
      chart: {
        type: "spline",
        height: 430,
        backgroundColor: "transparent",
        style: baseStyle,
      },
      title: { text: undefined },
      credits: { enabled: false },
      xAxis: {
        reversed: true,
        min: 0,
        max: decaySeriesData.startDays,
        title: {
          text: "Days Remaining Until Expiration (Countdown → 0)",
          style: { color: "#475569", fontWeight: "700" },
        },
        gridLineWidth: 1,
        gridLineColor: "#f1f5f9",
        plotLines: [
          {
            value: inputs.daysToExpiry,
            color: "#0284c7",
            width: 2,
            zIndex: 4,
            label: {
              text: `Today: ${inputs.daysToExpiry}d left`,
              style: {
                color: "#0284c7",
                fontWeight: "700",
                fontSize: "11px",
              },
            },
          },
          {
            value: 30,
            color: "#f59e0b",
            width: 1.5,
            dashStyle: "Dash",
            zIndex: 3,
            label: {
              text: "30-Day Theta Waterfall Zone",
              style: {
                color: "#b45309",
                fontWeight: "700",
                fontSize: "11px",
              },
            },
          },
        ],
      },
      yAxis: {
        title: {
          text: "Option Price per Share ($)",
          style: { color: "#475569", fontWeight: "700" },
        },
        gridLineColor: "#f1f5f9",
        min: 0,
      },
      tooltip: {
        shared: true,
        headerFormat: "<b>{point.key} Days Left</b><br/>",
        valuePrefix: "$",
        valueDecimals: 2,
      },
      legend: {
        enabled: true,
        itemStyle: { fontWeight: "600", color: "#334155" },
      },
      series: [
        {
          type: "spline",
          name: "Call Option Decay Curve",
          data: decaySeriesData.callDecay,
          color: "#16a34a",
          lineWidth: 3,
          marker: { enabled: false },
        },
        {
          type: "spline",
          name: "Put Option Decay Curve",
          data: decaySeriesData.putDecay,
          color: "#e11d48",
          lineWidth: 2.5,
          dashStyle: "ShortDash",
          marker: { enabled: false },
        },
      ],
    };
  }, [
    view,
    optionSide,
    selectedGreek,
    inputs,
    spotSeriesData,
    decaySeriesData,
  ]);

  return (
    <Paper
      elevation={2}
      sx={{
        p: 3,
        borderRadius: 2.5,
        bgcolor: "#ffffff",
        border: "1px solid #e2e8f0",
      }}
    >
      {/* Top Tabs & Sub-Controls */}
      <Stack
        direction={{ xs: "column", md: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", md: "center" }}
        spacing={2}
        sx={{ mb: 2, borderBottom: "1px solid #f1f5f9", pb: 1.5 }}
      >
        <Tabs
          value={view}
          onChange={(_, val) => setView(val)}
          sx={{
            minHeight: 38,
            "& .MuiTab-root": {
              textTransform: "none",
              fontWeight: 700,
              fontSize: "13px",
              minHeight: 38,
            },
          }}
        >
          <Tab value="payoff" label="1. Price & Expiry Curve" />
          <Tab value="greeks" label="2. Greek Sensitivity Curves" />
          <Tab value="decay" label="3. Theta Time-Decay Waterfall" />
        </Tabs>

        {view === "payoff" && (
          <ToggleButtonGroup
            size="small"
            exclusive
            value={optionSide}
            onChange={(_, val) => val && setOptionSide(val)}
          >
            <ToggleButton
              value="call"
              sx={{ textTransform: "none", fontWeight: 700, px: 2 }}
            >
              Call Curve
            </ToggleButton>
            <ToggleButton
              value="put"
              sx={{ textTransform: "none", fontWeight: 700, px: 2 }}
            >
              Put Curve
            </ToggleButton>
          </ToggleButtonGroup>
        )}

        {view === "greeks" && (
          <ToggleButtonGroup
            size="small"
            exclusive
            value={selectedGreek}
            onChange={(_, val) => val && setSelectedGreek(val)}
          >
            <ToggleButton
              value="delta"
              sx={{ textTransform: "none", fontWeight: 700 }}
            >
              Delta (Δ)
            </ToggleButton>
            <ToggleButton
              value="gamma"
              sx={{ textTransform: "none", fontWeight: 700 }}
            >
              Gamma (Γ)
            </ToggleButton>
            <ToggleButton
              value="thetaDaily"
              sx={{ textTransform: "none", fontWeight: 700 }}
            >
              Theta (Θ)
            </ToggleButton>
            <ToggleButton
              value="vega"
              sx={{ textTransform: "none", fontWeight: 700 }}
            >
              Vega (ν)
            </ToggleButton>
            <ToggleButton
              value="rho"
              sx={{ textTransform: "none", fontWeight: 700 }}
            >
              Rho (ρ)
            </ToggleButton>
          </ToggleButtonGroup>
        )}
      </Stack>

      <Box sx={{ width: "100%", my: 1 }}>
        <HighchartsReact highcharts={Highcharts} options={chartOptions} />
      </Box>

      {/* Side-by-Side Call vs. Put Full Summary Table */}
      <Box sx={{ mt: 3, pt: 2, borderTop: "1px solid #f1f5f9" }}>
        <Typography
          variant="subtitle2"
          sx={{
            fontWeight: 800,
            color: "#1e293b",
            mb: 1.5,
            textTransform: "uppercase",
            fontSize: "12px",
            letterSpacing: "0.5px",
          }}
        >
          Black-Scholes-Merton Full Parameter Matrix (d₁ ={" "}
          {result.d1.toFixed(4)}, d₂ = {result.d2.toFixed(4)})
        </Typography>

        <TableContainer
          component={Box}
          sx={{
            borderRadius: 1.5,
            border: "1px solid #e2e8f0",
            overflow: "hidden",
          }}
        >
          <Table size="small">
            <TableHead sx={{ bgcolor: "#f8fafc" }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>
                  Metric / Greek
                </TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#15803d" }}>
                  Call Option
                </TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#be123c" }}>
                  Put Option
                </TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>
                  Plain-English Interpretation
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>
                  Theoretical Price
                </TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#15803d" }}>
                  {formatDollar(result.call.price)} (
                  {formatDollar(result.call.contractValue)} / contract)
                </TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#be123c" }}>
                  {formatDollar(result.put.price)} (
                  {formatDollar(result.put.contractValue)} / contract)
                </TableCell>
                <TableCell sx={{ color: "#64748b", fontSize: "12px" }}>
                  Intrinsic Value + Extrinsic Time Value
                </TableCell>
              </TableRow>

              <TableRow sx={{ bgcolor: "#f8fafc" }}>
                <TableCell sx={{ fontWeight: 700 }}>Delta (Δ)</TableCell>
                <TableCell sx={{ fontFamily: "monospace", fontWeight: 600 }}>
                  {formatSigned(result.call.delta, 4)}
                </TableCell>
                <TableCell sx={{ fontFamily: "monospace", fontWeight: 600 }}>
                  {formatSigned(result.put.delta, 4)}
                </TableCell>
                <TableCell sx={{ color: "#64748b", fontSize: "12px" }}>
                  Price change per +$1.00 move in underlying stock
                </TableCell>
              </TableRow>

              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Gamma (Γ)</TableCell>
                <TableCell sx={{ fontFamily: "monospace", fontWeight: 600 }}>
                  {formatSigned(result.call.gamma, 5)}
                </TableCell>
                <TableCell sx={{ fontFamily: "monospace", fontWeight: 600 }}>
                  {formatSigned(result.put.gamma, 5)}
                </TableCell>
                <TableCell sx={{ color: "#64748b", fontSize: "12px" }}>
                  Acceleration of Delta per +$1.00 stock move
                </TableCell>
              </TableRow>

              <TableRow sx={{ bgcolor: "#f8fafc" }}>
                <TableCell sx={{ fontWeight: 700 }}>
                  Theta (Θ / Calendar Day)
                </TableCell>
                <TableCell sx={{ fontFamily: "monospace", fontWeight: 600 }}>
                  {formatDollar(result.call.thetaDaily, 4)}
                </TableCell>
                <TableCell sx={{ fontFamily: "monospace", fontWeight: 600 }}>
                  {formatDollar(result.put.thetaDaily, 4)}
                </TableCell>
                <TableCell sx={{ color: "#64748b", fontSize: "12px" }}>
                  Daily time-value decay from 1 day passing
                </TableCell>
              </TableRow>

              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Vega (ν / +1% IV)</TableCell>
                <TableCell sx={{ fontFamily: "monospace", fontWeight: 600 }}>
                  +{formatDollar(result.call.vega, 4)}
                </TableCell>
                <TableCell sx={{ fontFamily: "monospace", fontWeight: 600 }}>
                  +{formatDollar(result.put.vega, 4)}
                </TableCell>
                <TableCell sx={{ color: "#64748b", fontSize: "12px" }}>
                  Price gain per +1 percentage point rise in IV
                </TableCell>
              </TableRow>

              <TableRow sx={{ bgcolor: "#f8fafc" }}>
                <TableCell sx={{ fontWeight: 700 }}>
                  Rho (ρ / +1% Rate)
                </TableCell>
                <TableCell sx={{ fontFamily: "monospace", fontWeight: 600 }}>
                  {result.call.rho >= 0
                    ? `+${formatDollar(result.call.rho, 4)}`
                    : formatDollar(result.call.rho, 4)}
                </TableCell>
                <TableCell sx={{ fontFamily: "monospace", fontWeight: 600 }}>
                  {formatDollar(result.put.rho, 4)}
                </TableCell>
                <TableCell sx={{ color: "#64748b", fontSize: "12px" }}>
                  Price change per +1.00% move in risk-free interest rate
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </Paper>
  );
};

export default GreeksCharts;
