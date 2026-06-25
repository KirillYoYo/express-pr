import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './globalStyles.scss'
import 'antd/dist/reset.css'
import './fonts.scss'
import { ConfigProvider, theme } from 'antd';

const hours = new Date().getHours();
const isDark = hours < 6 || hours >= 20;

const antdTheme = {
    algorithm: isDark ? theme.darkAlgorithm : theme.defaultAlgorithm,
    token: {
        colorPrimary: isDark ? '#6a8a9a' : '#415a77',
        colorBgBase: isDark ? '#0d1b2a' : '#e0e1dd',
        colorBgContainer: isDark ? '#1b263b' : '#ffffff',
        colorText: isDark ? '#e0e1dd' : '#0d1b2a',
        colorTextSecondary: isDark ? '#8a9ba8' : '#778da9',
        colorBorder: isDark ? '#243447' : '#d0d1cc',
    },
};

ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
        <ConfigProvider theme={antdTheme}>
            <App />
        </ConfigProvider>
    </React.StrictMode>
);