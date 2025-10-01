import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, parseISO, isValid } from 'date-fns';
import type { Component } from '../types';

/**
 * Utility function to merge class names using clsx and tailwind-merge
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format a date string to a readable format
 * Handles null/undefined dates and invalid date strings
 */
export function formatDate(dateString: string | null | undefined): string {
  if (!dateString) {
    return 'N/A';
  }

  try {
    const date = parseISO(dateString);
    if (!isValid(date)) {
      return 'Invalid Date';
    }
    return format(date, 'MMM dd, yyyy');
  } catch (error) {
    console.warn('Failed to format date:', dateString, error);
    return 'Invalid Date';
  }
}

/**
 * Get the appropriate color class for a component status
 * Handles unknown status values gracefully
 */
export function getStatusColor(status: Component['status']): string {
  const statusColors: Record<Component['status'], string> = {
    planning: 'bg-gray-100 text-gray-800 border-gray-200',
    in_development: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    review: 'bg-blue-100 text-blue-800 border-blue-200',
    production: 'bg-green-100 text-green-800 border-green-200',
    blocked: 'bg-red-100 text-red-800 border-red-200',
  };

  return statusColors[status] || 'bg-gray-100 text-gray-800 border-gray-200';
}

/**
 * Get the appropriate text color for a component status
 * Handles unknown status values gracefully
 */
export function getStatusTextColor(status: Component['status']): string {
  const statusTextColors: Record<Component['status'], string> = {
    planning: 'text-gray-600',
    in_development: 'text-yellow-600',
    review: 'text-blue-600',
    production: 'text-green-600',
    blocked: 'text-red-600',
  };

  return statusTextColors[status] || 'text-gray-600';
}

/**
 * Format a status for display (capitalize and replace underscores)
 */
export function formatStatus(status: Component['status']): string {
  return status
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Truncate text to a specified length with ellipsis
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) {
    return text;
  }
  return text.slice(0, maxLength) + '...';
}

/**
 * Generate a unique ID (simple implementation for client-side use)
 */
export function generateId(): string {
  return Math.random().toString(36).substr(2, 9);
}
