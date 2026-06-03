import React, { useState } from 'react';
import { ALLOWED_UNITS, convertToBase, calculatePrice } from '../utils/unitConverter';

export default function SellerDashboard({ user, products, refreshInventory }) {
  const [basket, setBasket] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [qtyInput, setQtyInput] = useState('');
  const [chosenUnit, setChosenUnit] = useState('g');

  const activeProductData = products.find(p => p.id === selectedProduct);
  const unitsPool = activeProductData ? ALLOWED_UNITS[activeProductData.baseUnit] : [];

  const addToBasket = () => {
    if (!activeProductData || !qtyInput) return;
    const baseQty = convertToBase(qtyInput, chosenUnit);
    const cost = calculatePrice(activeProductData.basePricePerUnit, qtyInput, chosenUnit);

    setBasket([...basket, {
      productId: activeProductData.id,
      name: activeProductData.name,
      orderedQuantity: parseFloat(qtyInput),
      orderedUnit: chosenUnit,
      convertedQtyBase: baseQty,
      calculatedPriceAtQty: cost
    }]);
  };

  const handleCheckout = async () => {
    const total = basket.reduce((acc, curr) => acc + curr.calculatedPriceAtQty, 0);
    await fetch('http://localhost:5000/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: user.id, items: basket, totalPrice: total })
    });
    setBasket([]);
    refreshInventory();
    alert("Quotation generated successfully!");
  };

  return (
    <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
      {/* Configurator Matrix Box */}
      <div class="bg-white p-6 rounded-xl border border-gray-200">
        <h3 class="text-lg font-bold mb-4 text-gray-800">Agent Interactive Calculator Panel</h3>
        <div class="space-y-4">
          <div>
            <label class="block text-xs font-bold text-gray-500 mb-1">Select Inventory Target Formula</label>
            <select class="w-full p-2 border rounded" value={selectedProduct} onChange={e => { setSelectedProduct(e.target.value); setChosenUnit('g'); }}>
              <option value="">-- Choose --</option>
              {products.map(p => <option key={p.id} value={p.id}>{p.name} (Available: {parseFloat(p.stockQuantity)} {p.baseUnit})</option>)}
            </select>
          </div>
          {activeProductData && (
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold text-gray-500 mb-1">Quantity Requested</label>
                <input type="number" class="w-full p-2 border rounded" value={qtyInput} onChange={e => setQtyInput(e.target.value)} />
              </div>
              <div>
                <label class="block text-xs font-bold text-gray-500 mb-1">Measurement Unit Choice</label>
                <select class="w-full p-2 border rounded" value={chosenUnit} onChange={e => setChosenUnit(e.target.value)}>
                  {unitsPool.map(u => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>
            </div>
          )}
          {activeProductData && qtyInput && (
            <div class="p-3 bg-indigo-50 border border-indigo-200 rounded text-sm text-indigo-900">
              <p>Dynamic Valuation Conversion Metrics:</p>
              <p class="font-bold">Calculated Line Total: ₹{calculatePrice(activeProductData.basePricePerUnit, qtyInput, chosenUnit).toFixed(2)} INR</p>
              <p class="text-xs text-gray-500">Internal Base Mass Deduction: {convertToBase(qtyInput, chosenUnit)} {activeProductData.baseUnit}</p>
            </div>
          )}
          <button onClick={addToBasket} class="w-full bg-slate-900 text-white font-semibold p-2 rounded">Commit to Current Quote Batch</button>
        </div>
      </div>

      {/* Cart Status and Checkout Entry */}
      <div class="bg-white p-6 rounded-xl border border-gray-200">
        <h3 class="text-lg font-bold mb-4 text-gray-800 font-mono">Quotation Manifest Pipeline</h3>
        {basket.map((item, index) => (
          <div key={index} class="p-2 border-b flex justify-between text-sm">
            <span>{item.name} ({item.orderedQuantity} {item.orderedUnit})</span>
            <span class="font-bold text-emerald-600">₹{item.calculatedPriceAtQty.toFixed(2)}</span>
          </div>
        ))}
        {basket.length > 0 && (
          <div class="mt-6">
            <button onClick={handleCheckout} class="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-lg transition shadow-md">
              Compile and Issue Master Invoice Order
            </button>
          </div>
        )}
      </div>
    </div>
  );
}