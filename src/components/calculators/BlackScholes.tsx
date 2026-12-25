import React from "react";
import { Header } from "semantic-ui-react";
import { Box, Stack, Chip } from "@mui/material";
import { CALCULATORS_AND_SIMULATORS, getTagStyles } from "../../config";
import { PanelProps } from "../../types";
import { BlackScholesProvider } from "./blackscholes/BlackScholesContext";
import Inputs from "./blackscholes/Inputs";
import PricingAndGreeksCards from "./blackscholes/PricingAndGreeksCards";
import GreeksCharts from "./blackscholes/GreeksCharts";

const BlackScholes: React.FunctionComponent<PanelProps> = (props) => {
  const calculatorMeta = CALCULATORS_AND_SIMULATORS.find(
    (item: { name: string; value: string }) =>
      item.name === props.name || item.value === "blackscholes",
  );

  return (
    <BlackScholesProvider>
      <Box
        sx={{
          width: "100%",
          p: 3,
          height: "100vh",
          overflowY: "auto",
          textAlign: "left",
          bgcolor: "#f8fafc",
        }}
      >
        <Stack
          direction="row"
          spacing={1.5}
          alignItems="center"
          sx={{ flexWrap: "wrap", mb: 1 }}
        >
          <Header as="h2" textAlign="left" style={{ margin: 0 }}>
            {props.name || "Black-Scholes Options & Greeks Simulator"}
          </Header>
          {calculatorMeta?.tags.map((tag: string) => {
            const styles = getTagStyles(tag);
            return (
              <Chip
                key={tag}
                label={tag}
                size="small"
                variant="outlined"
                sx={{
                  fontWeight: "bold",
                  backgroundColor: styles.backgroundColor,
                  color: styles.color,
                  borderColor: styles.borderColor,
                }}
              />
            );
          })}
        </Stack>

        <Header
          as="h5"
          textAlign="left"
          style={{ marginTop: 8, color: "#64748b", fontWeight: 400 }}
        >
          {calculatorMeta?.description ||
            "Price European Call and Put options with the Black-Scholes-Merton model and visualize Delta, Gamma, Theta, Vega, and Rho sensitivities across spot price, volatility, and time decay."}
        </Header>

        <Stack spacing={3} sx={{ mt: 3, pb: 6 }}>
          <Inputs />
          <PricingAndGreeksCards />
          <GreeksCharts />
        </Stack>
      </Box>
    </BlackScholesProvider>
  );
};

export default BlackScholes;
