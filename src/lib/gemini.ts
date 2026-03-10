import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function analyzeAdsData(data: any[], fileType: string) {
  // Filter data to keep only potentially relevant columns to reduce token count
  const relevantKeywords = ['campaign', 'ad group', 'keyword', 'cost', 'conv', 'roas', 'ctr', 'cpc', 'impressions', 'clicks', 'status', 'budget', 'search lost', 'rank', 'impr.'];
  
  const filteredData = data.slice(0, 100).map(row => {
    const newRow: any = {};
    Object.keys(row).forEach(key => {
      const lowerKey = key.toLowerCase();
      if (relevantKeywords.some(kw => lowerKey.includes(kw))) {
        newRow[key] = row[key];
      }
    });
    // If no relevant columns found, keep the whole row (fallback)
    return Object.keys(newRow).length > 0 ? newRow : row;
  });

  const prompt = `
    Ești un expert senior în Google Ads. Analizează datele din raportul (${fileType}) folosind modelele Hagakure și Modern Search Excellence.
    
    Hagakure: Consolidare structură, Smart Bidding (tCPA/tROAS), DSA, Broad Match + Smart Bidding.
    Modern Search Excellence: Calitate conversii, Semnale audiență, Creative Excellence (RSA).
    
    Răspunsul tău trebuie să fie în limba ROMÂNĂ și să includă:
    1. Sumar executiv strategic.
    2. Scor performanță (0-100).
    3. Analiză pe indicatori (Conversii, CPC, ROAS, CTR, Cost, etc.) cu VALORI REALE.
    4. Recomandări strategice globale.
    5. Plan de acțiune pas-cu-pas.
    6. Date top 5 campanii.
    
    Date:
    ${JSON.stringify(filteredData)}
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            score: { type: Type.NUMBER },
            metrics: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  label: { type: Type.STRING },
                  value: { type: Type.STRING },
                  numericValue: { type: Type.NUMBER },
                  trend: { type: Type.STRING, enum: ["up", "down", "stable"] },
                  action: { type: Type.STRING },
                  description: { type: Type.STRING },
                  chartData: { type: Type.ARRAY, items: { type: Type.NUMBER } }
                }
              }
            },
            topPerformers: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  conversions: { type: Type.NUMBER },
                  cost: { type: Type.NUMBER },
                  roas: { type: Type.NUMBER },
                  ctr: { type: Type.NUMBER }
                }
              }
            },
            strategicRecommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
            improvementDetails: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  area: { type: Type.STRING },
                  howToImprove: { type: Type.STRING }
                }
              }
            },
            suggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
            insights: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["summary", "score", "metrics", "strategicRecommendations", "improvementDetails", "topPerformers"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("AI a returnat un răspuns gol.");
    
    return JSON.parse(text);
  } catch (error: any) {
    console.error("Gemini analysis error:", error);
    // Return a structured error object that the UI can handle
    return {
      summary: `Eroare la analiză: ${error.message || "Problemă de conexiune cu AI"}. Te rugăm să încerci din nou cu un fișier mai mic sau verifică conexiunea.`,
      score: 0,
      metrics: [],
      strategicRecommendations: ["Reîncearcă analiza peste câteva momente."],
      improvementDetails: [],
      suggestions: [],
      insights: [],
      topPerformers: [],
      isError: true
    };
  }
}

export async function analyzeComparativeData(reports: any[]) {
  // Filter data for each report
  const relevantKeywords = ['campaign', 'ad group', 'keyword', 'cost', 'conv', 'roas', 'ctr', 'cpc', 'impressions', 'clicks', 'status', 'budget', 'search lost', 'rank', 'impr.'];
  
  const filteredReports = reports.map(report => {
    const filteredData = report.data.slice(0, 50).map((row: any) => {
      const newRow: any = {};
      Object.keys(row).forEach(key => {
        const lowerKey = key.toLowerCase();
        if (relevantKeywords.some(kw => lowerKey.includes(kw))) {
          newRow[key] = row[key];
        }
      });
      return Object.keys(newRow).length > 0 ? newRow : row;
    });
    return { filename: report.filename, data: filteredData };
  });

  const prompt = `
    Ești un consultant senior Google Ads de elită. Efectuează o analiză comparativă profundă între următoarele ${reports.length} rapoarte/audituri.
    
    Obiective Strategice:
    - Aplică modelele Hagakure și Modern Search Excellence pentru a compara eficiența structurilor.
    - Identifică campaniile/conturile "winner" și explică de ce performează mai bine conform celor două modele.
    - Evidențiază diferențele critice de eficiență (ROAS, CPA, CTR, Conversion Rate, CPC, Cost/Conv).
    - Transfer de know-how: Ce strategii din rapoartele bune pot fi aplicate celorlalte?
    - Compară direct metricile între rapoarte folosind numele lor reale.
    - Acordă un scor separat pentru Hagakure și Modern Search Excellence pentru fiecare raport.
    
    Răspunsul tău trebuie să fie în ROMÂNĂ.
    
    Date:
    ${JSON.stringify(filteredReports)}
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING, description: "Sumar comparativ detaliat în română" },
            comparisons: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  metric: { type: Type.STRING },
                  winner: { type: Type.STRING, description: "Numele raportului/campaniei câștigătoare" },
                  details: { type: Type.STRING, description: "Explicație în română" }
                }
              }
            },
            chartData: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  reportName: { type: Type.STRING },
                  ctr: { type: Type.NUMBER },
                  roas: { type: Type.NUMBER },
                  convRate: { type: Type.NUMBER },
                  cpc: { type: Type.NUMBER },
                  costPerConv: { type: Type.NUMBER },
                  conversions: { type: Type.NUMBER },
                  hagakureScore: { type: Type.NUMBER },
                  searchExcellenceScore: { type: Type.NUMBER }
                }
              },
              description: "Date numerice comparabile pentru grafice între rapoarte"
            },
            strategicRecommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
            auditSummary: { type: Type.STRING, description: "Un sumar de nivel înalt al tuturor auditurilor comparate" }
          },
          required: ["summary", "comparisons", "strategicRecommendations", "auditSummary", "chartData"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("AI a returnat un răspuns gol.");
    return JSON.parse(text);
  } catch (error: any) {
    console.error("Gemini comparative analysis error:", error);
    return { 
      summary: `Eroare la analiza comparativă: ${error.message || "Problemă de conexiune"}.`, 
      comparisons: [], 
      strategicRecommendations: ["Te rugăm să încerci din nou cu mai puține rapoarte sau date mai puține."], 
      auditSummary: "Eroare de procesare.", 
      chartData: [],
      isError: true 
    };
  }
}

