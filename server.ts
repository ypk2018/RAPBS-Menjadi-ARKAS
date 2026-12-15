import express from 'express';
import { fileURLToPath } from 'url';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '10mb' }));

const PORT = process.env.PORT || 3000;

// Initialize GoogleGenAI server-side
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// API endpoint for AI-powered RAPBS 2026 to ARKAS 2027 conversion & prioritization
app.post('/api/arkas/analyze', async (req, res) => {
  try {
    const { rapbs2026, ministryAllocation, schoolProfile } = req.body;

    const prompt = `
Anda adalah Konsultan Keuangan dan Perencanaan Sekolah Ahli di Indonesia yang sangat berpengalaman dalam penyusunan ARKAS (Aplikasi Rencana Kegiatan dan Anggaran Sekolah) berbasis Standar Nasional Pendidikan (SNP).

Berikut adalah data RAPBS Tahun 2026:
${JSON.stringify(rapbs2026 || [], null, 2)}

Alokasi Dana RKAS Kementerian yang sudah tersedia / cair:
Rp ${Number(ministryAllocation || 33000000).toLocaleString('id-ID')} (Rp 33.000.000)

Profil Sekolah:
${JSON.stringify(schoolProfile || { name: "SDN / SMAN Contoh", students: 350 }, null, 2)}

Tugas Anda:
1. Analisis RAPBS Tahun 2026 (kegiatan, realisasi, dan komponen BOSP / sumber dana).
2. Sortir dan tentukan prioritas utama kegiatan untuk ARKAS Tahun 2027 dengan fokus pada:
   - Peningkatan Mutu Pembelajaran & Literasi/Numerasi
   - Pemeliharaan Sarana Prasarana Sekolah Esensial
   - Kegiatan Asesmen / Evaluasi Pembelajaran
   - Pengembangan Kapasitas Guru & Tenaga Kependidikan
3. Alokasikan total dana RKAS Kementerian sebesar Rp 33.000.000 secara proporsional ke dalam kegiatan-kegiatan prioritas 2027 tersebut (sesuai kode rekening ARKAS / 8 Standar Nasional Pendidikan).
4. Berikan rekomendasi strategis untuk Kepala Sekolah dalam transisi dari RAPBS 2026 ke ARKAS 2027.

Berikan jawaban dalam format JSON murni dengan struktur berikut:
{
  "summary": "Ringkasan analisis transisi RAPBS 2026 ke ARKAS 2027...",
  "ministryAllocationTotal": 33000000,
  "strategicRecommendations": [
    "Rekomendasi 1...",
    "Rekomendasi 2..."
  ],
  "prioritizedActivities2027": [
    {
      "id": "ACT-01",
      "code": "5.1.2.01.01",
      "snpStandard": "Standar Proses & Kompetensi Lulusan",
      "activityName": "Pengadaan Buku Referensi & Modul Literasi Digital",
      "description": "Pengadaan bahan bacaan bermutu untuk penguatan literasi siswa kelas awal.",
      "priorityScore": 95,
      "urgency": "Tinggi",
      "allocation": 12000000,
      "justification": "Sangat penting untuk rapor pendidikan literasi."
    }
  ],
  "budgetComparison": {
    "totalRapbs2026": 125000000,
    "totalArkas2027Planned": 150000000,
    "ministryCovered": 33000000,
    "localBOSOrOther": 117000000
  }
}
Pastikan output benar-benar JSON valid tanpa markdown backticks tambahan di luar jika memungkinkan, atau parseable.
`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction: 'Anda adalah sistem AI perencanaan keuangan pendidikan Indonesia yang akurat, profesional, dan menghasilkan format JSON valid.',
        responseMimeType: 'application/json',
      },
    });

    const textResult = response.text || '{}';
    let parsedData;
    try {
      // Clean potential markdown blocks
      const cleanJson = textResult.replace(/```json/g, '').replace(/```/g, '').trim();
      parsedData = JSON.parse(cleanJson);
    } catch (parseErr) {
      console.error('Failed to parse JSON from Gemini:', textResult);
      parsedData = {
        summary: textResult,
        ministryAllocationTotal: 33000000,
        strategicRecommendations: ["Fokus pada pemenuhan Standar Nasional Pendidikan dan prioritas Rapor Pendidikan."],
        prioritizedActivities2027: [],
        budgetComparison: { totalRapbs2026: 125000000, totalArkas2027Planned: 150000000, ministryCovered: 33000000, localBOSOrOther: 117000000 }
      };
    }

    res.json({ success: true, data: parsedData });
  } catch (error: any) {
    console.error('Gemini API Error:', error);
    res.status(500).json({ success: false, error: error.message || 'Gagal memproses analisis AI.' });
  }
});

// API endpoint to parse uploaded RAPBS text/document data using Gemini
app.post('/api/arkas/parse-upload', async (req, res) => {
  try {
    const { rawText } = req.body;

    if (!rawText || typeof rawText !== 'string') {
      return res.status(400).json({ success: false, error: 'Teks dokumen RAPBS tidak valid atau kosong.' });
    }

    const prompt = `
Anda adalah sistem AI pemroses dokumen keuangan sekolah (RAPBS) Indonesia.
Tugas Anda adalah membaca teks dokumen RAPBS yang diunggah pengguna di bawah ini, lalu mengekstrak pos-pos kegiatan anggaran ke dalam format JSON array yang terstruktur.

Teks Dokumen RAPBS:
"""
${rawText.slice(0, 15000)}
"""

Ekstrak dan kembalikan JSON murni dengan format array of object berikut:
[
  {
    "id": "U-01",
    "code": "5.1.2.01.01",
    "category": "Kegiatan Pembelajaran",
    "activityName": "Nama kegiatan...",
    "volume": "Volume kegiatan...",
    "unitCost": 50000,
    "total2026": 10000000,
    "snp": "Standar Proses"
  }
]
Pastikan hanya mengembalikan JSON valid tanpa tambahan teks lain.
`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction: 'Anda adalah ekstraktor data keuangan sekolah yang presisi.',
        responseMimeType: 'application/json',
      },
    });

    const textResult = response.text || '[]';
    let parsedItems;
    try {
      const cleanJson = textResult.replace(/```json/g, '').replace(/```/g, '').trim();
      parsedItems = JSON.parse(cleanJson);
    } catch (e) {
      parsedItems = [];
    }

    res.json({ success: true, items: parsedItems });
  } catch (error: any) {
    console.error('Parse Upload Error:', error);
    res.status(500).json({ success: false, error: error.message || 'Gagal memproses file RAPBS.' });
  }
});


// Vite middleware integration for development
if (process.env.NODE_ENV !== 'production') {
  const { createServer: createViteServer } = await import('vite');
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });
  app.use(vite.middlewares);
} else {
  app.use(express.static(path.join(__dirname, 'dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'dist', 'index.html'));
  });
}

app.listen(Number(PORT), '0.0.0.0', () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`);
});
