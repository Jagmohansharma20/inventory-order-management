import React, { useState } from 'react';
import SellerDashboard from './SellerDashboard';

export default function BuyerDashboard({ user, products, refreshInventory }) {
  return (
    <div>
      <div class="mb-6 p-4 bg-emerald-50 text-emerald-800 rounded-lg border border-emerald-200 text-sm">
        Welcome to the Client Purchasing Portal. You can check stock pricing levels below and request quotation streams directly from our chemical inventory pipeline.
      </div>
      <SellerDashboard user={user} products={products} refreshInventory={refreshInventory} />
    </div>
  );
}