import { GoogleGenAI } from '@google/genai';

/**
 * Analyzes an image of a community issue directly in the browser (Serverless).
 * 
 * @param {File} imageFile - The image uploaded by the user.
 * @returns {Promise<Object>} The structured analysis { category, severity, title, summary }
 */
export async function analyzeCommunityIssue(imageFile) {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  
  if (!apiKey) {
    console.warn("No VITE_GEMINI_API_KEY found in frontend/.env. Returning mock response.");
    return new Promise(resolve => {
      setTimeout(() => {
        resolve({
          title: "Infrastructure Issue Detected",
          summary: "An automated scan indicates a potential issue at this location.",
          category: "Other",
          severity: "Medium"
        });
      }, 1500);
    });
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    
    // Convert File to base64
    const base64String = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(imageFile);
    });

    const prompt = `Analyze this image of a community issue (like a pothole, broken streetlight, trash, etc).
    Provide a JSON response with the following keys:
    - title: A short, clear title (max 5 words).
    - summary: A 1-2 sentence description of the problem.
    - category: One of [Pothole, Streetlight, Waste, Water, Infrastructure, Other].
    - severity: One of [High, Medium, Low].
    Respond ONLY with the raw JSON object. Do not include markdown formatting.`;

    const result = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        prompt,
        {
          inlineData: {
            data: base64String,
            mimeType: imageFile.type
          }
        }
      ]
    });
    
    let rawText = result.text();
    rawText = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(rawText);

  } catch (error) {
    console.error('Error analyzing image natively:', error);
    throw new Error('Failed to analyze the issue with Gemini API.');
  }
}
