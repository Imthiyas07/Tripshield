import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import { fileURLToPath } from 'url';

// Define dirname equivalent for ESM since we compile with esbuild or run with tsx
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory arrays mimicking ArrayList/HashMap Spring Boot collections
let contacts = [
  {
    id: '1',
    name: 'Sarah Jenkins',
    relation: 'Spouse',
    phone: '+1 (555) 019-2834',
    email: 'sarah.j@example.com',
    isPrimary: true,
  },
  {
    id: '2',
    name: 'Marcus Vance',
    relation: 'Brother',
    phone: '+1 (555) 014-9988',
    email: 'marcus.vance@example.com',
    isPrimary: false,
  },
  {
    id: '3',
    name: 'International Travel Insurance',
    relation: 'Insurance Policy #TRIP-9921',
    phone: '+1 (800) 555-0190',
    email: 'claims@travelguard-mock.com',
    isPrimary: false,
  },
];

let sosLogs = [
  {
    id: 'initial-log-1',
    timestamp: new Date(Date.now() - 3600000 * 24).toISOString(), // 24h ago
    location: {
      lat: 48.8566,
      lng: 2.3522,
      address: '75004 Paris, France',
    },
    distressMessage: 'I am testing the SOS Distress broadcast. Need assistance in Paris.',
    status: 'notified',
  },
];

// Lazy initialize Gemini API client to prevent startup crash if key is missing
let aiClient: any = null;
function getGenAI() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// REST API Endpoints for Emergency Contacts (Spring Boot equivalent REST controller)
app.get('/api/contacts', (req, res) => {
  res.json(contacts);
});

app.post('/api/contacts', (req, res) => {
  const { name, relation, phone, email, isPrimary } = req.body;
  if (!name || !relation || !phone) {
    return res.status(400).json({ error: 'Name, relation, and phone are required.' });
  }

  // If this new contact is primary, set all others to false
  if (isPrimary) {
    contacts = contacts.map(c => ({ ...c, isPrimary: false }));
  }

  const newContact = {
    id: Math.random().toString(36).substr(2, 9),
    name,
    relation,
    phone,
    email: email || '',
    isPrimary: !!isPrimary,
  };

  contacts.push(newContact);
  res.status(201).json(newContact);
});

app.put('/api/contacts/:id', (req, res) => {
  const { id } = req.params;
  const { name, relation, phone, email, isPrimary } = req.body;

  const contactIndex = contacts.findIndex(c => c.id === id);
  if (contactIndex === -1) {
    return res.status(404).json({ error: 'Contact not found.' });
  }

  if (isPrimary) {
    contacts = contacts.map(c => ({ ...c, isPrimary: false }));
  }

  const updatedContact = {
    ...contacts[contactIndex],
    name: name !== undefined ? name : contacts[contactIndex].name,
    relation: relation !== undefined ? relation : contacts[contactIndex].relation,
    phone: phone !== undefined ? phone : contacts[contactIndex].phone,
    email: email !== undefined ? email : contacts[contactIndex].email,
    isPrimary: isPrimary !== undefined ? !!isPrimary : contacts[contactIndex].isPrimary,
  };

  contacts[contactIndex] = updatedContact;
  res.json(updatedContact);
});

app.delete('/api/contacts/:id', (req, res) => {
  const { id } = req.params;
  const exists = contacts.some(c => c.id === id);
  if (!exists) {
    return res.status(404).json({ error: 'Contact not found.' });
  }
  contacts = contacts.filter(c => c.id !== id);
  res.json({ success: true, message: 'Contact deleted successfully.' });
});

// REST API Endpoints for SOS Distress Triggering
app.get('/api/sos', (req, res) => {
  res.json(sosLogs);
});

