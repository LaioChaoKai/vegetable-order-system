import React, { useState, useEffect } from 'react';

const API_BASE = 'https://vegetable-order-system.onrender.com/api';

export default function CustomerOrder({ onOrderCreated }) {
  const [ingredients, setIngredients] = useState([]);
  const [customerName, setCustomerName] = useState('Q--央廚');
  const [cart, setCart] = useState({}); // { ingredientId: weight }
  const [loading, setLoading] = useState(true);
  const [createdOrder, setCreatedOrder] = useState(null);

  useEffect(() => {
    fetchIngredients();
  }, []);

  const fetchIngredients = async () => {
    try {
      const res = await fetch(`${API_BASE}/ingredients`);
      const data = await res.json();
      setIngredients(data);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching ingredients:', err);
      setLoading(false);
    }
  };

  const handleWeightChange = (id, val) => {
    const numVal = parseFloat(val);
    if (isNaN(numVal) || numVal <= 0) {
      const newCart = { ...cart };
      delete newCart[id];
      setCart(newCart);
    } else {
      setCart({ ...cart, [id]: numVal });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const items = Object.entries(cart).map(([ingredientId, orderedWeight]) => {
      const ing = ingredients.find(i => i.id === ingredientId);
      return {
        ingredientId,
        name: ing.name,
        unit: ing.unit,
        orderedWeight,
        unitPrice: ing.defaultPrice
      };
    });

    if (items.length === 0) {
      alert('請至少選擇一樣食材與重量！');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customerName, items })
      });
      const order = await res.json();
      setCreatedOrder(order);
      setCart({});
      if (onOrderCreated) onOrderCreated(order);
    } catch (err) {
      console.error('Error creating order:', err);
      alert('建立訂單失敗');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) return <div>載入中...</div>;

  if (createdOrder) {
    return (
      <div className="card">
        <div className="no-print">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h3 style={{ margin: 0, color: 'var(--accent)' }}>🎉 訂單已成功建立！</h3>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button className="btn btn-primary" onClick={handlePrint}>🖨️ 列印 A4 備貨單</button>
              <button className="btn btn-secondary" onClick={() => setCreatedOrder(null)}>新建點單</button>
            </div>
          </div>
        </div>

        {/* A4 Print Layout */}
        <div className="print-page a4">
          <div className="print-header">
            <h1>蔬菜食材備貨單</h1>
            <p style={{ margin: 0, fontSize: '12pt', color: '#666' }}>請根據此清單進行挑菜與實重磅秤</p>
          </div>
          
          <div className="print-meta">
            <div><strong>訂單編號：</strong>{createdOrder.id}</div>
            <div><strong>顧客名稱：</strong>{createdOrder.customerName}</div>
            <div><strong>建立時間：</strong>{new Date(createdOrder.createdAt).toLocaleString('zh-TW')}</div>
          </div>

          <table className="print-table">
            <thead>
              <tr>
                <th style={{ width: '8%' }}>狀態</th>
                <th style={{ width: '42%' }}>食材名稱</th>
                <th style={{ width: '25%' }}>需求重量/數量</th>
                <th style={{ width: '25%' }}>實際重量 (手寫欄)</th>
              </tr>
            </thead>
            <tbody>
              {createdOrder.items.map((item, index) => (
                <tr key={index}>
                  <td style={{ textAlign: 'center', fontSize: '16pt' }}>☐</td>
                  <td><strong>{item.name}</strong></td>
                  <td>{item.orderedWeight} {item.unit}</td>
                  <td>
                    <span className="write-line"></span> {item.unit}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="print-footer">
            <div>挑菜員簽名：__________________</div>
            <div>複核員簽名：__________________</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <h2 style={{ marginBottom: '20px' }}>🛒 客人食材點單區</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">顧客/廚房名稱</label>
          <input
            type="text"
            className="form-control"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            required
            placeholder="例如: Q--央廚"
          />
        </div>

        <h4 style={{ margin: '24px 0 12px 0', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>選擇需要的食材與預估重量</h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
          {ingredients.map((ing) => (
            <div key={ing.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--bg-primary)' }}>
              <div style={{ fontWeight: '600' }}>{ing.name}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input
                  type="number"
                  step="any"
                  placeholder="輸入重量/數量"
                  className="form-control"
                  style={{ width: '140px', padding: '6px 12px' }}
                  value={cart[ing.id] || ''}
                  onChange={(e) => handleWeightChange(ing.id, e.target.value)}
                />
                <span style={{ fontWeight: '500', minWidth: '30px' }}>{ing.unit}</span>
              </div>
            </div>
          ))}
        </div>

        <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>提交訂單並列印 A4 備貨單</button>
      </form>
    </div>
  );
}
