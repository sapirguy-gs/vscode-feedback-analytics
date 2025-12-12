# Survey Analytics Dashboard

A full-stack web application for analyzing survey responses from CSV files with advanced filtering, analytics, and AI-powered text insights.

## Features

- **CSV Upload**: Upload and parse survey response CSV files
- **Advanced Filtering**: Filter by Primary Language, User Type, Experience Level, and Company Size
- **Analytics Dashboard**: View KPI cards and distribution charts for all numeric metrics
- **AI Text Insights**: Analyze free-text responses using Ollama to extract themes

## Tech Stack

### Backend
- Node.js + Express
- Multer (file upload)
- csv-parse (CSV parsing)
- Ollama integration for text analysis

### Frontend
- React + Vite
- Recharts for data visualization
- Axios for API calls

## Setup

### Prerequisites

- Node.js (v18 or higher)
- Ollama installed and running locally (for text insights)

### Backend Setup

```bash
cd backend
npm install
npm start
```

The backend server will run on `http://localhost:4000`

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend will run on `http://localhost:5173`

### Ollama Setup

1. Install Ollama from https://ollama.ai
2. Pull the required model:
   ```bash
   ollama pull qwen2.5:7b-instruct
   ```
3. Ensure Ollama is running on `http://localhost:11434`

## CSV Format

The CSV file must include exactly these 18 columns:

- ResponseID (integer)
- NPS_Score (integer 0-10)
- Overall_Satisfaction (integer 1-5)
- Agent_Mode_Rating (integer 1-5)
- Code_Completion_Rating (integer 1-5)
- Chat_Edit_Rating (integer 1-5)
- Next_Edit_Suggestions_Rating (integer 1-5)
- Model_Choice_Rating (integer 1-5)
- Enterprise_Features_Rating (integer 1-5)
- Performance_Rating (integer 1-5)
- Ease_of_Use_Rating (integer 1-5)
- What_Dont_You_Like (text)
- What_Would_You_Like_Added (text)
- General_Comments (text)
- User_Type (text)
- Experience_Level (text)
- Company_Size (text)
- Primary_Language (text, required for filtering)

## API Endpoints

### POST /api/upload
Upload a CSV file for analysis.

**Request:** multipart/form-data with `csvFile` field

**Response:**
```json
{
  "rowCount": 100,
  "columns": [...],
  "distinctValues": {
    "Primary_Language": [...],
    "User_Type": [...],
    "Experience_Level": [...],
    "Company_Size": [...]
  }
}
```

### POST /api/analytics
Get analytics for filtered data.

**Request:**
```json
{
  "filters": {
    "Primary_Language": ["JavaScript", "Python"],
    "User_Type": ["Developer"],
    "Experience_Level": [],
    "Company_Size": []
  }
}
```

**Response:**
```json
{
  "averages": {...},
  "distributions": {...},
  "segmentedAveragesByLanguage": {...}
}
```

### POST /api/text-insights
Get AI-generated text insights.

**Request:** Same as /api/analytics

**Response:**
```json
{
  "What_Dont_You_Like": [
    {
      "theme": "Performance issues",
      "count": 15,
      "share": 25.5,
      "example": "Slow response times"
    }
  ],
  ...
}
```

## Running Tests

```bash
cd backend
npm test
```

## Notes

- CSV files are stored in memory only (not persisted to disk)
- Maximum file size: 10MB
- Filters are persisted in browser localStorage
- Primary Language filter is required for analytics and text insights

