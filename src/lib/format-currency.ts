// Los precios casi siempre son enteros: los centavos solo aparecen si existen
export const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount);
};