export async function analyzeImage(base64Image: string) {
  const prompt = `
    Analizează acest screenshot al unui dashboard Google Ads. 
    Extrage indicatorii cheie precum Conversii, CPC, ROAS, Cost și CTR.
    Oferă insight-uri strategice și sugestii de îmbunătățire bazate pe modelele Hagakure și Search Excellence.
    Răspunsul tău trebuie să fie în limba ROMÂNĂ.
  `;
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: {
        parts: [
          { text: prompt },
          { inlineData: { mimeType: "image/png", data: base64Image.split(',')[1] || base64Image } }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING, description: "Sumar al analizei imaginii în română" },
            metrics: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  label: { type: Type.STRING },
                  value: { type: Type.STRING }
                }
              }
            },
            suggestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Sugestii de optimizare în română"
            }
          },
          required: ["summary", "metrics", "suggestions"]
        }
      }
    });
    
    const text = response.text;
    if (!text) throw new Error("AI a returnat un răspuns gol.");
    return JSON.parse(text);
  } catch (error: any) {
    console.error("Gemini image analysis error:", error);
    return { 
      summary: `Eroare la analizarea imaginii: ${error.message || "Problemă de conexiune"}.`, 
      metrics: [], 
      suggestions: ["Încearcă să încarci un screenshot mai clar sau un fișier CSV/Excel."],
      isError: true
    };
  }
}
