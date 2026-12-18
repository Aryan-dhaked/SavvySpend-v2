import React from 'react';
import { AppBar, Toolbar, Typography, IconButton, Box, Tooltip } from '@mui/material';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import SavingsOutlinedIcon from '@mui/icons-material/SavingsOutlined';

const Navbar = ({ mode, onToggleMode }) => (
  <AppBar
    position="static"
    elevation={0}
    sx={{
      bgcolor: 'background.paper',
      color: 'text.primary',
      borderBottom: '1px solid',
      borderColor: 'divider',
    }}
  >
    <Toolbar sx={{ maxWidth: 1152, width: '100%', mx: 'auto' }}>
      <SavingsOutlinedIcon sx={{ color: 'primary.main', mr: 1.25 }} />
      <Typography
        variant="h6"
        component="div"
        sx={{ flexGrow: 1, fontFamily: '"Fraunces", serif', fontWeight: 600 }}
      >
        SavvySpend
      </Typography>
      <Tooltip title={mode === 'light' ? 'Switch to dark' : 'Switch to light'}>
        <IconButton onClick={onToggleMode} color="inherit" size="small">
          {mode === 'light' ? <DarkModeOutlinedIcon /> : <LightModeOutlinedIcon />}
        </IconButton>
      </Tooltip>
    </Toolbar>
  </AppBar>
);

export default Navbar;
