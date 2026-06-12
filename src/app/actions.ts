
'use client';

import type { SavedCustomer } from '@/lib/types';

export function filterCustomerSuggestions(
  customers: SavedCustomer[],
  query: string
): SavedCustomer[] {
  if (!query || query.length < 2) {
    return [];
  }
  try {
    const lowerCaseQuery = query.toLowerCase();
    
    const uniqueCustomers: { [key: string]: SavedCustomer } = {};

    customers.forEach(customer => {
        const clientName = customer.clientName?.toLowerCase() || '';
        const phone = customer.phone?.toLowerCase() || '';
        const address = customer.address?.toLowerCase() || '';

        if (clientName.includes(lowerCaseQuery) || phone.includes(lowerCaseQuery) || address.includes(lowerCaseQuery)) {
            const key = customer.clientName.toLowerCase();
            if (!uniqueCustomers[key]) {
                uniqueCustomers[key] = customer;
            }
        }
    });

    const suggestions = Object.values(uniqueCustomers);

    return suggestions.slice(0, 5);
  } catch (error) {
    console.error('Error getting customer suggestions:', error);
    return [];
  }
}
