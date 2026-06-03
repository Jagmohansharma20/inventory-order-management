import React, { useState, useEffect } from 'react';
import AdminDashboard from './components/AdminDashboard';
import SellerDashboard from './components/SellerDashboard';
import BuyerDashboard from './components/BuyerDashboard';

const API_URL = 'http://localhost:5000/api';

export default function App() {
  const [user, setUser] = useState(null);
  const [selectedRole, setSelectedRole] = useState('BUYER');
  const [products, setProducts] = useState([]);

  const fetchProducts = () => {
  fetch(`${API_URL}/products`)
    .then(res => {
      if (!res.ok) throw new Error("Server error fetching products");
      return res.json();
    })
    .then(data => {
      // Force it to be an array even if the server returns something weird
      setProducts(Array.isArray(data) ? data : []);
    })
    .catch(err => {
      console.error("Error loading products: ", err);
      setProducts([]); // Fallback to safe empty array to prevent UI crashes
    });
};

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleLogin = async () => {
    const response = await fetch(`${API_URL}/auth/mock-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: selectedRole })
    });
    const loggedInUser = await response.json();
    setUser(loggedInUser);
  };

  if (!user) {
    return (
      <div class="min-h-screen flex items-center justify-center bg-slate-900">
        <div class="bg-white p-8 rounded-xl shadow-2xl max-w-md w-full">
          <h2 class="text-3xl font-bold text-center text-indigo-600 mb-2">AasaMedChem</h2>
          <p class="text-gray-500 text-center mb-6">Inventory & Quotation Terminal</p>
          
          <label class="block text-sm font-semibold text-gray-700 mb-2">Select Access Gate Profile</label>
          <select 
            class="w-full p-3 border border-gray-300 rounded-lg mb-6 bg-gray-50 text-gray-800 font-medium"
            value={selectedRole} 
            onChange={(e) => setSelectedRole(e.target.value)}
          >
            <option value="ADMIN">System Executive Administrator (Full Access)</option>
            <option value="SELLER">Field Accounts Agent / Seller</option>
            <option value="BUYER">Procurement Client Buyer Portal</option>
          </select>

          <button onClick={handleLogin} class="w-full bg-indigo-600 text-white font-bold py-3 rounded-lg hover:bg-indigo-700 transition">
            Initialize Workspace
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Top Bar Header Navigation */}
      <header class="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center shadow-xs">
        <div>
          <h1 class="text-xl font-bold tracking-tight text-gray-900">AasaMedChem Cloud Dashboard</h1>
          <p class="text-xs text-emerald-600 font-semibold">Active Profile: {user.name} ({user.role})</p>
        </div>
        <button onClick={() => setUser(null)} class="text-sm bg-gray-100 hover:bg-red-50 text-gray-600 hover:text-red-600 font-semibold px-4 py-2 rounded-lg transition">
          Exit Session
        </button>
      </header>

      {/* Dynamic Workspace Layout Rendering based on Role */}
      <main class="p-6 max-w-7xl mx-auto">
        {user.role === 'ADMIN' && <AdminDashboard products={products} refreshInventory={fetchProducts} />}
        {user.role === 'SELLER' && <SellerDashboard user={user} products={products} refreshInventory={fetchProducts} />}
        {user.role === 'BUYER' && <BuyerDashboard user={user} products={products} refreshInventory={fetchProducts} />}
      </main>
    </div>
  );
}