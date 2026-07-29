import React, { useState } from 'react';
import CustomerOrder from './components/CustomerOrder';
import StaffDashboard from './components/StaffDashboard';
import AdminDashboard from './components/AdminDashboard';
import './App.css';

export default function App() {
  const [activeTab, setActiveTab] = useState('order');

  return (
    <div className="app-container">
      {/* Mobile Header: visible only on mobile via CSS */}
      <header className="mobile-header no-print">
        <span className="brand-icon">🥬</span>
        <strong>食材實重核帳系統</strong>
      </header>

      {/* Sidebar: hidden on print media */}
      <aside className="sidebar no-print">
        <div className="brand">
          <span className="brand-icon">🥬</span>
          <strong>食材實重核帳系統</strong>
        </div>
        
        <nav style={{ flex: 1 }}>
          <ul className="nav-links">
            <li>
              <div 
                className={`nav-item ${activeTab === 'order' ? 'active' : ''}`}
                onClick={() => setActiveTab('order')}
              >
                <span>🛒</span> 客人食材點單
              </div>
            </li>
            <li>
              <div 
                className={`nav-item ${activeTab === 'staff' ? 'active' : ''}`}
                onClick={() => setActiveTab('staff')}
              >
                <span>⚖️</span> 員工備貨磅秤
              </div>
            </li>
            <li>
              <div 
                className={`nav-item ${activeTab === 'admin' ? 'active' : ''}`}
                onClick={() => setActiveTab('admin')}
              >
                <span>⚙️</span> 常用食材管理
              </div>
            </li>
          </ul>
        </nav>

        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textAlign: 'center' }}>
          v1.0.0 © 食材智慧磅秤
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="main-content">
        <div className="no-print">
          <header className="page-header">
            <h1 className="page-title">
              {activeTab === 'order' && '🛒 新建食材點單'}
              {activeTab === 'staff' && '⚖️ 實重磅秤與計費核對'}
              {activeTab === 'admin' && '⚙️ 常用食材庫管理'}
            </h1>
            <p className="page-subtitle">
              {activeTab === 'order' && '為客人建立點單，並產生 A4 備貨核對單'}
              {activeTab === 'staff' && '輸入磅秤後的實際重量，動態修改單價，並列印結帳單'}
              {activeTab === 'admin' && '管理與新增常態採購的食材與預設計價單位'}
            </p>
          </header>
        </div>

        {activeTab === 'order' && <CustomerOrder onOrderCreated={() => {}} />}
        {activeTab === 'staff' && <StaffDashboard />}
        {activeTab === 'admin' && <AdminDashboard />}
      </main>
    </div>
  );
}
