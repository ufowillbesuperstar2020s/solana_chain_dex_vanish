import React from 'react';
import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export const formatAmountByDecimal = (amount: number, decimal: number): number => {
  return Number(amount) / Math.pow(10, Number(decimal));
};

export const formatMC = (price: number | undefined): string => {
  if (price === undefined || price === null) return 'N/A';
  if (price >= 1e12) {
    return `${(price / 1e12).toFixed(2)}T`;
  } else if (price >= 1e9) {
    return `${(price / 1e9).toFixed(2)}B`;
  } else if (price >= 1e6) {
    return `${(price / 1e6).toFixed(2)}M`;
  } else if (price >= 1e3) {
    return `${(price / 1e3).toFixed(2)}K`;
  }
  return price.toFixed(2);
};

export const formatLongNumber = (
  num: number | undefined,
  format: 'string' | 'jsx' = 'string'
): string | JSX.Element => {
  if (num === undefined || num === null) {
    return format === 'jsx' ? React.createElement('span', null, 'N/A') : 'N/A';
  }

  // Handle large numbers first
  if (num >= 1e12) {
    const value = `${(num / 1e12).toFixed(3)}T`;
    return format === 'jsx' ? React.createElement('span', null, value) : value;
  } else if (num >= 1e9) {
    const value = `${(num / 1e9).toFixed(3)}B`;
    return format === 'jsx' ? React.createElement('span', null, value) : value;
  } else if (num >= 1e6) {
    const value = `${(num / 1e6).toFixed(3)}M`;
    return format === 'jsx' ? React.createElement('span', null, value) : value;
  } else if (num >= 1e3) {
    const value = `${(num / 1e3).toFixed(3)}K`;
    return format === 'jsx' ? React.createElement('span', null, value) : value;
  } else if (num >= 0.0001) {
    // For numbers >= 0.0001, use parseFloat to remove trailing zeros for JSX, regular formatting for string
    if (format === 'jsx') {
      return React.createElement('span', null, parseFloat(num.toFixed(3)));
    } else {
      if (num >= 1) {
        return num.toFixed(3);
      } else if (num >= 0.01) {
        return num.toFixed(4);
      } else {
        return num.toFixed(4);
      }
    }
  } else if (num > 0) {
    if (format === 'jsx') {
      // For very small numbers, show zero count as superscript
      const fixed = num.toFixed(num > 0.001 ? 3 : 8);
      const [, decimals] = fixed.split('.');
      let zeroCount = 0;
      for (const char of decimals) {
        if (char === '0') {
          zeroCount++;
        } else {
          break;
        }
      }

      const shortenedDigits = decimals.slice(zeroCount, zeroCount + 4);

      return React.createElement(
        'span',
        null,
        '0.0',
        React.createElement('span', { className: 'align-center text-[9px]' }, zeroCount),
        shortenedDigits
      );
    } else {
      if (num >= 0.00001) {
        return num.toFixed(5);
      } else {
        // For extremely small numbers, use scientific notation
        return num.toExponential(3);
      }
    }
  }

  const value = num.toFixed(3);
  return format === 'jsx' ? React.createElement('span', null, value) : value;
};

export const formatAge = (dateString: string | undefined): string => {
  // If dateString is undefined or invalid, return 'N/A'
  if (!dateString) return 'N/A';

  // Parse the ISO date string into a Date object
  const addedDate = new Date(dateString);
  if (isNaN(addedDate.getTime())) return 'N/A'; // Invalid date check

  // Current time
  const now = new Date(); // Current date: March 12, 2025, per system context

  // Difference in milliseconds
  const diffMs = now.getTime() - addedDate.getTime();
  const diffSeconds = Math.floor(diffMs / 1000);

  const ONE_HOUR = 3600; // 60 * 60
  const ONE_DAY = 86400; // 24 * 60 * 60
  const ONE_MONTH = 2592000; // 30 * 24 * 60 * 60 (approx. 30 days)

  // Convert to hours
  const hours = diffSeconds / ONE_HOUR;

  if (hours < 24) {
    return `${Math.floor(hours)}H`;
  }

  // Convert to days
  const days = diffSeconds / ONE_DAY;

  if (days < 30) {
    // Less than 30 days, show in days (e.g., "3d")
    return `${Math.floor(days)}D`;
  }

  // Convert to months
  const months = diffSeconds / ONE_MONTH;

  // Show in months (e.g., "1m", "3m", "13m")
  return `${Math.floor(months)}M`;
};

