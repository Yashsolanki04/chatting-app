import React, { useState, useEffect } from 'react';
import {
  Container,
  Box,
  Typography,
  Paper,
  Tabs,
  Tab,
  Switch,
  FormControlLabel,
  Button,
  Divider,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Alert,
  CircularProgress
} from '@mui/material';
import {
  Notifications,
  Security,
  Palette,
  Language as LanguageIcon
} from '@mui/icons-material';
import { useAuthStore } from '../store/authStore';
import axios from 'axios';

const Settings = () => {
  const [tabValue, setTabValue] = useState(0);
  const [settings, setSettings] = useState({
    notification: {
      newMessage: true,
      newChat: true,
      mentions: true,
      sound: true
    },
    privacy: {
      showStatus: true,
      showLastSeen: true,
      readReceipts: true
    },
    security: {
      twoFactorAuth: false
    },
    theme: {
      darkMode: false,
      fontSize: 'medium'
    },
    language: 'en'
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const { token, toggleDarkMode } = useAuthStore(state => ({
    token: state.token,
    toggleDarkMode: state.toggleDarkMode
  }));
  
  // Fetch user settings
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        setLoading(true);
        const response = await axios.get('/api/settings', {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        if (response.data) {
          setSettings(response.data);
          // Sync dark mode with auth store
          if (response.data.theme && response.data.theme.darkMode !== undefined) {
            toggleDarkMode(response.data.theme.darkMode);
          }
        }
      } catch (err) {
        setError('Failed to load settings. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchSettings();
  }, [token, toggleDarkMode]);
  
  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };
  
  const handleSettingChange = (category, setting, value) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [setting]: value
      }
    }));
    
    // Sync dark mode with auth store
    if (category === 'theme' && setting === 'darkMode') {
      toggleDarkMode(value);
    }
  };
  
  const handleLanguageChange = (event) => {
    setSettings(prev => ({
      ...prev,
      language: event.target.value
    }));
  };
  
  const saveSettings = async () => {
    try {
      setSaving(true);
      setError('');
      setSuccess('');
      
      await axios.put('/api/settings', settings, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setSuccess('Settings saved successfully');
    } catch (err) {
      setError('Failed to save settings. Please try again.');
    } finally {
      setSaving(false);
    }
  };
  
  const renderTabContent = () => {
    switch (tabValue) {
      case 0: // Notifications
        return (
          <Box sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>Notification Settings</Typography>
            <FormControlLabel
              control={
                <Switch
                  checked={settings.notification.newMessage}
                  onChange={(e) => handleSettingChange('notification', 'newMessage', e.target.checked)}
                />
              }
              label="New Message Notifications"
            />
            <FormControlLabel
              control={
                <Switch
                  checked={settings.notification.newChat}
                  onChange={(e) => handleSettingChange('notification', 'newChat', e.target.checked)}
                />
              }
              label="New Chat Notifications"
            />
            <FormControlLabel
              control={
                <Switch
                  checked={settings.notification.mentions}
                  onChange={(e) => handleSettingChange('notification', 'mentions', e.target.checked)}
                />
              }
              label="Mention Notifications"
            />
            <FormControlLabel
              control={
                <Switch
                  checked={settings.notification.sound}
                  onChange={(e) => handleSettingChange('notification', 'sound', e.target.checked)}
                />
              }
              label="Notification Sounds"
            />
          </Box>
        );
      case 1: // Privacy
        return (
          <Box sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>Privacy Settings</Typography>
            <FormControlLabel
              control={
                <Switch
                  checked={settings.privacy.showStatus}
                  onChange={(e) => handleSettingChange('privacy', 'showStatus', e.target.checked)}
                />
              }
              label="Show Online Status"
            />
            <FormControlLabel
              control={
                <Switch
                  checked={settings.privacy.showLastSeen}
                  onChange={(e) => handleSettingChange('privacy', 'showLastSeen', e.target.checked)}
                />
              }
              label="Show Last Seen"
            />
            <FormControlLabel
              control={
                <Switch
                  checked={settings.privacy.readReceipts}
                  onChange={(e) => handleSettingChange('privacy', 'readReceipts', e.target.checked)}
                />
              }
              label="Send Read Receipts"
            />
          </Box>
        );
      case 2: // Security
        return (
          <Box sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>Security Settings</Typography>
            <FormControlLabel
              control={
                <Switch
                  checked={settings.security.twoFactorAuth}
                  onChange={(e) => handleSettingChange('security', 'twoFactorAuth', e.target.checked)}
                />
              }
              label="Two-Factor Authentication"
            />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Enable two-factor authentication for additional account security.
            </Typography>
            
            <Divider sx={{ my: 3 }} />
            
            <Typography variant="h6" gutterBottom>Change Password</Typography>
            <Button variant="outlined" color="primary" sx={{ mt: 1 }}>
              Change Password
            </Button>
          </Box>
        );
      case 3: // Appearance
        return (
          <Box sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>Appearance Settings</Typography>
            <FormControlLabel
              control={
                <Switch
                  checked={settings.theme.darkMode}
                  onChange={(e) => handleSettingChange('theme', 'darkMode', e.target.checked)}
                />
              }
              label="Dark Mode"
            />
            
            <Box sx={{ mt: 3 }}>
              <FormControl fullWidth variant="outlined" sx={{ mb: 2 }}>
                <InputLabel id="font-size-label">Font Size</InputLabel>
                <Select
                  labelId="font-size-label"
                  value={settings.theme.fontSize}
                  onChange={(e) => handleSettingChange('theme', 'fontSize', e.target.value)}
                  label="Font Size"
                >
                  <MenuItem value="small">Small</MenuItem>
                  <MenuItem value="medium">Medium</MenuItem>
                  <MenuItem value="large">Large</MenuItem>
                </Select>
              </FormControl>
            </Box>
          </Box>
        );
      case 4: // Language
        return (
          <Box sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>Language Settings</Typography>
            <FormControl fullWidth variant="outlined" sx={{ mb: 2 }}>
              <InputLabel id="language-label">Language</InputLabel>
              <Select
                labelId="language-label"
                value={settings.language}
                onChange={handleLanguageChange}
                label="Language"
              >
                <MenuItem value="en">English</MenuItem>
                <MenuItem value="es">Spanish</MenuItem>
                <MenuItem value="fr">French</MenuItem>
                <MenuItem value="de">German</MenuItem>
                <MenuItem value="zh">Chinese</MenuItem>
                <MenuItem value="ja">Japanese</MenuItem>
                <MenuItem value="hi">Hindi</MenuItem>
              </Select>
            </FormControl>
          </Box>
        );
      default:
        return null;
    }
  };
  
  if (loading) {
    return (
      <Container maxWidth="md">
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
          <CircularProgress />
        </Box>
      </Container>
    );
  }
  
  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Settings
      </Typography>
      
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}
      
      {success && (
        <Alert severity="success" sx={{ mb: 3 }}>
          {success}
        </Alert>
      )}
      
      <Paper elevation={3} sx={{ mb: 4 }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          variant="scrollable"
          scrollButtons="auto"
          aria-label="settings tabs"
        >
          <Tab icon={<Notifications />} label="Notifications" />
          <Tab icon={<Security />} label="Privacy" />
          <Tab icon={<Security />} label="Security" />
          <Tab icon={<Palette />} label="Appearance" />
          <Tab icon={<LanguageIcon />} label="Language" />
        </Tabs>
        
        {renderTabContent()}
        
        <Box sx={{ p: 3, display: 'flex', justifyContent: 'flex-end' }}>
          <Button
            variant="contained"
            color="primary"
            onClick={saveSettings}
            disabled={saving}
          >
            {saving ? <CircularProgress size={24} /> : 'Save Settings'}
          </Button>
        </Box>
      </Paper>
    </Container>
  );
};

export default Settings;