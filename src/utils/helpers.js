export const formatPercent = (value) => `${Number(value || 0).toFixed(2)}%`;
export const formatDate = (value) => new Date(value).toLocaleDateString();
