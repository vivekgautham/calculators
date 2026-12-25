import React from "react";
import {
  Paper,
  Box,
  Typography,
  TextField,
  InputAdornment,
  Slider,
  Stack,
  Chip,
  Grid,
  Tooltip,
} from "@mui/material";
import BoltIcon from "@mui/icons-material/Bolt";
import {
  SCENARIO_PRESETS,
  useBlackScholes,
} from "./BlackScholesContext";

export const Inputs: React.FC = () => {
  const { inputs, updateInput, applyPreset } = useBlackScholes();

  const strikeSliderMax = Math.max(500, Math.ceil(inputs.spot * 2));
  const spotSliderMax = Math.max(500, Math.ceil(inputs.strike * 2));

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
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        spacing={1.5}
        sx={{ mb: 2.5 }}
      >
        <Box>
          <Typography
            variant="h6"
            sx={{ fontWeight: 800, color: "#0f172a", fontSize: "17px" }}
          >
            Contract & Market Parameters
          </Typography>
          <Typography variant="body2" sx={{ color: "#64748b" }}>
            Slide spot price, strike, days to expiration, volatility, or rates
            to see option pricing and all 5 Greeks update live
          </Typography>
        </Box>
      </Stack>

      <Grid container spacing={3}>
        {/* 1. Underlying Spot Price */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <TextField
            fullWidth
            label="Underlying Spot Price (S)"
            type="number"
            size="small"
            value={inputs.spot || ""}
            onChange={(e) =>
              updateInput("spot", Math.max(0.5, parseFloat(e.target.value) || 0))
            }
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Typography sx={{ fontWeight: 700, color: "#64748b" }}>
                    $
                  </Typography>
                </InputAdornment>
              ),
            }}
          />
          <Box sx={{ px: 0.5, mt: 1 }}>
            <Slider
              size="small"
              value={Math.min(inputs.spot, spotSliderMax)}
              min={10}
              max={spotSliderMax}
              step={1}
              onChange={(_, val) => updateInput("spot", val as number)}
              sx={{ color: "#0284c7" }}
            />
          </Box>
        </Grid>

        {/* 2. Option Strike Price */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <TextField
            fullWidth
            label="Option Strike Price (K)"
            type="number"
            size="small"
            value={inputs.strike || ""}
            onChange={(e) =>
              updateInput(
                "strike",
                Math.max(0.5, parseFloat(e.target.value) || 0),
              )
            }
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Typography sx={{ fontWeight: 700, color: "#64748b" }}>
                    $
                  </Typography>
                </InputAdornment>
              ),
            }}
          />
          <Box sx={{ px: 0.5, mt: 1 }}>
            <Slider
              size="small"
              value={Math.min(inputs.strike, strikeSliderMax)}
              min={10}
              max={strikeSliderMax}
              step={1}
              onChange={(_, val) => updateInput("strike", val as number)}
              sx={{ color: "#6366f1" }}
            />
          </Box>
        </Grid>

        {/* 3. Days to Expiration */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <TextField
            fullWidth
            label="Time to Expiration (DTE)"
            type="number"
            size="small"
            value={inputs.daysToExpiry}
            onChange={(e) =>
              updateInput(
                "daysToExpiry",
                Math.max(0, parseInt(e.target.value, 10) || 0),
              )
            }
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <Typography
                    sx={{ fontWeight: 700, color: "#64748b", fontSize: "12px" }}
                  >
                    days
                  </Typography>
                </InputAdornment>
              ),
            }}
          />
          <Box sx={{ px: 0.5, mt: 1 }}>
            <Slider
              size="small"
              value={Math.min(inputs.daysToExpiry, 730)}
              min={0}
              max={730}
              step={1}
              onChange={(_, val) => updateInput("daysToExpiry", val as number)}
              sx={{ color: "#f59e0b" }}
            />
          </Box>
        </Grid>

        {/* 4. Implied Volatility */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <TextField
            fullWidth
            label="Implied Volatility (IV)"
            type="number"
            size="small"
            value={inputs.volatilityPct}
            onChange={(e) =>
              updateInput(
                "volatilityPct",
                Math.max(1, parseFloat(e.target.value) || 1),
              )
            }
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <Typography sx={{ fontWeight: 700, color: "#64748b" }}>
                    %
                  </Typography>
                </InputAdornment>
              ),
            }}
          />
          <Box sx={{ px: 0.5, mt: 1 }}>
            <Slider
              size="small"
              value={Math.min(inputs.volatilityPct, 150)}
              min={5}
              max={150}
              step={0.5}
              onChange={(_, val) => updateInput("volatilityPct", val as number)}
              sx={{ color: "#7c3aed" }}
            />
          </Box>
        </Grid>

        {/* 5. Risk-Free Interest Rate */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <TextField
            fullWidth
            label="Risk-Free Interest Rate (r)"
            type="number"
            size="small"
            value={inputs.riskFreeRatePct}
            onChange={(e) =>
              updateInput("riskFreeRatePct", parseFloat(e.target.value) || 0)
            }
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <Typography sx={{ fontWeight: 700, color: "#64748b" }}>
                    %
                  </Typography>
                </InputAdornment>
              ),
            }}
          />
          <Box sx={{ px: 0.5, mt: 1 }}>
            <Slider
              size="small"
              value={Math.min(Math.max(inputs.riskFreeRatePct, 0), 15)}
              min={0}
              max={15}
              step={0.25}
              onChange={(_, val) =>
                updateInput("riskFreeRatePct", val as number)
              }
              sx={{ color: "#0f766e" }}
            />
          </Box>
        </Grid>

        {/* 6. Dividend Yield */}
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <TextField
            fullWidth
            label="Annual Dividend Yield (q)"
            type="number"
            size="small"
            value={inputs.dividendYieldPct}
            onChange={(e) =>
              updateInput(
                "dividendYieldPct",
                Math.max(0, parseFloat(e.target.value) || 0),
              )
            }
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <Typography sx={{ fontWeight: 700, color: "#64748b" }}>
                    %
                  </Typography>
                </InputAdornment>
              ),
            }}
          />
          <Box sx={{ px: 0.5, mt: 1 }}>
            <Slider
              size="small"
              value={Math.min(inputs.dividendYieldPct, 10)}
              min={0}
              max={10}
              step={0.1}
              onChange={(_, val) =>
                updateInput("dividendYieldPct", val as number)
              }
              sx={{ color: "#10b981" }}
            />
          </Box>
        </Grid>
      </Grid>

      {/* Scenario Presets Row */}
      <Box
        sx={{
          mt: 2,
          pt: 2,
          borderTop: "1px solid #f1f5f9",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: 1,
        }}
      >
        <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mr: 1 }}>
          <BoltIcon sx={{ fontSize: 16, color: "#f59e0b" }} />
          <Typography
            variant="caption"
            sx={{
              fontWeight: 700,
              color: "#475569",
              textTransform: "uppercase",
            }}
          >
            Quick Scenarios:
          </Typography>
        </Stack>

        {SCENARIO_PRESETS.map((preset) => {
          const isMatch =
            inputs.spot === preset.inputs.spot &&
            inputs.strike === preset.inputs.strike &&
            inputs.daysToExpiry === preset.inputs.daysToExpiry &&
            inputs.volatilityPct === preset.inputs.volatilityPct;
          return (
            <Tooltip key={preset.label} title={preset.subtitle} arrow>
              <Chip
                label={preset.label}
                size="small"
                onClick={() => applyPreset(preset)}
                sx={{
                  fontWeight: 600,
                  fontSize: "12px",
                  cursor: "pointer",
                  bgcolor: isMatch ? `${preset.color}20` : "#f8fafc",
                  borderColor: isMatch ? preset.color : "#cbd5e1",
                  color: isMatch ? preset.color : "#334155",
                  borderWidth: "1px",
                  borderStyle: "solid",
                  "&:hover": {
                    bgcolor: `${preset.color}15`,
                    borderColor: preset.color,
                  },
                }}
              />
            </Tooltip>
          );
        })}
      </Box>
    </Paper>
  );
};

export default Inputs;
