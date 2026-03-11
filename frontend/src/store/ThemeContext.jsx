import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const ThemeContext = createContext({});

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState({
    system_name: 'HR System',
    primary_color: '#6366f1',
    secondary_color: '#8b5cf6',
    logo_url: '',
  });

  useEffect(() => {
    loadTheme();
  }, []);

  const loadTheme = async () => {
    try {
      const { data } = await api.get('/theme');
      if (data.themeMap) {
        setTheme((prev) => ({ ...prev, ...data.themeMap }));
      }
    } catch (e) {
      // Use defaults on error
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, loadTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
