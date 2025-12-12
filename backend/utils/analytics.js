// Calculate averages for all numeric metrics
export function calculateAverages(data) {
  const numericFields = [
    'NPS_Score',
    'Overall_Satisfaction',
    'Agent_Mode_Rating',
    'Code_Completion_Rating',
    'Chat_Edit_Rating',
    'Next_Edit_Suggestions_Rating',
    'Model_Choice_Rating',
    'Enterprise_Features_Rating',
    'Performance_Rating',
    'Ease_of_Use_Rating'
  ];

  const averages = {};

  for (const field of numericFields) {
    const values = data.map(record => record[field]).filter(v => v !== null && v !== undefined);
    if (values.length > 0) {
      averages[field] = values.reduce((sum, val) => sum + val, 0) / values.length;
    } else {
      averages[field] = null;
    }
  }

  return averages;
}

// Calculate distributions
export function calculateDistributions(data) {
  const distributions = {};

  // NPS distribution (detractors 0-6, passives 7-8, promoters 9-10)
  const npsValues = data.map(r => r.NPS_Score).filter(v => v !== null && v !== undefined);
  distributions.NPS_Score = {
    detractors: npsValues.filter(v => v >= 0 && v <= 6).length,
    passives: npsValues.filter(v => v >= 7 && v <= 8).length,
    promoters: npsValues.filter(v => v >= 9 && v <= 10).length
  };

  // Rating distributions (1-5)
  const ratingFields = [
    'Overall_Satisfaction',
    'Agent_Mode_Rating',
    'Code_Completion_Rating',
    'Chat_Edit_Rating',
    'Next_Edit_Suggestions_Rating',
    'Model_Choice_Rating',
    'Enterprise_Features_Rating',
    'Performance_Rating',
    'Ease_of_Use_Rating'
  ];

  for (const field of ratingFields) {
    const values = data.map(r => r[field]).filter(v => v !== null && v !== undefined);
    distributions[field] = {
      1: values.filter(v => v === 1).length,
      2: values.filter(v => v === 2).length,
      3: values.filter(v => v === 3).length,
      4: values.filter(v => v === 4).length,
      5: values.filter(v => v === 5).length
    };
  }

  return distributions;
}

// Calculate segmented averages by language
export function calculateSegmentedAverages(data) {
  const languages = [...new Set(data.map(r => r.Primary_Language).filter(v => v))];
  const segmented = {};

  for (const language of languages) {
    const langData = data.filter(r => r.Primary_Language === language);
    segmented[language] = calculateAverages(langData);
  }

  return segmented;
}

