import React, { useMemo } from 'react';
import { Box, Typography, Stack } from '@mui/material';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { categoryColor } from '../utils/categoryStyles';

const currency = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);

function useCategoryTotals(expenses) {
  return useMemo(() => {
    const totals = {};
    expenses.forEach((e) => {
      totals[e.category] = (totals[e.category] || 0) + e.amount;
    });
    return Object.entries(totals)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [expenses]);
}

function useMonthlyTotals(expenses) {
  return useMemo(() => {
    const totals = {};
    expenses.forEach((e) => {
      const d = new Date(e.date);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      totals[key] = (totals[key] || 0) + e.amount;
    });
    return Object.entries(totals)
      .sort(([a], [b]) => (a > b ? 1 : -1))
      .slice(-6)
      .map(([key, value]) => {
        const [, month] = key.split('-');
        const label = new Date(2000, Number(month) - 1, 1).toLocaleString(undefined, { month: 'short' });
        return { month: label, value };
      });
  }, [expenses]);
}

const ExpenseCharts = ({ expenses }) => {
  const categoryTotals = useCategoryTotals(expenses);
  const monthlyTotals = useMonthlyTotals(expenses);

  if (!expenses.length) {
    return (
      <Box sx={{ border: '1px solid', borderColor: 'divider', p: 3, textAlign: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          Charts will appear once you've logged a few expenses.
        </Typography>
      </Box>
    );
  }

  return (
    <Stack spacing={1.5}>
      <Box sx={{ border: '1px solid', borderColor: 'divider', p: 2 }}>
        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
          By category
        </Typography>
        <Box sx={{ height: 220 }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={categoryTotals}
                dataKey="value"
                nameKey="name"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={2}
              >
                {categoryTotals.map((entry) => (
                  <Cell key={entry.name} fill={categoryColor(entry.name)} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => currency(value)} />
            </PieChart>
          </ResponsiveContainer>
        </Box>
        <Stack spacing={0.5} mt={1}>
          {categoryTotals.slice(0, 5).map((c) => (
            <Stack key={c.name} direction="row" alignItems="center" spacing={1}>
              <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: categoryColor(c.name) }} />
              <Typography variant="caption" sx={{ flexGrow: 1 }} noWrap>
                {c.name}
              </Typography>
              <Typography variant="caption" sx={{ fontVariantNumeric: 'tabular-nums' }}>
                {currency(c.value)}
              </Typography>
            </Stack>
          ))}
        </Stack>
      </Box>

      <Box sx={{ border: '1px solid', borderColor: 'divider', p: 2 }}>
        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
          Last 6 months
        </Typography>
        <Box sx={{ height: 180 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyTotals} margin={{ left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={12} />
              <YAxis tickLine={false} axisLine={false} fontSize={12} width={48} />
              <Tooltip formatter={(value) => currency(value)} />
              <Bar dataKey="value" fill="#0F6659" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Box>
      </Box>
    </Stack>
  );
};

export default ExpenseCharts;
