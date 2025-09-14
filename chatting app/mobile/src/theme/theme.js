import { DefaultTheme } from 'react-native-paper';

export const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#075E54',
    accent: '#25D366',
    background: '#FFFFFF',
    surface: '#F7F8FA',
    text: '#000000',
    placeholder: '#999999',
    disabled: '#CCCCCC',
    error: '#F44336',
    notification: '#FF6B6B',
    
    // Chat specific colors
    messageBackground: '#DCF8C6',
    receivedMessageBackground: '#FFFFFF',
    chatBackground: '#E5DDD5',
    onlineIndicator: '#25D366',
    typingIndicator: '#999999',
    
    // Additional colors
    border: '#E0E0E0',
    divider: '#F0F0F0',
    shadow: '#000000',
    overlay: 'rgba(0, 0, 0, 0.5)',
  },
  
  // Font sizes
  fonts: {
    ...DefaultTheme.fonts,
    small: {
      fontSize: 12,
      lineHeight: 16,
    },
    medium: {
      fontSize: 14,
      lineHeight: 20,
    },
    large: {
      fontSize: 16,
      lineHeight: 24,
    },
    title: {
      fontSize: 18,
      lineHeight: 24,
      fontWeight: '600',
    },
    header: {
      fontSize: 20,
      lineHeight: 28,
      fontWeight: 'bold',
    },
  },
  
  // Spacing
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  
  // Border radius
  roundness: {
    small: 4,
    medium: 8,
    large: 12,
    full: 50,
  },
  
  // Shadows
  shadows: {
    small: {
      shadowColor: '#000',
      shadowOffset: {
        width: 0,
        height: 1,
      },
      shadowOpacity: 0.18,
      shadowRadius: 1.0,
      elevation: 1,
    },
    medium: {
      shadowColor: '#000',
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
      elevation: 5,
    },
    large: {
      shadowColor: '#000',
      shadowOffset: {
        width: 0,
        height: 4,
      },
      shadowOpacity: 0.30,
      shadowRadius: 4.65,
      elevation: 8,
    },
  },
  
  // Animation durations
  animation: {
    scale: 200,
    fade: 300,
    slide: 400,
  },
};

export const darkTheme = {
  ...theme,
  colors: {
    ...theme.colors,
    primary: '#00BFA5',
    accent: '#25D366',
    background: '#121212',
    surface: '#1E1E1E',
    text: '#FFFFFF',
    placeholder: '#888888',
    disabled: '#555555',
    
    // Chat specific colors for dark mode
    messageBackground: '#005C4B',
    receivedMessageBackground: '#262D31',
    chatBackground: '#0B141A',
    onlineIndicator: '#25D366',
    typingIndicator: '#888888',
    
    // Additional colors for dark mode
    border: '#333333',
    divider: '#2A2A2A',
    shadow: '#000000',
    overlay: 'rgba(0, 0, 0, 0.7)',
  },
};
