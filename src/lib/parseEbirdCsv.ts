import Papa from 'papaparse';
import { EBirdObservation } from './types';

export const parseEbirdCsv = async (file: File): Promise<EBirdObservation[]> => {
  try {
    const text = await file.text();
    const lines = text.split('\n');
    
    // Find the actual header line
    let headerIdx = 0;
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].toLowerCase().includes('latitude') || lines[i].toLowerCase().includes('submission id')) {
        headerIdx = i;
        break;
      }
    }
    
    // Create a new string starting from the true header row
    const cleanedText = lines.slice(headerIdx).join('\n');

    return new Promise((resolve, reject) => {
      Papa.parse(cleanedText, {
        header: true,
        skipEmptyLines: true,
        transformHeader: (header) => header.trim(),
        complete: (results) => {
          const data = results.data as any[];
          
          if (data.length === 0) {
            return reject(new Error("The file is completely empty or data could not be found."));
          }

          const observations: EBirdObservation[] = data.map((row) => ({
            submissionId: row['Submission ID'] || '',
            commonName: row['Common Name'] || '',
            scientificName: row['Scientific Name'] || '',
            taxonomicOrder: row['Taxonomic Order'] || '',
            count: row['Count'] || 'X',
            stateProvince: row['State/Province'] || '',
            county: row['County'] || '',
            location: row['Location'] || '',
            latitude: parseFloat(row['Latitude']),
            longitude: parseFloat(row['Longitude']),
            date: row['Date'] || '',
            time: row['Time'] || '',
          })).filter(obs => !isNaN(obs.latitude) && !isNaN(obs.longitude));
          
          if (observations.length === 0) {
            const foundHeaders = Object.keys(data[0] || {}).join(", ");
            return reject(new Error(`Could not find 'Latitude' and 'Longitude' columns. Found columns: ${foundHeaders}`));
          }
          
          resolve(observations);
        },
        error: (error: Error) => {
          reject(error);
        }
      });
    });
  } catch (err) {
    throw err;
  }
};
