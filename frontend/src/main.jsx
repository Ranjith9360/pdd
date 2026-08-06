import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import { AuthProvider } from '@/context/AuthContext';
import { RideProvider } from '@/context/RideContext';
import { UserProvider } from '@/context/UserContext';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <UserProvider>
        <RideProvider>
          <App />
        </RideProvider>
      </UserProvider>
    </AuthProvider>
  </React.StrictMode>,
);
