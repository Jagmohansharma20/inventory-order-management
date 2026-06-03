import React, { useState, useEffect } from 'react';

export default function AdminDashboard({ products, refreshInventory }) {
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState({ name: '', sku: '', category: 'Chemicals', baseUnit: 'g', basePricePerUnit: '', stockQuantity: '' });

  const loadOrders = () => {
    fetch('http://localhost:5000/api/orders').then(res => res.json()).then(data => setOrders(data));
  };

  useEffect(() => { loadOrders(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await fetch('http://localhost:5000/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });
    refreshInventory();
    setForm({ name: '', sku: '', category: 'Chemicals', baseUnit: 'g', basePricePerUnit: '', stockQuantity: '' });
  };

  const handleUpdateStatus = async (id, status) => {
    await fetch(`http://localhost:5000/api/orders/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    loadOrders();
  };

  return (
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Product Creation Block */}
      <div class="bg-white p-6 rounded-xl border border-gray-200 shadow-xs h-fit">
        <h3 class="text-lg font-bold text-gray-800 mb-4">Provision New Molecular Formula</h3>
        <form onSubmit={handleCreate} class="space-y-4">
          <div>
            <label class="block text-xs font-bold text-gray-500 uppercase">Product Label/Name</label>
            <input type="text" class="w-full p-2 border rounded-md" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required/>
          </div>
          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="block text-xs font-bold text-gray-500 uppercase">SKU Reference</label>
              <input type="text" class="w-full p-2 border rounded-md" value={form.sku} onChange={e => setForm({...form, sku: e.target.value})} required/>
            </div>
            <div>
              <label class="block text-xs font-bold text-gray-500 uppercase">Dimension Base</label>
              <select class="w-full p-2 border rounded-md" value={form.baseUnit} onChange={e => setForm({...form, baseUnit: e.target.value})}>
                <option value="g">grams (g)</option>
                <option value="mL">milliliters (mL)</option>
                <option value="unit">Count Item (unit)</option>
              </select>
            </div>
          </div>
          <div>
            <label class="block text-xs font-bold text-gray-500 uppercase">Base Price per single base unit (INR)</label>
            <input type="number" step="0.0001" class="w-full p-2 border rounded-md" value={form.basePricePerUnit} onChange={e => setForm({...form, basePricePerUnit: e.target.value})} required/>
          </div>
          <div>
            <label class="block text-xs font-bold text-gray-500 uppercase">Initial Quantities Pool</label>
            <input type="number" step="0.000001" class="w-full p-2 border rounded-md" value={form.stockQuantity} onChange={e => setForm({...form, stockQuantity: e.target.value})} required/>
          </div>
          <button type="submit" class="w-full bg-indigo-600 text-white font-semibold p-2.js rounded-md hover:bg-indigo-700">Add to System Catalogue</button>
        </form>
      </div>

      {/* Complete Overview Tables Data */}
      <div class="lg:col-span-2 space-y-8">
        <div class="bg-white p-6 rounded-xl border border-gray-200">
          <h3 class="text-lg font-bold text-gray-800 mb-4">Stock Registry Realtime Status</h3>
          <table class="w-full text-left text-sm">
            <thead>
              <tr class="bg-gray-100 text-gray-600 uppercase text-xs">
                <th class="p-3">Product Spec</th>
                <th class="p-3">SKU</th>
                <th class="p-3">Price Rate base</th>
                <th class="p-3 text-right">Available Stock Vol.</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id} class="border-b">
                  <td class="p-3 font-semibold text-gray-900">{p.name}</td>
                  <td class="p-3 text-gray-500">{p.sku}</td>
                  <td class="p-3 text-indigo-600 font-semibold">₹{parseFloat(p.basePricePerUnit).toFixed(2)} / {p.baseUnit}</td>
                  <td class="p-3 text-right font-mono text-amber-600 font-bold">{parseFloat(p.stockQuantity).toFixed(4)} {p.baseUnit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Incoming Client Quotes Tracker */}
        <div class="bg-white p-6 rounded-xl border border-gray-200">
          <h3 class="text-lg font-bold text-gray-800 mb-4">Active Incoming Quotations Audit Stream</h3>
          {orders.map(order => (
            <div key={order.id} class="border p-4 rounded-lg mb-4 bg-gray-50">
              <div class="flex justify-between items-center mb-2">
                <div>
                  <span class="text-xs font-bold text-gray-400">ORDER UUID: #{order.id.slice(0,8)}</span>
                  <p class="text-sm font-semibold text-gray-700">Issued by Client Account: {order.user.name}</p>
                </div>
                <div class="flex gap-2">
                  <button onClick={() => handleUpdateStatus(order.id, 'APPROVED')} class="px-2.js py-1 bg-emerald-600 text-white text-xs rounded font-medium">Accept Quotation</button>
                  <button onClick={() => handleUpdateStatus(order.id, 'REJECTED')} class="px-2.js py-1 bg-rose-600 text-white text-xs rounded font-medium">Reject</button>
                </div>
              </div>
              {order.items.map(item => (
                <div key={item.id} class="text-xs bg-white p-2 border-l-4 border-indigo-500 rounded my-1 flex justify-between">
                  <span>{item.product.name} — Requested: <b>{parseFloat(item.orderedQuantity)} {item.orderedUnit}</b></span>
                  <span class="text-gray-500 font-mono">Calculated Metric Deductions: {parseFloat(item.convertedQtyBase)} {item.product.baseUnit}</span>
                  <span class="font-bold text-indigo-700">Subtotal: ₹{parseFloat(item.calculatedPriceAtQty).toFixed(2)}</span>
                </div>
              ))}
              <div class="text-right mt-2 text-sm font-bold text-gray-900">Aggregate Value: ₹{parseFloat(order.totalPrice).toFixed(2)} [Status: {order.status}]</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}