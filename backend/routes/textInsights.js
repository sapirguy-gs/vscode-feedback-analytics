import axios from 'axios';

const OLLAMA_BASE_URL = 'http://localhost:11434';
const DEFAULT_MODEL = 'qwen2.5:7b-instruct';

const TEXT_FIELDS = [
  'What_Dont_You_Like',
  'What_Would_You_Like_Added',
  'General_Comments'
];

export async function textInsightsHandler(csvData, filters) {
  // Validate required filter
  if (!filters.Primary_Language || 
      (Array.isArray(filters.Primary_Language) && filters.Primary_Language.length === 0) ||
      filters.Primary_Language === '') {
    throw new Error('Primary_Language filter is required');
  }

  // Normalize filters (same logic as analytics)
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

  const insights = {};
  const errors = {};

  for (const field of TEXT_FIELDS) {
    const texts = filteredData
      .map(r => r[field])
      .filter(t => t && t.trim().length > 0);

    if (texts.length === 0) {
      insights[field] = [];
      continue;
    }

    try {
      const themes = await analyzeTextThemes(texts, field);
      insights[field] = themes;
    } catch (error) {
      console.error(`Error analyzing ${field}:`, error);
      insights[field] = [];
      errors[field] = error.message;
    }
  }

  return {
    insights,
    errors: Object.keys(errors).length > 0 ? errors : null
  };
}

async function analyzeTextThemes(texts, fieldName) {
  const prompt = `Analyze the following survey responses for "${fieldName}" and identify the top 5 themes.

Return ONLY valid JSON (no markdown, no explanation) in this exact format:
{
  "themes": [
    {
      "theme": "theme name",
      "count": number,
      "share": number (percentage 0-100),
      "example": "example quote"
    }
  ]
}

Survey responses:
${texts.map((t, i) => `${i + 1}. ${t}`).join('\n')}

JSON:`;

  try {
    const response = await axios.post(`${OLLAMA_BASE_URL}/api/generate`, {
      model: DEFAULT_MODEL,
      prompt: prompt,
      stream: false,
      format: 'json'
    }, {
      timeout: 30000 // 30 second timeout
    });

    const responseText = response.data.response || '';
    // Extract JSON from response (handle cases where model adds extra text)
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON found in response');
    }

    const parsed = JSON.parse(jsonMatch[0]);
    
    // Validate and format response
    if (!parsed.themes || !Array.isArray(parsed.themes)) {
      return [];
    }

    return parsed.themes.slice(0, 5).map(theme => ({
      theme: theme.theme || 'Unknown',
      count: typeof theme.count === 'number' ? theme.count : 0,
      share: typeof theme.share === 'number' ? theme.share : 0,
      example: theme.example || ''
    }));
  } catch (error) {
    if (error.code === 'ECONNREFUSED' || error.code === 'ECONNRESET' || 
        (error.message && error.message.includes('ECONNREFUSED')) ||
        (error.response === undefined && error.request !== undefined)) {
      throw new Error('Ollama is not running. Please start Ollama and ensure it is accessible at http://localhost:11434');
    }
    if (error.response) {
      throw new Error(`Ollama API error: ${error.response.status} - ${error.response.statusText}`);
    }
    throw new Error(`Text analysis failed: ${error.message}`);
  }
}

