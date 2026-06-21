import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { useColors } from "@/hooks/useColors";

interface BarData {
  label: string;
  income: number;
  expense: number;
}

interface BarChartProps {
  data: BarData[];
  height?: number;
}

export function BarChart({ data, height = 140 }: BarChartProps) {
  const colors = useColors();

  const maxVal = Math.max(...data.map((d) => Math.max(d.income, d.expense)), 1);

  return (
    <View style={styles.container}>
      <View style={[styles.chart, { height }]}>
        {data.map((bar, i) => {
          const incomeH = (bar.income / maxVal) * (height - 20);
          const expenseH = (bar.expense / maxVal) * (height - 20);
          return (
            <View key={i} style={styles.group}>
              <View style={[styles.bars, { height: height - 20 }]}>
                <View style={styles.barPair}>
                  <View
                    style={[
                      styles.bar,
                      {
                        height: incomeH || 2,
                        backgroundColor: colors.income,
                        opacity: incomeH ? 1 : 0.2,
                      },
                    ]}
                  />
                  <View
                    style={[
                      styles.bar,
                      {
                        height: expenseH || 2,
                        backgroundColor: colors.expense,
                        opacity: expenseH ? 1 : 0.2,
                      },
                    ]}
                  />
                </View>
              </View>
              <Text style={[styles.label, { color: colors.mutedForeground }]}>{bar.label}</Text>
            </View>
          );
        })}
      </View>
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: colors.income }]} />
          <Text style={[styles.legendText, { color: colors.mutedForeground }]}>Income</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: colors.expense }]} />
          <Text style={[styles.legendText, { color: colors.mutedForeground }]}>Expenses</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  chart: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
  },
  group: {
    flex: 1,
    alignItems: "center",
    gap: 6,
  },
  bars: {
    justifyContent: "flex-end",
    width: "100%",
    paddingHorizontal: 4,
  },
  barPair: {
    flexDirection: "row",
    gap: 3,
    alignItems: "flex-end",
    justifyContent: "center",
  },
  bar: {
    width: 8,
    borderRadius: 4,
    minHeight: 2,
  },
  label: {
    fontSize: 10,
    fontFamily: "Inter_500Medium",
  },
  legend: {
    flexDirection: "row",
    gap: 16,
    justifyContent: "center",
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
});
