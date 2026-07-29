import React, { useState, useEffect } from 'react';

const API_BASE = 'https://vegetable-order-system.onrender.com/api';

export default function AdminDashboard() {
  const [ingredients, setIngredients] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Form state
  const [name, setName] = useState('');
  const [unit, setUnit] = useState('斤');
  const [defaultPrice, setDefaultPrice] = useState('');
  const [editingId, setEditingId] = useState(null);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    try {
      if (editingId) {
        // Update
        const res = await fetch(`${API_BASE}/ingredients/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, unit, defaultPrice })
        });
        if (res.ok) {
          alert('食材更新成功！');
          setEditingId(null);
        }
      } else {
        // Create
        const res = await fetch(`${API_BASE}/ingredients`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, unit, defaultPrice })
        });
        if (res.ok) {
          alert('新增食材成功！');
        }
      }
      
      setName('');
      setUnit('斤');
      setDefaultPrice('');
      fetchIngredients();
    } catch (err) {
      console.error('Error saving ingredient:', err);
      alert('儲存失敗');
    }
  };

  const handleEdit = (ing) => {
    setEditingId(ing.id);
    setName(ing.name);
    setUnit(ing.unit);
    setDefaultPrice(ing.defaultPrice);
  };

  const handleDelete = async (id) => {
    if (!confirm('您確定要刪除此食材嗎？')) return;

    try {
      const res = await fetch(`${API_BASE}/ingredients/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        alert('食材已刪除');
        fetchIngredients();
      }
    } catch (err) {
      console.error('Error deleting ingredient:', err);
      alert('刪除失敗');
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setName('');
    setUnit('斤');
    setDefaultPrice('');
  };

  if (loading) return <div>載入中...</div>;

  return (
    <div className="grid-cols-2">
      {/* Left Column: Form */}
      <div className="card">
        <h3 style={{ marginTop: 0, marginBottom: '20px' }}>
          {editingId ? '✏️ 編輯食材' : '➕ 新增常用食材'}
        </h3>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">食材名稱</label>
            <input
              type="text"
              className="form-control"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="例如: 高麗菜"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">預設計價單位</label>
            <select
              className="form-control"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
            >
              <option value="斤">斤</option>
              <option value="顆">顆</option>
              <option value="包">包</option>
              <option value="箱">箱</option>
              <option value="袋">袋</option>
              <option value="公斤">公斤</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">預設單價 (元) — 可留空為0</label>
            <input
              type="number"
              className="form-control"
              value={defaultPrice}
              onChange={(e) => setDefaultPrice(e.target.value)}
              placeholder="例如: 35"
              step="any"
            />
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
              {editingId ? '儲存變更' : '新增食材'}
            </button>
            {editingId && (
              <button type="button" className="btn btn-secondary" onClick={handleCancelEdit}>
                取消
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Right Column: Inventory Table */}
      <div className="card">
        <h3 style={{ marginTop: 0, marginBottom: '20px' }}>📋 常用食材清單</h3>
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>食材名稱</th>
                <th>計價單位</th>
                <th>預設單價</th>
                <th style={{ width: '120px', textAlign: 'center' }}>操作</th>
              </tr>
            </thead>
            <tbody>
              {ingredients.map((ing) => (
                <tr key={ing.id}>
                  <td style={{ fontWeight: '600' }}>{ing.name}</td>
                  <td><span className="badge badge-picking">{ing.unit}</span></td>
                  <td>${ing.defaultPrice} 元</td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                      <button
                        className="btn btn-secondary"
                        style={{ padding: '4px 8px', fontSize: '0.85rem' }}
                        onClick={() => handleEdit(ing)}
                      >
                        編輯
                      </button>
                      <button
                        className="btn btn-danger"
                        style={{ padding: '4px 8px', fontSize: '0.85rem' }}
                        onClick={() => handleDelete(ing.id)}
                      >
                        刪除
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
