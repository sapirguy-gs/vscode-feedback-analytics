import { parse } from 'csv-parse/sync';

const REQUIRED_COLUMNS = [
  'ResponseID',
  'NPS_Score',
  'Overall_Satisfaction',
  'Agent_Mode_Rating',
  'Code_Completion_Rating',
  'Chat_Edit_Rating',
  'Next_Edit_Suggestions_Rating',
  'Model_Choice_Rating',
  'Enterprise_Features_Rating',
  'Performance_Rating',
  'Ease_of_Use_Rating',
  'What_Dont_You_Like',
  'What_Would_You_Like_Added',
  'General_Comments',
  'User_Type',
  'Experience_Level',
  'Company_Size',
  'Primary_Language'
];

export function uploadHandler(file) {
  if (!file) {
    throw new Error('No file uploaded');
  }

  // Parse CSV from buffer
  const csvContent = file.buffer.toString('utf-8');
  let records;
  
  try {
    records = parse(csvContent, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
      cast: false // We'll handle casting manually for validation
    });
  } catch (error) {
    throw new Error(`CSV parsing error: ${error.message}`);
  }

  // Validate headers
  const headers = Object.keys(records[0] || {});
  if (headers.length !== REQUIRED_COLUMNS.length) {
    throw new Error(`Expected ${REQUIRED_COLUMNS.length} columns, found ${headers.length}`);
  }

  for (const col of REQUIRED_COLUMNS) {
    if (!headers.includes(col)) {
      throw new Error(`Missing required column: ${col}`);
    }
  }

  // Process and validate data
  const processedRecords = records.map((record, index) => {
    const processed = { ...record };
    
    // Parse numeric fields
    const numericFields = {
      ResponseID: 'integer',
      NPS_Score: 'integer',
      Overall_Satisfaction: 'integer',
      Agent_Mode_Rating: 'integer',
      Code_Completion_Rating: 'integer',
      Chat_Edit_Rating: 'integer',
      Next_Edit_Suggestions_Rating: 'integer',
      Model_Choice_Rating: 'integer',
      Enterprise_Features_Rating: 'integer',
      Performance_Rating: 'integer',
      Ease_of_Use_Rating: 'integer'
    };

    for (const [field, type] of Object.entries(numericFields)) {
      const value = record[field]?.trim();
      if (value === '' || value === null || value === undefined) {
        processed[field] = null;
      } else {
        const parsed = type === 'integer' ? parseInt(value, 10) : parseFloat(value);
        if (isNaN(parsed)) {
          processed[field] = null;
        } else {
          // Validate ranges
          if (field === 'NPS_Score' && (parsed < 0 || parsed > 10)) {
            processed[field] = null;
          } else if (field !== 'ResponseID' && field !== 'NPS_Score' && 
                     numericFields[field] === 'integer' && (parsed < 1 || parsed > 5)) {
            processed[field] = null;
          } else {
            processed[field] = parsed;
          }
        }
      }
    }

    // Trim text fields
    const textFields = [
      'What_Dont_You_Like',
      'What_Would_You_Like_Added',
      'General_Comments',
      'User_Type',
      'Experience_Level',
      'Company_Size',
      'Primary_Language'
    ];
    
    for (const field of textFields) {
      processed[field] = record[field]?.trim() || '';
    }

    return processed;
  });

  // Extract distinct values for filters
  const distinctValues = {
    Primary_Language: [...new Set(processedRecords.map(r => r.Primary_Language).filter(v => v))],
    User_Type: [...new Set(processedRecords.map(r => r.User_Type).filter(v => v))],
    Experience_Level: [...new Set(processedRecords.map(r => r.Experience_Level).filter(v => v))],
    Company_Size: [...new Set(processedRecords.map(r => r.Company_Size).filter(v => v))]
  };

  const metadata = {
    rowCount: processedRecords.length,
    columns: REQUIRED_COLUMNS,
    distinctValues
  };

  return {
    data: processedRecords,
    metadata
  };
}

