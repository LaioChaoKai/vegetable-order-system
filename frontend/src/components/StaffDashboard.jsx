import React, { useState, useEffect } from 'react';

const API_BASE = 'https://vegetable-order-system.onrender.com/api';

export default function StaffDashboard() {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [pickedItems, setPickedItems] = useState([]); // local state for editing
  const [loading, setLoading] = useState(true);
  const [printMode, setPrintMode] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await fetch(`${API_BASE}/orders`);
      const data = await res.json();
      setOrders(data);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching orders:', err);
      setLoading(false);
    }
  };

  const handleSelectOrder = (order) => {
    setSelectedOrder(order);
    setPickedItems(order.items.map(item => ({
      ...item,
      actualWeight: item.actualWeight !== null ? item.actualWeight : item.orderedWeight // prefill with ordered weight
    })));
    setPrintMode(false);
  };

  const handleWeightChange = (index, val) => {
    const newItems = [...pickedItems];
    newItems[index].actualWeight = val === '' ? '' : parseFloat(val);
    setPickedItems(newItems);
  };

  const handlePriceChange = (index, val) => {
    const newItems = [...pickedItems];
    newItems[index].unitPrice = val === '' ? '' : parseFloat(val);
    setPickedItems(newItems);
  };

  const calculateItemTotal = (item) => {
    const w = item.actualWeight !== '' ? Number(item.actualWeight) : 0;
    const p = item.unitPrice !== '' ? Number(item.unitPrice) : 0;
    return Number((w * p).toFixed(2));
  };

  const calculateGrandTotal = () => {
    return pickedItems.reduce((acc, item) => acc + calculateItemTotal(item), 0).toFixed(2);
  };

  const handleSave = async () => {
    try {
      // Validate inputs
      const invalid = pickedItems.some(i => i.actualWeight === '' || i.unitPrice === '');
      if (invalid) {
        alert('請填入所有食材的實際重量與單價！');
        return;
      }

      const res = await fetch(`${API_BASE}/orders/${selectedOrder.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: pickedItems.map(i => ({
            ingredientId: i.ingredientId,
            actualWeight: i.actualWeight,
            unitPrice: i.unitPrice
          })),
          status: 'COMPLETED'
        })
      });
      const updated = await res.json();
      setSelectedOrder(updated);
      alert('實重與單價已更新，計算完成！');
      fetchOrders();
    } catch (err) {
      console.error('Error saving weights:', err);
      alert('更新失敗');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) return <div>載入中...</div>;

  return (
    <div className="grid-cols-2">
      {/* Left side: Order List */}
      <div className="card no-print">
        <h3 style={{ marginTop: 0, marginBottom: '20px' }}>📋 訂單列表</h3>
        {orders.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)' }}>目前沒有任何訂單。</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {orders.map((o) => (
              <div
                key={o.id}
                onClick={() => handleSelectOrder(o)}
                style={{
                  padding: '16px',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-sm)',
                  cursor: 'pointer',
                  backgroundColor: selectedOrder?.id === o.id ? 'var(--accent-light)' : 'var(--bg-card)',
                  transition: 'background-color 0.2s',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <div>
                  <div style={{ fontWeight: '700' }}>{o.id} ({o.customerName})</div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    {new Date(o.createdAt).toLocaleString('zh-TW')}
                  </div>
                </div>
                <span className={`badge badge-${o.status.toLowerCase()}`}>
                  {o.status === 'ORDERED' && '新訂單'}
                  {o.status === 'PICKING' && '備貨中'}
                  {o.status === 'COMPLETED' && '已完成'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Right side: Order Details & Invoice Verification */}
      <div className="card">
        {selectedOrder ? (
          <>
            <div className="no-print">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h3 style={{ margin: 0 }}>訂單詳細資訊：{selectedOrder.id}</h3>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button className="btn btn-primary" onClick={handleSave}>💾 儲存並計算</button>
                  <button className="btn btn-secondary" onClick={() => setPrintMode(!printMode)}>
                    {printMode ? '✏️ 回到編輯' : '🖨️ 預覽三聯單'}
                  </button>
                </div>
              </div>

              {!printMode && (
                <div style={{ marginBottom: '24px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', padding: '16px', backgroundColor: 'var(--bg-primary)', borderRadius: 'var(--radius-sm)', marginBottom: '20px' }}>
                    <div><strong>客戶：</strong>{selectedOrder.customerName}</div>
                    <div><strong>狀態：</strong>{selectedOrder.status === 'COMPLETED' ? '✅ 已結帳' : '⏳ 待磅秤實重'}</div>
                    <div><strong>預估總金額：</strong>${selectedOrder.estimatedTotal} 元</div>
                    <div><strong>實重總金額：</strong><span style={{ color: 'var(--accent)', fontWeight: 'bold' }}>${selectedOrder.finalTotal}</span> 元</div>
                  </div>

                  <div className="table-container">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>食材</th>
                          <th>需求重量</th>
                          <th style={{ width: '120px' }}>實際重量 (斤/包/顆)</th>
                          <th style={{ width: '100px' }}>單價 (元)</th>
                          <th>小計</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pickedItems.map((item, index) => (
                          <tr key={index}>
                            <td style={{ fontWeight: '600' }}>{item.name}</td>
                            <td style={{ color: 'var(--text-secondary)' }}>{item.orderedWeight} {item.unit}</td>
                            <td>
                              <input
                                type="number"
                                step="any"
                                className="form-control"
                                style={{ padding: '4px 8px' }}
                                value={item.actualWeight}
                                onChange={(e) => handleWeightChange(index, e.target.value)}
                              />
                            </td>
                            <td>
                              <input
                                type="number"
                                step="any"
                                className="form-control"
                                style={{ padding: '4px 8px' }}
                                value={item.unitPrice}
                                onChange={(e) => handlePriceChange(index, e.target.value)}
                              />
                            </td>
                            <td style={{ fontWeight: '600', color: 'var(--accent)' }}>
                              ${calculateItemTotal(item)} 元
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div style={{ textAlign: 'right', marginTop: '24px', fontSize: '1.25rem', fontWeight: 'bold' }}>
                    計算總金額： <span style={{ color: 'var(--accent)', fontSize: '1.5rem' }}>${calculateGrandTotal()}</span> 元
                  </div>
                </div>
              )}
            </div>

            {/* Triplicate Print Invoice - Visible only when printMode is active OR when actual print is triggered */}
            {(printMode || window.matchMedia('print').matches) && (
              <div className="print-page triplicate">
                <div className="print-header">
                  <h1>蔬菜食材結帳單</h1>
                  <p style={{ margin: 0, fontSize: '12pt', color: '#666' }}>實重核算收據憑證</p>
                </div>
                
                <div className="print-meta">
                  <div><strong>單號：</strong>{selectedOrder.id}</div>
                  <div><strong>客戶名稱：</strong>{selectedOrder.customerName}</div>
                  <div><strong>結帳時間：</strong>{new Date().toLocaleString('zh-TW')}</div>
                </div>

                <table className="print-table">
                  <thead>
                    <tr>
                      <th style={{ width: '35%' }}>食材名稱</th>
                      <th style={{ width: '20%' }}>下單需求</th>
                      <th style={{ width: '20%' }}>實際重量/數量</th>
                      <th style={{ width: '12%' }}>單價 (元)</th>
                      <th style={{ width: '13%' }}>小計 (元)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pickedItems.map((item, index) => (
                      <tr key={index}>
                        <td><strong>{item.name}</strong></td>
                        <td>{item.orderedWeight} {item.unit}</td>
                        <td><strong>{item.actualWeight} {item.unit}</strong></td>
                        <td>${item.unitPrice}</td>
                        <td><strong>${calculateItemTotal(item)}</strong></td>
                      </tr>
                    ))}
                    <tr>
                      <td colSpan="4" style={{ textAlign: 'right', fontWeight: 'bold' }}>總計金額</td>
                      <td style={{ fontSize: '12pt', fontWeight: 'bold', color: 'black' }}>
                        ${calculateGrandTotal()}
                      </td>
                    </tr>
                  </tbody>
                </table>

                <div style={{ marginTop: '10px', fontSize: '8pt', color: '#555' }}>
                  <p>* 備註：所有蔬菜重量皆經由磅秤精準測量，並依當日實際出貨實重乘以單價核算。</p>
                </div>

                <div className="print-footer" style={{ marginTop: '20px' }}>
                  <div>第一聯：存根聯 (白) &nbsp;&nbsp;&nbsp;&nbsp; 第二聯：客戶聯 (黃) &nbsp;&nbsp;&nbsp;&nbsp; 第三聯：記帳聯 (紅)</div>
                </div>
                
                <div className="no-print" style={{ textAlign: 'center', marginTop: '30px' }}>
                  <button className="btn btn-primary" onClick={handlePrint}>🖨️ 確認列印三聯單</button>
                </div>
              </div>
            )}
          </>
        ) : (
          <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '40px' }}>
            👈 請從左側選擇一個訂單以進行實重修改與計費
          </p>
        )}
      </div>
    </div>
  );
}
