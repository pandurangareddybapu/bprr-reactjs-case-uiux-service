import { Box, Typography } from '@mui/material';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useTokenTheme } from '../theme/useTokens';
import { visuallyHidden } from '../patterns/visuallyHidden';

export interface SeriesDef {
  key: string;
  label: string;
}

/** Screen-reader table equivalent for every chart (charts are images to AT users). */
function DataTableFallback({
  caption,
  rows,
  columns,
}: {
  caption: string;
  rows: Record<string, string | number>[];
  columns: { key: string; label: string }[];
}) {
  return (
    <Box component="table" sx={visuallyHidden}>
      <caption>{caption}</caption>
      <thead>
        <tr>
          {columns.map((c) => (
            <th key={c.key} scope="col">
              {c.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i}>
            {columns.map((c) => (
              <td key={c.key}>{r[c.key]}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </Box>
  );
}

export function TrendLineChart({
  title,
  data,
  xKey,
  xLabel,
  series,
  height = 260,
  formatX,
}: {
  title: string;
  data: Record<string, string | number>[];
  xKey: string;
  xLabel: string;
  series: SeriesDef[];
  height?: number;
  formatX?: (v: string) => string;
}) {
  const theme = useTokenTheme();
  const c = theme.colors;
  return (
    <Box>
      <Box aria-hidden sx={{ width: '100%', height }}>
        <ResponsiveContainer>
          <LineChart
            data={data}
            margin={{ top: 8, right: 16, bottom: 0, left: -16 }}
            accessibilityLayer={false}
          >
            <CartesianGrid stroke={c.border} strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey={xKey}
              tickFormatter={formatX}
              stroke={c.textSecondary}
              fontSize={12}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              stroke={c.textSecondary}
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              contentStyle={{
                background: c.surfaceRaised,
                border: `1px solid ${c.border}`,
                borderRadius: 8,
                color: c.text,
              }}
              itemStyle={{ color: c.text }}
              labelFormatter={(v) => (formatX ? formatX(String(v)) : String(v))}
            />
            <Legend wrapperStyle={{ fontSize: 12, color: c.textSecondary }} />
            {series.map((s, i) => (
              <Line
                key={s.key}
                type="monotone"
                dataKey={s.key}
                name={s.label}
                stroke={theme.chart[i % theme.chart.length]}
                strokeWidth={2}
                dot={false}
                strokeDasharray={i === 1 ? '6 3' : undefined}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </Box>
      <DataTableFallback
        caption={title}
        rows={data}
        columns={[{ key: xKey, label: xLabel }, ...series]}
      />
    </Box>
  );
}

/** Horizontal bars with direct labels (no legend lookup needed). */
export function BreakdownBarChart({
  title,
  data,
  colors,
  height,
}: {
  title: string;
  data: { label: string; value: number }[];
  colors?: string[];
  height?: number;
}) {
  const theme = useTokenTheme();
  const c = theme.colors;
  const h = height ?? Math.max(160, data.length * 44);
  return (
    <Box>
      <Box aria-hidden sx={{ width: '100%', height: h }}>
        <ResponsiveContainer>
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 0, right: 32, bottom: 0, left: 8 }}
            accessibilityLayer={false}
          >
            <XAxis type="number" hide allowDecimals={false} />
            <YAxis
              type="category"
              dataKey="label"
              width={130}
              stroke={c.textSecondary}
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              cursor={{ fill: c.surfaceVariant }}
              contentStyle={{
                background: c.surfaceRaised,
                border: `1px solid ${c.border}`,
                borderRadius: 8,
                color: c.text,
              }}
              itemStyle={{ color: c.text }}
            />
            <Bar
              dataKey="value"
              radius={[0, 4, 4, 0]}
              barSize={20}
              label={{ position: 'right', fill: c.text, fontSize: 12 }}
            >
              {data.map((d, i) => (
                <Cell key={d.label} fill={colors?.[i] ?? theme.chart[0]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Box>
      <DataTableFallback
        caption={title}
        rows={data}
        columns={[
          { key: 'label', label: title },
          { key: 'value', label: '#' },
        ]}
      />
    </Box>
  );
}

export function ChartLegendNote({ children }: { children: string }) {
  return (
    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
      {children}
    </Typography>
  );
}
