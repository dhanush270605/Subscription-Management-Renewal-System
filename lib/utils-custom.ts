export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

export const formatCurrencyShort = (value: number): string => {
  if (value >= 10000000) return `₹${(value / 10000000).toFixed(1)}Cr`;
  if (value >= 100000)   return `₹${(value / 100000).toFixed(1)}L`;
  if (value >= 1000)     return `₹${(value / 1000).toFixed(1)}K`;
  return `₹${value.toFixed(0)}`;
};

export const formatDate = (dateString: string): string => {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-IN', {
    year: 'numeric', month: 'short', day: 'numeric',
  }).format(date);
};

export const formatDateFull = (dateString: string): string => {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short', year: 'numeric', month: 'short',
    day: 'numeric', hour: '2-digit', minute: '2-digit',
  }).format(date);
};

export const getStatusColor = (status: string): string => {
  switch (status) {
    case 'active':      return 'text-teal';
    case 'paused':      return 'text-yellow-400';
    case 'cancelled':   return 'text-red-500';
    case 'success':     return 'text-teal';
    case 'failed':      return 'text-red-500';
    case 'running':     return 'text-blue-400';
    case 'paid':        return 'text-teal';
    case 'pending':     return 'text-yellow-400';
    case 'overdue':     return 'text-red-500';
    default:            return 'text-gray-mid';
  }
};

export const getStatusBgColor = (status: string): string => {
  switch (status) {
    case 'active':      return 'bg-teal/10 text-teal';
    case 'paused':      return 'bg-yellow-500/10 text-yellow-400';
    case 'cancelled':   return 'bg-red-500/10 text-red-500';
    case 'success':     return 'bg-teal/10 text-teal';
    case 'failed':      return 'bg-red-500/10 text-red-500';
    case 'running':     return 'bg-blue-500/10 text-blue-400';
    case 'paid':        return 'bg-teal/10 text-teal';
    case 'pending':     return 'bg-yellow-500/10 text-yellow-400';
    case 'overdue':     return 'bg-red-500/10 text-red-500';
    default:            return 'bg-gray-dark text-gray-mid';
  }
};

export const getPriorityColor = (priority: string): string => {
  switch (priority) {
    case 'critical': return 'text-red-500';
    case 'high':     return 'text-orange-500';
    case 'medium':   return 'text-yellow-400';
    case 'low':      return 'text-green-500';
    default:         return 'text-gray-mid';
  }
};

export const getPriorityBgColor = (priority: string): string => {
  switch (priority) {
    case 'critical': return 'bg-red-500/10 text-red-500';
    case 'high':     return 'bg-orange-500/10 text-orange-500';
    case 'medium':   return 'bg-yellow-500/10 text-yellow-400';
    case 'low':      return 'bg-green-500/10 text-green-500';
    default:         return 'bg-gray-dark text-gray-mid';
  }
};

export const formatDuration = (seconds: number): string => {
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  if (minutes < 60) return `${minutes}m ${remainingSeconds}s`;
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${hours}h ${remainingMinutes}m`;
};

export const searchFilter = (items: any[], query: string, fields: string[]): any[] => {
  if (!query) return items;
  const lowerQuery = query.toLowerCase();
  return items.filter(item =>
    fields.some(field => {
      const value = item[field];
      return value && value.toString().toLowerCase().includes(lowerQuery);
    })
  );
};
