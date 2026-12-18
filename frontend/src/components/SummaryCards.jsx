import React from 'react';
import { Box, Typography } from '@mui/material';

const Tile = ({ label, value, accent }) => (
  <Box
    sx={{
      flex: 1,
      minWidth: 0,
      px: 2,
      py: 1.5,
      bgcolor: 'background.paper',
      border: '1px solid',
      borderColor: 'divider',
      borderLeftWidth: '3px',
      borderLeftColor: accent,
    }}
  >
    <Typography variant="body2" color="text.secondary" noWrap>
      {label}
    </Typography>
    <Typography
      variant="h5"
      sx={{ fontFamily: '"Inter", sans-serif', fontVariantNumeric: 'tabular-nums', fontWeight: 700 }}
    >
      {value}
    </Typography>
  </Box>
);

const currency = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(n || 0);

const SummaryCards = ({ expenses }) => {
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  const now = new Date();
  const thisMonth = expenses.filter((e) => {
    const d = new Date(e.date);
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  });
  const monthTotal = thisMonth.reduce((sum, e) => sum + e.amount, 0);
  const avg = expenses.length ? total / expenses.length : 0;

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5 }}>
      <Tile label="This month" value={currency(monthTotal)} accent="primary.main" />
      <Tile label="All time" value={currency(total)} accent="secondary.main" />
      <Tile label="Transactions" value={expenses.length} accent="success.main" />
      <Tile label="Avg. per expense" value={currency(avg)} accent="text.secondary" />
    </Box>
  );
};

export default SummaryCards;
