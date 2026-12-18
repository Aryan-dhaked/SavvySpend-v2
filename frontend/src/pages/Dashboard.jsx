import React, { useEffect, useMemo, useState } from 'react';
import {
  Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  TextField, Button, Box, Alert, Stack, MenuItem, Select, InputAdornment,
  Snackbar, Skeleton, IconButton, Tooltip, Chip, Divider,
} from '@mui/material';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import api from '../services/api';
import SummaryCards from '../components/SummaryCards';
import ExpenseCharts from '../components/ExpenseCharts';
import QuickAddChips from '../components/QuickAddChips';
import { CategoryIcon, categoryColor } from '../utils/categoryStyles';
import { downloadExpensesCsv } from '../utils/csv';

const todayISO = () => new Date().toISOString().slice(0, 10);

const SORT_OPTIONS = [
  { value: 'date_desc', label: 'Newest first' },
  { value: 'date_asc', label: 'Oldest first' },
  { value: 'amount_desc', label: 'Amount: high to low' },
  { value: 'amount_asc', label: 'Amount: low to high' },
];

const Dashboard = () => {
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ description: '', amount: '', date: todayISO(), category: '' });
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [sortBy, setSortBy] = useState('date_desc');
  const [snackbar, setSnackbar] = useState(null); // { message, severity }
  const [loadError, setLoadError] = useState('');

  const [mlFeatures, setMlFeatures] = useState('');
  const [mlResult, setMlResult] = useState(null);
  const [mlError, setMlError] = useState('');
  const [mlTrainMsg, setMlTrainMsg] = useState('');
  const [mlLoading, setMlLoading] = useState(false);

  useEffect(() => {
    fetchExpenses();
    fetchCategories();
  }, []);

  const fetchExpenses = async () => {
    try {
      setLoading(true);
      setLoadError('');
      const res = await api.get('/expenses/');
      setExpenses(res.data);
    } catch (err) {
      setLoadError(err.response?.data?.detail || 'Could not load expenses. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await api.get('/expenses/categories');
      setCategories(res.data.categories || []);
    } catch {
      // Non-critical - the filter dropdown just falls back to categories seen in loaded data.
    }
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const notify = (message, severity = 'success') => setSnackbar({ message, severity });

  const submitExpense = async (payload) => {
    try {
      await api.post('/expenses/', payload);
      await fetchExpenses();
      notify(`Added "${payload.description}"`);
      return true;
    } catch (err) {
      notify(err.response?.data?.detail || 'Could not add expense.', 'error');
      return false;
    }
  };

  const handleAdd = async () => {
    if (!form.description || !form.amount || !form.date) return;
    const ok = await submitExpense({
      description: form.description,
      amount: parseFloat(form.amount),
      date: form.date,
      category: form.category || undefined,
    });
    if (ok) setForm({ description: '', amount: '', date: todayISO(), category: '' });
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleAdd();
  };

  const handleQuickAdd = (preset) => {
    submitExpense({ description: preset.description, amount: preset.amount, date: todayISO() });
  };

  const handleDelete = async (id, description) => {
    try {
      await api.delete(`/expenses/${id}`);
      await fetchExpenses();
      notify(`Deleted "${description}"`);
    } catch (err) {
      notify(err.response?.data?.detail || 'Could not delete expense.', 'error');
    }
  };

  const handleExportCsv = () => {
    if (!visibleExpenses.length) {
      notify('Nothing to export yet.', 'error');
      return;
    }
    downloadExpensesCsv(visibleExpenses);
  };

  // --- ML Prediction (unchanged behaviour, restyled) ---
  const handleMLPredict = async () => {
    setMlError('');
    setMlResult(null);
    setMlLoading(true);
    try {
      const features = mlFeatures
        .split(';')
        .map((row) => row.split(',').map(Number))
        .filter((arr) => arr.length > 1 && arr.every((n) => !isNaN(n)));
      if (!features.length) throw new Error('Enter features as: 1.0,2.0;3.0,4.0');
      const res = await api.post('/ml/predict', { features });
      setMlResult(res.data.predictions);
    } catch (err) {
      setMlError(err.response?.data?.detail || err.message);
    }
    setMlLoading(false);
  };

  const handleMLTrain = async () => {
    setMlTrainMsg('');
    setMlError('');
    setMlLoading(true);
    try {
      const features = [[1, 2], [2, 3], [3, 4], [4, 5], [5, 6]];
      const targets = [100, 200, 300, 400, 500];
      await api.post('/ml/train', { features, targets });
      setMlTrainMsg('Model trained with example data! You can now predict.');
    } catch (err) {
      setMlError('Training failed: ' + (err.response?.data?.detail || err.message));
    }
    setMlLoading(false);
  };

  const visibleExpenses = useMemo(() => {
    let rows = [...expenses];
    if (categoryFilter !== 'All') rows = rows.filter((e) => e.category === categoryFilter);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      rows = rows.filter((e) => e.description.toLowerCase().includes(q));
    }
    switch (sortBy) {
      case 'date_asc':
        rows.sort((a, b) => (a.date > b.date ? 1 : -1));
        break;
      case 'amount_desc':
        rows.sort((a, b) => b.amount - a.amount);
        break;
      case 'amount_asc':
        rows.sort((a, b) => a.amount - b.amount);
        break;
      default:
        rows.sort((a, b) => (a.date < b.date ? 1 : -1));
    }
    return rows;
  }, [expenses, categoryFilter, search, sortBy]);

  const categoryOptions = categories.length
    ? categories
    : Array.from(new Set(expenses.map((e) => e.category)));

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Your spending
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Log an expense below - categories are guessed automatically, so you only need to type the amount and what it was for.
      </Typography>

      {loadError && <Alert severity="error" sx={{ mb: 2 }}>{loadError}</Alert>}

      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 3 }}>
        {/* Left: entry + table */}
        <Box sx={{ flex: 2, minWidth: 0 }}>
          <Box sx={{ mb: 2 }}>
            <QuickAddChips onQuickAdd={handleQuickAdd} disabled={loading} />
          </Box>

          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.5}
            mb={3}
            sx={{ p: 2, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}
          >
            <TextField
              label="Description"
              name="description"
              value={form.description}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              size="small"
              fullWidth
            />
            <TextField
              label="Amount"
              name="amount"
              type="number"
              value={form.amount}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              size="small"
              sx={{ minWidth: 120 }}
            />
            <TextField
              label="Date"
              name="date"
              type="date"
              value={form.date}
              onChange={handleChange}
              size="small"
              InputLabelProps={{ shrink: true }}
              sx={{ minWidth: 150 }}
            />
            <Select
              name="category"
              value={form.category}
              onChange={handleChange}
              displayEmpty
              size="small"
              sx={{ minWidth: 140 }}
            >
              <MenuItem value="">Auto-detect</MenuItem>
              {categoryOptions.map((c) => (
                <MenuItem key={c} value={c}>{c}</MenuItem>
              ))}
            </Select>
            <Button variant="contained" onClick={handleAdd} disabled={loading}>
              Add
            </Button>
          </Stack>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems="center" mb={1.5}>
            <TextField
              placeholder="Search expenses"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              size="small"
              fullWidth
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchOutlinedIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
            <Select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} size="small" sx={{ minWidth: 150 }}>
              <MenuItem value="All">All categories</MenuItem>
              {categoryOptions.map((c) => (
                <MenuItem key={c} value={c}>{c}</MenuItem>
              ))}
            </Select>
            <Select value={sortBy} onChange={(e) => setSortBy(e.target.value)} size="small" sx={{ minWidth: 170 }}>
              {SORT_OPTIONS.map((o) => (
                <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>
              ))}
            </Select>
            <Tooltip title="Export visible rows as CSV">
              <IconButton onClick={handleExportCsv} size="small">
                <FileDownloadOutlinedIcon />
              </IconButton>
            </Tooltip>
          </Stack>

          <TableContainer sx={{ border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Description</TableCell>
                  <TableCell>Category</TableCell>
                  <TableCell align="right">Amount</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell align="right">-</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading && (
                  Array.from({ length: 4 }).map((_, i) => (
                    <TableRow key={i}>
                      {Array.from({ length: 5 }).map((__, j) => (
                        <TableCell key={j}><Skeleton /></TableCell>
                      ))}
                    </TableRow>
                  ))
                )}
                {!loading && visibleExpenses.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                      <Typography variant="body2" color="text.secondary">
                        {expenses.length === 0
                          ? 'No expenses yet - add your first one above.'
                          : 'No expenses match your search or filter.'}
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
                {!loading && visibleExpenses.map((exp) => (
                  <TableRow key={exp.id} hover>
                    <TableCell>{exp.description}</TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        icon={<CategoryIcon category={exp.category} fontSize="small" />}
                        label={exp.category}
                        sx={{
                          bgcolor: `${categoryColor(exp.category)}1A`,
                          color: categoryColor(exp.category),
                          '& .MuiChip-icon': { color: categoryColor(exp.category) },
                        }}
                      />
                    </TableCell>
                    <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums' }}>
                      ₹{exp.amount.toFixed(2)}
                    </TableCell>
                    <TableCell>{exp.date}</TableCell>
                    <TableCell align="right">
                      <Tooltip title="Delete">
                        <IconButton size="small" onClick={() => handleDelete(exp.id, exp.description)}>
                          <DeleteOutlineIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <Divider sx={{ my: 4 }} />

          <Box sx={{ border: '1px solid', borderColor: 'divider', p: 3, bgcolor: 'background.paper' }}>
            <Typography variant="h6" gutterBottom>
              ML budget prediction
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={2}>
              Enter features for prediction (e.g. <b>1.0,2.0;3.0,4.0</b> for batch, or <b>1.0,2.0</b> for real-time).
              First, train the model with example data if you haven&apos;t already.
            </Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} mb={1.5}>
              <TextField
                label="Features (e.g. 1.0,2.0;3.0,4.0)"
                value={mlFeatures}
                onChange={(e) => setMlFeatures(e.target.value)}
                fullWidth
                size="small"
                disabled={mlLoading}
              />
              <Button variant="outlined" onClick={handleMLPredict} disabled={mlLoading}>Predict</Button>
              <Button variant="contained" color="secondary" onClick={handleMLTrain} disabled={mlLoading}>
                Train with example data
              </Button>
            </Stack>
            {mlTrainMsg && <Alert severity="success" sx={{ mt: 1 }}>{mlTrainMsg}</Alert>}
            {mlError && <Alert severity="error" sx={{ mt: 1 }}>{mlError}</Alert>}
            {mlResult && <Alert severity="success" sx={{ mt: 1 }}>Predictions: {mlResult.join(', ')}</Alert>}
          </Box>
        </Box>

        {/* Right: summary + charts */}
        <Box sx={{ flex: 1, minWidth: { md: 280 } }}>
          <Stack spacing={1.5} sx={{ position: { md: 'sticky' }, top: { md: 88 } }}>
            <SummaryCards expenses={expenses} />
            <ExpenseCharts expenses={expenses} />
          </Stack>
        </Box>
      </Box>

      <Snackbar
        open={!!snackbar}
        autoHideDuration={3000}
        onClose={() => setSnackbar(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        {snackbar && <Alert severity={snackbar.severity} onClose={() => setSnackbar(null)}>{snackbar.message}</Alert>}
      </Snackbar>
    </Box>
  );
};

export default Dashboard;
