import { calculateAverages, calculateDistributions, calculateSegmentedAverages } from '../utils/analytics.js';

export function analyticsHandler(csvData, filters) {
  // Validate required filter
  if (!filters.Primary_Language || 
      (Array.isArray(filters.Primary_Language) && filters.Primary_Language.length === 0) ||
      filters.Primary_Language === '') {
    throw new Error('Primary_Language filter is required');
  }

  // Normalize filters
  const normalizedFilters = {
    Primary_Language: Array.isArray(filters.Primary_Language) 
      ? filters.Primary_Language 
      : [filters.Primary_Language],
    User_Type: filters.User_Type && (
      Array.isArray(filters.User_Type) 
        ? (filters.User_Type.length > 0 ? filters.User_Type : null)
        : filters.User_Type
    ) || null,
    Experience_Level: filters.Experience_Level && (
      Array.isArray(filters.Experience_Level)
        ? (filters.Experience_Level.length > 0 ? filters.Experience_Level : null)
        : filters.Experience_Level
    ) || null,
    Company_Size: filters.Company_Size && (
      Array.isArray(filters.Company_Size)
        ? (filters.Company_Size.length > 0 ? filters.Company_Size : null)
        : filters.Company_Size
    ) || null
  };
  
  // Convert single values to arrays for optional filters
  if (normalizedFilters.User_Type && !Array.isArray(normalizedFilters.User_Type)) {
    normalizedFilters.User_Type = [normalizedFilters.User_Type];
  }
  if (normalizedFilters.Experience_Level && !Array.isArray(normalizedFilters.Experience_Level)) {
    normalizedFilters.Experience_Level = [normalizedFilters.Experience_Level];
  }
  if (normalizedFilters.Company_Size && !Array.isArray(normalizedFilters.Company_Size)) {
    normalizedFilters.Company_Size = [normalizedFilters.Company_Size];
  }

  // Filter data
  const filteredData = csvData.filter(record => {
    // Primary_Language is required, so it should always have values
    if (!normalizedFilters.Primary_Language || normalizedFilters.Primary_Language.length === 0) {
      return false;
    }
    if (!normalizedFilters.Primary_Language.includes(record.Primary_Language)) {
      return false;
    }
    if (normalizedFilters.User_Type && normalizedFilters.User_Type.length > 0 && !normalizedFilters.User_Type.includes(record.User_Type)) {
      return false;
    }
    if (normalizedFilters.Experience_Level && normalizedFilters.Experience_Level.length > 0 && !normalizedFilters.Experience_Level.includes(record.Experience_Level)) {
      return false;
    }
    if (normalizedFilters.Company_Size && normalizedFilters.Company_Size.length > 0 && !normalizedFilters.Company_Size.includes(record.Company_Size)) {
      return false;
    }
    return true;
  });

  if (filteredData.length === 0) {
    throw new Error('No data matches the selected filters');
  }

  // Calculate analytics
  const averages = calculateAverages(filteredData);
  const distributions = calculateDistributions(filteredData);
  const segmentedAveragesByLanguage = calculateSegmentedAverages(filteredData);

  return {
    averages,
    distributions,
    segmentedAveragesByLanguage
  };
}

