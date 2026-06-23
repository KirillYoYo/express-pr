import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './globalStyles.scss'
import 'antd/dist/reset.css'
import './fonts.scss'

ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>
);