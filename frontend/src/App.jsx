import React, { useEffect, useMemo, useState } from 'react';
import { CssBaseline, Container, Box, ThemeProvider } from '@mui/material';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import createAppTheme from './theme';

const STORAGE_KEY = 'savvyspend.theme-mode';

function App() {
  const [mode, setMode] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) || 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // Private browsing / storage disabled: theme just won't persist across reloads.
    }
  }, [mode]);

  const theme = useMemo(() => createAppTheme(mode), [mode]);
  const toggleMode = () => setMode((m) => (m === 'light' ? 'dark' : 'light'));

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Navbar mode={mode} onToggleMode={toggleMode} />
      <Container maxWidth="lg">
        <Box mt={4} mb={6}>
          <Dashboard />
        </Box>
      </Container>
    </ThemeProvider>
  );
}

export default App;
