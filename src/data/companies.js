import { parseCSV } from '../utils/csvParser';
import { loadCompaniesFromStorage, hasAdminChanges } from '../utils/dataStorage';
import { isSupabaseConfigured } from '../config/supabase';
import { checkMigrationStatus } from '../utils/csvMigration';

// Function to load companies - checks Supabase first, then admin changes, then CSV
export const loadCompaniesFromCSV = async () => {
  try {
    // If Supabase is configured, try to load from there first
    if (isSupabaseConfigured()) {
      console.log('Supabase configured, loading companies from database...');
      
      const supabaseCompanies = await loadCompaniesFromStorage();
      if (supabaseCompanies && supabaseCompanies.length > 0) {
        console.log('Successfully loaded', supabaseCompanies.length, 'companies from Supabase');
        return supabaseCompanies;
      } else {
        console.log('No companies found in Supabase, checking if migration is needed...');
        
        // Check if we need to migrate CSV data
        const status = await checkMigrationStatus();
        if (status.needsMigration) {
          console.log('Supabase table is empty, falling back to CSV data');
          console.log('Consider running the migration utility to populate Supabase');
        }
      }
    }
    
    // Fallback: Check if admin has made local changes
    if (hasAdminChanges()) {
      const adminCompanies = await loadCompaniesFromStorage();
      if (adminCompanies && adminCompanies.length > 0) {
        console.log('Loading companies from admin storage:', adminCompanies.length);
        return adminCompanies;
      }
    }
    
    // Final fallback: Load from CSV
    console.log('Loading companies from CSV...');
    const response = await fetch('/mc-network.csv');
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const csvContent = await response.text();
    console.log('CSV content loaded, length:', csvContent.length);
    
    // Parse the CSV data
    const parsedCompanies = parseCSV(csvContent);
    console.log('Parsed companies:', parsedCompanies.length);
    
    // Only return CSV companies if we have them
    if (parsedCompanies.length > 0) {
      console.log('Successfully loaded', parsedCompanies.length, 'companies from CSV');
      return parsedCompanies;
    } else {
      console.warn('No companies found in CSV');
      return [];
    }
  } catch (error) {
    console.error('Error loading company data:', error);
    
    // Emergency fallback: try to load from CSV even if other methods failed
    try {
      console.log('Attempting emergency CSV fallback...');
      const response = await fetch('/mc-network.csv');
      const csvContent = await response.text();
      const parsedCompanies = parseCSV(csvContent);
      console.log('Emergency fallback loaded', parsedCompanies.length, 'companies');
      return parsedCompanies;
    } catch (fallbackError) {
      console.error('Emergency fallback also failed:', fallbackError);
      return [];
    }
  }
};

// Start with empty array - components will load CSV data on mount
export const allCompanies = [];
