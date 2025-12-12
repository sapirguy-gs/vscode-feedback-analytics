import { useState } from 'react';
import axios from 'axios';
import './CSVUpload.css';

function CSVUpload({ onUploadSuccess }) {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [metadata, setMetadata] = useState(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setError(null);
      setMetadata(null);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a CSV file');
      return;
    }

    setUploading(true);
    setError(null);
    setMetadata(null);

    const formData = new FormData();
    formData.append('csvFile', file);

    try {
      const response = await axios.post('http://localhost:4000/api/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      setMetadata(response.data);
      onUploadSuccess(response.data);
    } catch (err) {
      if (err.response && err.response.data && err.response.data.error) {
        setError(err.response.data.error);
      } else if (err.message) {
        setError(err.message);
      } else {
        setError('Upload failed. Please try again.');
      }
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="csv-upload">
      <div className="upload-widget">
        <h2>Upload CSV File</h2>
        <div className="upload-controls">
          <input
            type="file"
            accept=".csv,text/csv"
            onChange={handleFileChange}
            disabled={uploading}
            id="csv-file-input"
          />
          <button
            onClick={handleUpload}
            disabled={!file || uploading}
            className="upload-button"
          >
            {uploading ? 'Uploading...' : 'Upload'}
          </button>
        </div>

        {file && (
          <div className="file-info">
            Selected: {file.name} ({(file.size / 1024).toFixed(2)} KB)
          </div>
        )}

        {error && (
          <div className="upload-error">
            <strong>Error:</strong> {error}
          </div>
        )}

        {metadata && (
          <div className="upload-success">
            <strong>Success!</strong> Parsed {metadata.rowCount} rows with {metadata.columns.length} columns.
          </div>
        )}
      </div>
    </div>
  );
}

export default CSVUpload;

