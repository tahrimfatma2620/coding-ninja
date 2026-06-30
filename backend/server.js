import express from 'express';
import cors from 'cors';
import multer from 'multer';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import fs from 'fs';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Setup Multer for handling multipart/form-data (image uploads)
const upload = multer({ dest: 'uploads/' });

// Initialize Gemini API
const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

// Endpoint for analyzing community issues
app.post('/api/analyze-issue', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No image uploaded' });

    console.log(`Received image: ${req.file.originalname}, Size: ${req.file.size} bytes`);

    if (ai) {
       const fileData = fs.readFileSync(req.file.path);
       const base64Data = fileData.toString('base64');
       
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
              data: base64Data,
              mimeType: req.file.mimetype
            }
          }
         ]
       });
       
       let rawText = result.text();
       rawText = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
       
       const aiResponse = JSON.parse(rawText);
       fs.unlinkSync(req.file.path);
       res.json(aiResponse);

    } else {
       console.log("No GEMINI_API_KEY found. Returning mock response.");
       fs.unlinkSync(req.file.path);
       setTimeout(() => {
         res.json({
           title: "Large Pothole Detected",
           summary: "A significant pothole is visible on the road surface, potentially causing damage to vehicles.",
           category: "Pothole",
           severity: "High"
         });
       }, 1500);
    }
  } catch (error) {
    console.error('Error analyzing image:', error);
    if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    res.status(500).json({ error: 'Failed to analyze image' });
  }
});

// Endpoint for insights
app.post('/api/insights', async (req, res) => {
  try {
    const { issues } = req.body;
    
    if (ai && issues && issues.length > 0) {
      const prompt = `You are an AI city planner. Analyze the following list of active community issues: ${JSON.stringify(issues)}. 
      Based on this data, provide a predictive insight report formatted as a JSON object with:
      - overallHealth: A short phrase describing the community health (e.g. "Needs Attention").
      - primaryConcern: The most common issue category.
      - prediction: A 2-sentence prediction of what might happen if these issues aren't fixed (e.g., "Unresolved water leaks will likely lead to road erosion in the coming weeks").
      - recommendation: A 1-sentence actionable recommendation for city officials.
      Respond ONLY with the raw JSON object, no markdown.`;

      const result = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
      });
      let rawText = result.text();
      rawText = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
      res.json(JSON.parse(rawText));
    } else {
      setTimeout(() => {
        res.json({
          overallHealth: "Requires Maintenance",
          primaryConcern: "Infrastructure",
          prediction: "If the current potholes are not addressed before the rainy season, they are likely to expand, causing significant traffic delays and vehicle damage.",
          recommendation: "Prioritize road resurfacing in the central district."
        });
      }, 1500);
    }
  } catch (error) {
    console.error('Error generating insights:', error);
    res.status(500).json({ error: 'Failed to generate insights' });
  }
});

// Endpoint for uploading resolution proof (photo/video)
app.post('/api/upload-proof', upload.single('proof'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    
    // Read the file and convert to base64 so it works perfectly in the demo
    const fileData = fs.readFileSync(req.file.path);
    const base64Data = `data:${req.file.mimetype};base64,${fileData.toString('base64')}`;
    
    // Clean up local file since we are sending it as base64
    fs.unlinkSync(req.file.path);
    
    res.json({ 
      success: true, 
      proofUrl: base64Data
    });
  } catch (error) {
    console.error('Error uploading proof:', error);
    res.status(500).json({ error: 'Failed to upload proof' });
  }
});

app.listen(PORT, () => {
  console.log(`Backend server is running on http://localhost:${PORT}`);
});
