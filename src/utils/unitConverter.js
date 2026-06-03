export const ALLOWED_UNITS = {
  g: ['g', 'kg'],
  mL: ['mL', 'L'],
  unit: ['unit']
};

export const convertToBase = (quantity, targetedUnit) => {
  const val = parseFloat(quantity);
  if (isNaN(val)) return 0;
  
  switch(targetedUnit) {
    case 'kg': return val * 1000; // to grams
    case 'L': return val * 1000;  // to mL
    default: return val;          // g, mL, unit stay same
  }
};

export const calculatePrice = (basePrice, quantity, inputUnit) => {
  const price = parseFloat(basePrice);
  const qty = parseFloat(quantity);
  if (isNaN(price) || !qty) return 0;

  // If base unit is per gram, and input is kg: total = price * (qty * 1000)
  if (inputUnit === 'kg' || inputUnit === 'L') {
    return price * (qty * 1000);
  }
  return price * qty;
};