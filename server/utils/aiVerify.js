const fs = require('fs');
const path = require('path');
const { GoogleGenAI } = require('@google/genai');

const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
const UPLOADS_DIR = path.resolve(__dirname, '../uploads');

const MIME_TYPES = {
  '.pdf': 'application/pdf',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
};

function resolveUploadPath(filePath) {
  if (!filePath || typeof filePath !== 'string') return null;

  const normalized = filePath.replace(/\\/g, '/').replace(/^\/+/, '');
  const candidateFromUploads = normalized.startsWith('uploads/')
    ? path.resolve(__dirname, '..', normalized)
    : path.resolve(UPLOADS_DIR, normalized);

  if (fs.existsSync(candidateFromUploads)) {
    return candidateFromUploads;
  }

  const byBasename = path.resolve(UPLOADS_DIR, path.basename(normalized));
  if (fs.existsSync(byBasename)) {
    return byBasename;
  }

  return null;
}

function getMimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  return MIME_TYPES[ext] || null;
}

function parseJsonResponse(rawText) {
  if (!rawText || typeof rawText !== 'string') {
    throw new Error('Empty response from Gemini');
  }
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  const parsed = JSON.parse(cleaned);
  return {
    name: typeof parsed.name === 'string' && parsed.name.trim() ? parsed.name.trim() : null,
    annualIncome:
      typeof parsed.annualIncome === 'number' && Number.isFinite(parsed.annualIncome)
        ? parsed.annualIncome
        : null,
    cgpaOrPercentage:
      typeof parsed.cgpaOrPercentage === 'number' && Number.isFinite(parsed.cgpaOrPercentage)
        ? parsed.cgpaOrPercentage
        : null,
  };
}

async function extractDocumentFields(ai, filePath, docLabel) {
  const resolvedPath = resolveUploadPath(filePath);
  if (!resolvedPath) {
    throw new Error(`Document file not found for ${docLabel}`);
  }

  const mimeType = getMimeType(resolvedPath);
  if (!mimeType) {
    throw new Error(`Unsupported file type for ${docLabel}`);
  }

  const fileBuffer = await fs.promises.readFile(resolvedPath);
  const base64Data = fileBuffer.toString('base64');

  const prompt = [
    `Extract scholarship verification fields from this ${docLabel} document.`,
    'Return ONLY valid JSON with these exact keys and no extra text:',
    '{ "name": string or null, "annualIncome": number or null, "cgpaOrPercentage": number or null }',
    'For annualIncome, return the numeric annual income in INR (digits only, no commas or currency symbol).',
    'For cgpaOrPercentage, return the numeric CGPA or percentage value.',
  ].join('\n');

  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: [
      {
        role: 'user',
        parts: [
          { inlineData: { mimeType, data: base64Data } },
          { text: prompt },
        ],
      },
    ],
    config: {
      responseMimeType: 'application/json',
    },
  });

  const text =
    response?.text ||
    response?.candidates?.[0]?.content?.parts?.[0]?.text ||
    '';

  return parseJsonResponse(text);
}

function namesMatch(entered, found) {
  if (!entered || !found) return false;
  const a = String(entered).trim().toLowerCase();
  const b = String(found).trim().toLowerCase();
  if (!a || !b) return false;
  return a.includes(b) || b.includes(a);
}

function incomeMatches(entered, found) {
  if (entered === null || entered === undefined || found === null || found === undefined) {
    return false;
  }
  const enteredNum = Number(entered);
  const foundNum = Number(found);
  if (!Number.isFinite(enteredNum) || !Number.isFinite(foundNum)) return false;
  if (enteredNum === 0) return foundNum === 0;
  return Math.abs(foundNum - enteredNum) <= enteredNum * 0.05;
}

