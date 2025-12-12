import { calculateAverages, calculateDistributions, calculateSegmentedAverages } from '../utils/analytics.js';

describe('Analytics Functions', () => {
  const mockData = [
    {
      ResponseID: 1,
      NPS_Score: 9,
      Overall_Satisfaction: 5,
      Agent_Mode_Rating: 4,
      Code_Completion_Rating: 5,
      Chat_Edit_Rating: 3,
      Next_Edit_Suggestions_Rating: 4,
      Model_Choice_Rating: 5,
      Enterprise_Features_Rating: 4,
      Performance_Rating: 5,
      Ease_of_Use_Rating: 4,
      Primary_Language: 'JavaScript'
    },
    {
      ResponseID: 2,
      NPS_Score: 7,
      Overall_Satisfaction: 4,
      Agent_Mode_Rating: 3,
      Code_Completion_Rating: 4,
      Chat_Edit_Rating: 5,
      Next_Edit_Suggestions_Rating: 3,
      Model_Choice_Rating: 4,
      Enterprise_Features_Rating: 3,
      Performance_Rating: 4,
      Ease_of_Use_Rating: 5,
      Primary_Language: 'Python'
    },
    {
      ResponseID: 3,
      NPS_Score: 5,
      Overall_Satisfaction: 3,
      Agent_Mode_Rating: 2,
      Code_Completion_Rating: 3,
      Chat_Edit_Rating: 2,
      Next_Edit_Suggestions_Rating: 2,
      Model_Choice_Rating: 3,
      Enterprise_Features_Rating: 2,
      Performance_Rating: 3,
      Ease_of_Use_Rating: 3,
      Primary_Language: 'JavaScript'
    },
    {
      ResponseID: 4,
      NPS_Score: null,
      Overall_Satisfaction: 5,
      Agent_Mode_Rating: null,
      Code_Completion_Rating: 5,
      Chat_Edit_Rating: 5,
      Next_Edit_Suggestions_Rating: 5,
      Model_Choice_Rating: 5,
      Enterprise_Features_Rating: 5,
      Performance_Rating: 5,
      Ease_of_Use_Rating: 5,
      Primary_Language: 'Python'
    }
  ];

  describe('calculateAverages', () => {
    test('calculates correct averages for numeric fields', () => {
      const averages = calculateAverages(mockData);

      // NPS_Score: (9 + 7 + 5) / 3 = 7
      expect(averages.NPS_Score).toBeCloseTo(7, 2);

      // Overall_Satisfaction: (5 + 4 + 3 + 5) / 4 = 4.25
      expect(averages.Overall_Satisfaction).toBeCloseTo(4.25, 2);

      // Agent_Mode_Rating: (4 + 3 + 2) / 3 = 3 (one null excluded)
      expect(averages.Agent_Mode_Rating).toBeCloseTo(3, 2);
    });

    test('handles null values correctly', () => {
      const dataWithNulls = [
        { NPS_Score: null, Overall_Satisfaction: 5 },
        { NPS_Score: 8, Overall_Satisfaction: null }
      ];
      
      const averages = calculateAverages(dataWithNulls);
      expect(averages.NPS_Score).toBe(8);
      expect(averages.Overall_Satisfaction).toBe(5);
    });

    test('returns null for fields with no valid values', () => {
      const dataWithAllNulls = [
        { NPS_Score: null, Overall_Satisfaction: null }
      ];
      
      const averages = calculateAverages(dataWithAllNulls);
      expect(averages.NPS_Score).toBeNull();
      expect(averages.Overall_Satisfaction).toBeNull();
    });
  });

  describe('calculateDistributions', () => {
    test('calculates NPS distribution correctly', () => {
      const distributions = calculateDistributions(mockData);
      
      expect(distributions.NPS_Score.detractors).toBe(1); // score 5
      expect(distributions.NPS_Score.passives).toBe(1); // score 7
      expect(distributions.NPS_Score.promoters).toBe(1); // score 9
    });

    test('calculates rating distributions correctly', () => {
      const distributions = calculateDistributions(mockData);
      
      // Overall_Satisfaction: [5, 4, 3, 5]
      expect(distributions.Overall_Satisfaction[1]).toBe(0);
      expect(distributions.Overall_Satisfaction[2]).toBe(0);
      expect(distributions.Overall_Satisfaction[3]).toBe(1);
      expect(distributions.Overall_Satisfaction[4]).toBe(1);
      expect(distributions.Overall_Satisfaction[5]).toBe(2);
    });

    test('excludes null values from distributions', () => {
      const distributions = calculateDistributions(mockData);
      // NPS_Score has one null, so only 3 values counted
      const total = distributions.NPS_Score.detractors + 
                   distributions.NPS_Score.passives + 
                   distributions.NPS_Score.promoters;
      expect(total).toBe(3);
    });
  });

  describe('calculateSegmentedAverages', () => {
    test('calculates averages segmented by language', () => {
      const segmented = calculateSegmentedAverages(mockData);
      
      expect(segmented).toHaveProperty('JavaScript');
      expect(segmented).toHaveProperty('Python');
      
      // JavaScript: 2 records (NPS: 9, 5 -> avg 7)
      expect(segmented.JavaScript.NPS_Score).toBeCloseTo(7, 2);
      
      // Python: 2 records (NPS: 7, null -> avg 7)
      expect(segmented.Python.NPS_Score).toBe(7);
    });

    test('handles single language correctly', () => {
      const singleLangData = mockData.filter(d => d.Primary_Language === 'JavaScript');
      const segmented = calculateSegmentedAverages(singleLangData);
      
      expect(Object.keys(segmented)).toHaveLength(1);
      expect(segmented.JavaScript).toBeDefined();
    });
  });
});