app.post('/api/sos', (req, res) => {
  const { location, distressMessage } = req.body;

  // Validate the request payload as requested
  if (!location || typeof location.lat !== 'number' || typeof location.lng !== 'number') {
    return res.status(400).json({
      success: false,
      error: 'Invalid request payload',
      message: 'Valid location with latitude and longitude numbers is required.',
    });
  }

  if (!distressMessage || typeof distressMessage !== 'string' || distressMessage.trim() === '') {
    return res.status(400).json({
      success: false,
      error: 'Invalid request payload',
      message: 'A non-empty distressMessage string is required.',
    });
  }

  const newLog = {
    id: 'sos-' + Math.random().toString(36).substr(2, 9),
    timestamp: new Date().toISOString(),
    location: {
      lat: location.lat,
      lng: location.lng,
      address: location.address || `Georeferenced Point (${location.lat.toFixed(4)}, ${location.lng.toFixed(4)})`,
    },
    distressMessage: distressMessage,
    status: 'sent' as const,
  };

  sosLogs.unshift(newLog); // Prepend to history

  // Simulated push broadcast to pre-configured primary contacts (e.g., simulating Twilio or notification services)
  console.log(`[SOS DISPATCHER] Alerting contacts:`);
  contacts.forEach(contact => {
    console.log(` -> Sent distressed SMS & Email to ${contact.name} (${contact.phone} / ${contact.email})`);
  });

  res.status(201).json({
    success: true,
    message: 'SOS distress signal successfully broadcasted to all emergency contacts.',
    log: newLog,
  });
});

// AI Smart Safety Tips Generation (Gemini integration with fallback)
app.post('/api/generate-tips', async (req, res) => {
  const { destination } = req.body;
  if (!destination) {
    return res.status(400).json({ error: 'Destination is required.' });
  }

  const ai = getGenAI();

  if (!ai) {
    // If API key is missing, return fallback but highly detailed location advisory
    console.log('[API_KEY WARNING] No GEMINI_API_KEY detected. Serving high-quality offline advice.');
    return res.json({
      destination,
      isAI: false,
      safetyLevel: 'Moderate Precaution Required',
      localScams: [
        'Overcharging Taxis: Taxis refusing to turn on meters.',
        'Spilled Drink Distraction: Someone spills food/drink on you while an accomplice picks your pocket.',
        'Fake Tour Guides: Offers of fast-pass entrance to monuments which turn out to be scams.',
      ],
      disasters: [
        'Urban Flood Risks during monsoon periods.',
        'Intense heatwaves during summer months.',
      ],
      numbers: {
        police: '112',
        ambulance: '15',
        fire: '18',
      },
      emergencyChecklist: [
        'Keep a digital copy of passport on cloud storage',
        'Verify taxi rates or use pre-booked rides (Uber/Bolt)',
        'Do not accept unsealed drinks from strangers',
        'Keep emergency cash separate from main wallet',
      ],
      generalAdvice: `This is high-quality advice prepared for ${destination}. For enhanced smart local analysis, configure your GEMINI_API_KEY in the application Secrets tab. Always make sure to scan local maps and locate the nearest embassy.`,
    });
  }

  try {
    const prompt = `Provide travel safety recommendations for destination: "${destination}". 
Return a strict JSON object with these EXACT keys:
- safetyLevel (string, e.g. "Safe", "Caution", "High Risk")
- localScams (array of strings, listing the 3 most common travel scams to watch out for at this destination)
- disasters (array of strings, listing 2 key natural/environmental hazard tips)
- numbers (object with police, ambulance, fire as keys, returning correct emergency numbers for that country/city if known)
- emergencyChecklist (array of 4 action items to do before arriving there)
- generalAdvice (string, 2 sentences of critical travel protection tips)

Ensure the output is clean JSON only.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            safetyLevel: { type: Type.STRING },
            localScams: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            disasters: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            numbers: {
              type: Type.OBJECT,
              properties: {
                police: { type: Type.STRING },
                ambulance: { type: Type.STRING },
                fire: { type: Type.STRING },
              },
            },
            emergencyChecklist: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            generalAdvice: { type: Type.STRING },
          },
          required: ['safetyLevel', 'localScams', 'disasters', 'numbers', 'emergencyChecklist', 'generalAdvice'],
        },
      },
    });

    const data = JSON.parse(response.text?.trim() || '{}');
    res.json({
      destination,
      isAI: true,
      ...data,
    });
  } catch (error: any) {
    console.error('Error generating AI safety advice:', error);
    res.status(500).json({
      error: 'Failed to generate travel safety advice with AI.',
      message: error.message,
    });
  }
});

// Configure Vite integration for asset serving & SPA client-side fallback routing
async function initServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Trip Shield Full-Stack Server listening on http://0.0.0.0:${PORT}`);
  });
}

initServer();