export const getDateRange = (from: string | Date | undefined, to: string | Date | undefined = new Date()): string => {
  if (!from) return 'N/A';

  const fromDate = new Date(from);
  const toDate = new Date(to);

  // Check if the dates are valid
  if (isNaN(fromDate.getTime()) || isNaN(toDate.getTime())) return 'N/A';

  const diffMs = toDate.getTime() - fromDate.getTime();

  // Handle negative differences (if from is after to)
  if (diffMs < 0) return 'N/A';

  const minutes = Math.floor(diffMs / (1000 * 60));
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (days > 0) {
    return `${days}d`;
  } else if (hours > 0) {
    return `${hours}h`;
  } else if (minutes > 0) {
    return `${minutes}m`;
  } else {
    return '<1m';
  }
};

export const formatPercent = (percent: number | undefined): string => {
  if (percent === undefined || percent === null) return 'N/A';
  return percent.toFixed(3);
};

export const truncateAddress = (address: string | undefined): string => {
  if (!address) return 'N/A';
  return `${address.slice(0, 4)}...${address.slice(-4)}`;
};

export const shrinkAddress = (address: string, num: number): string => {
  if (address.length <= 10) {
    return address; // Return the original address if it's already short enough
  }
  const start = address.slice(0, num); // First 4 characters
  const end = address.slice(-num); // Last 4 characters
  return `${start}…${end}`; // Combine them with an ellipsis
};

export const debounce = <T extends (...args: any[]) => any>(func: T, wait: number) => {
  let timeout: NodeJS.Timeout | null = null;

  const debouncedFn = (...args: Parameters<T>) => {
    if (timeout) {
      clearTimeout(timeout);
    }

    return new Promise<ReturnType<T>>((resolve) => {
      timeout = setTimeout(() => {
        resolve(func(...args));
      }, wait);
    });
  };

  debouncedFn.cancel = () => {
    if (timeout) {
      clearTimeout(timeout);
      timeout = null;
    }
  };

  return debouncedFn;
};

export const decodeJWT = (token: string): { exp: number; iat: number; [key: string]: any } | null => {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) {
      return null;
    }

    const payload = parts[1];
    const decoded = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(decoded);
  } catch (error) {
    console.error('Error decoding JWT token:', error);
    return null;
  }
};

export const isTokenExpired = (token: string): boolean => {
  try {
    const decoded = decodeJWT(token);
    if (!decoded || !decoded.exp) {
      return true;
    }

    const currentTime = Math.floor(Date.now() / 1000);
    return decoded.exp < currentTime;
  } catch (error) {
    console.error('Error checking token expiration:', error);
    return true;
  }
};

export const validateToken = (token: string | null): boolean => {
  if (!token || typeof token !== 'string' || token.length < 10) {
    return false;
  }

  return !isTokenExpired(token);
};

export const saveStorageSettings = (key: string, settings: any): void => {
  try {
    if (typeof window !== 'undefined') {
      localStorage.setItem(`settings_${key}`, JSON.stringify(settings));
    }
  } catch (error) {
    console.warn('Failed to save settings to localStorage:', error);
  }
};

export const loadStorageSettings = <T>(key: string, defaultSettings: T): T => {
  try {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(`settings_${key}`);
      if (saved) {
        return { ...defaultSettings, ...JSON.parse(saved) };
      }
    }
  } catch (error) {
    console.warn('Failed to load settings from localStorage:', error);
  }
  return defaultSettings;
};

export const removeStorageSettings = (key: string): void => {
  try {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(`settings_${key}`);
    }
  } catch (error) {
    console.warn('Failed to remove settings from localStorage:', error);
  }
};
