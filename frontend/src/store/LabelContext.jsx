import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const LabelContext = createContext({});

export function LabelProvider({ children }) {
  const [labels, setLabels] = useState({});
  const [messages, setMessages] = useState({});

  useEffect(() => {
    const token = localStorage.getItem('hr_token');
    if (token) {
      loadLabels();
      loadMessages();
    }
  }, []);

  const loadLabels = async () => {
    try {
      const { data } = await api.get('/ui-labels');
      setLabels(data.labelMap || {});
    } catch (e) {
      console.error('Failed to load labels:', e);
    }
  };

  const loadMessages = async () => {
    try {
      const { data } = await api.get('/ui-messages');
      setMessages(data.messageMap || {});
    } catch (e) {
      console.error('Failed to load messages:', e);
    }
  };

  const getLabel = (key, fallback) => labels[key] || fallback || key;
  const getMessage = (key, fallback) => messages[key] || fallback || key;

  return (
    <LabelContext.Provider value={{ labels, messages, getLabel, getMessage, loadLabels, loadMessages }}>
      {children}
    </LabelContext.Provider>
  );
}

export const useLabels = () => useContext(LabelContext);