function scoreMatches(enteredCgpa, enteredPercentage, foundScore) {
  if (foundScore === null || foundScore === undefined) return false;
  const foundNum = Number(foundScore);
  if (!Number.isFinite(foundNum)) return false;

  // Percentage scale (> 10): within 2
  if (foundNum > 10) {
    const targetPct = Number(enteredPercentage ?? enteredCgpa);
    if (!Number.isFinite(targetPct) || targetPct <= 10) return false;
    return Math.abs(foundNum - targetPct) <= 2;
  }

  // CGPA scale (<= 10): within 0.2
  const targetCgpa = Number(enteredCgpa);
  if (!Number.isFinite(targetCgpa)) return false;
  return Math.abs(foundNum - targetCgpa) <= 0.2;
}

function findDocument(documents = [], kind) {
  const normalize = (str) => String(str || '').toLowerCase().replace(/[\s_-]/g, '');
  if (kind === 'incomeCertificate') {
    return documents.find((d) => {
      const t = normalize(d.docType);
      return t === 'incomecertificate' || t.includes('income');
    });
  }
  if (kind === 'marksheet') {
    return documents.find((d) => {
      const t = normalize(d.docType);
      return t === 'marksheet' || t.includes('marksheet');
    });
  }
  return null;
}

async function verifyStudentDocuments(user) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return { ok: false, reason: 'GEMINI_API_KEY is not configured' };
  }

  const documents = Array.isArray(user?.documents) ? user.documents : [];
  const incomeDoc = findDocument(documents, 'incomeCertificate');
  const marksheetDoc = findDocument(documents, 'marksheet');

  if (!incomeDoc || !marksheetDoc) {
    return { ok: false, reason: 'Required documents (incomeCertificate and marksheet) not found' };
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const [incomeData, marksheetData] = await Promise.all([
      extractDocumentFields(ai, incomeDoc.filePath, 'income certificate'),
      extractDocumentFields(ai, marksheetDoc.filePath, 'marksheet'),
    ]);

    const enteredName = user?.profile?.personal?.fullName || user?.name || '';
    const enteredIncome = user?.profile?.family?.annualIncome ?? null;
    const enteredCgpa = user?.profile?.education?.cgpa ?? null;
    const enteredPercentage = user?.profile?.education?.percentage ?? null;

    const foundName = incomeData.name || marksheetData.name || null;
    const foundIncome = incomeData.annualIncome;
    const foundScore = marksheetData.cgpaOrPercentage;

    const nameOk =
      namesMatch(enteredName, incomeData.name || marksheetData.name) &&
      (!incomeData.name || namesMatch(enteredName, incomeData.name)) &&
      (!marksheetData.name || namesMatch(enteredName, marksheetData.name));

    const incomeOk = incomeMatches(enteredIncome, foundIncome);
    const scoreOk = scoreMatches(enteredCgpa, enteredPercentage, foundScore);

    const aiChecks = [
      {
        field: 'Full Name',
        entered: enteredName || 'Not provided',
        found: foundName || 'Not detected',
        match: nameOk,
      },
      {
        field: 'Annual Family Income',
        entered: enteredIncome !== null ? String(enteredIncome) : 'Not provided',
        found: foundIncome !== null ? String(foundIncome) : 'Not detected',
        match: incomeOk,
      },
      {
        field: 'CGPA / Percentage',
        entered:
          enteredCgpa !== null
            ? String(enteredCgpa)
            : enteredPercentage !== null
            ? String(enteredPercentage)
            : 'Not provided',
        found: foundScore !== null ? String(foundScore) : 'Not detected',
        match: scoreOk,
      },
    ];

    const allMatch = aiChecks.every((c) => c.match);
    const status = allMatch ? 'ai_verified' : 'ai_flagged';

    return { ok: true, status, aiChecks };
  } catch (error) {
    console.error('Gemini verification failed:', error);
    return {
      ok: false,
      reason: error?.message || 'AI verification failed',
    };
  }
}

module.exports = {
  verifyStudentDocuments,
};
