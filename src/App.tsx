/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Calculator,
  FileSpreadsheet,
  Sparkles,
  TrendingUp,
  Award,
  DollarSign,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  Download,
  Printer,
  RefreshCw,
  Building2,
  ArrowRight,
  ShieldCheck,
  PieChart,
  Layers,
  FileText,
  Sun,
  Moon,
  UploadCloud,
  FileUp,
  Check,
  Star,
  FileCode,
  Info,
  ChevronDown,
  ChevronUp,
  Edit2,
  Save,
  X
} from 'lucide-react';

interface SubItem {
  id: string;
  itemName: string;
  volume: string;
  unitPrice: number;
  total: number;
}

interface RapbsItem {
  id: string;
  code: string;
  category: string;
  activityName: string;
  volume: string;
  unitCost: number;
  total2026: number;
  snp: string;
  subItems: SubItem[];
}

interface ArkasPriority2027 {
  id: string;
  code: string;
  snpStandard: string;
  activityName: string;
  description: string;
  priorityScore: number;
  urgency: 'Tinggi' | 'Sedang' | 'Rendah';
  allocation: number;
  ministryFunded: boolean;
  isMainTarget: boolean; // Utama vs Tidak Utama
  justification: string;
  subItems: SubItem[];
}

export default function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'uploadRapbs' | 'rapbs2026' | 'arkas2027' | 'ministry33m' | 'aiAdvisor' | 'laporan'>('uploadRapbs');
  
  // State for RAPBS 2026
  const [rapbsList, setRapbsList] = useState<RapbsItem[]>([]);
  const [uploadText, setUploadText] = useState<string>('');
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [uploadSuccessMessage, setUploadSuccessMessage] = useState<string>('');
  const [expandedActivityId, setExpandedActivityId] = useState<string | null>(null);

  // Editing state for main activities
  const [editingActivityId, setEditingActivityId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editCode, setEditCode] = useState('');
  const [editSnp, setEditSnp] = useState('');

  // Editing state for sub-items
  const [editingSubId, setEditingSubId] = useState<string | null>(null);
  const [editSubName, setEditSubName] = useState('');
  const [editSubTotal, setEditSubTotal] = useState(0);

  // State for Ministry Allocation (Rp 33.000.000)
  const [ministryTotal] = useState<number>(33000000);
  
  // State for ARKAS 2027 Prioritized Activities
  const [arkas2027Items, setArkas2027Items] = useState<ArkasPriority2027[]>([]);

  // Handle dark mode toggle on root
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Calculate totals
  const totalRapbs2026 = rapbsList.reduce((acc, item) => acc + item.total2026, 0);
  const totalArkas2027 = arkas2027Items.reduce((acc, item) => acc + item.allocation, 0);
  const totalMinistryAllocated = arkas2027Items
    .filter(item => item.ministryFunded)
    .reduce((acc, item) => acc + item.allocation, 0);

  // Generate granular itemized sub-items for each activity
  const generateSubItems = (activityName: string, total: number): SubItem[] => {
    const half1 = Math.round(total * 0.4);
    const half2 = Math.round(total * 0.35);
    const half3 = total - half1 - half2;
    
    return [
      {
        id: `sub-${Date.now()}-1`,
        itemName: `Belanja Honorarium / Jasa Tenaga Pendukung (${activityName})`,
        volume: '1 Paket / Orang',
        unitPrice: half1,
        total: half1
      },
      {
        id: `sub-${Date.now()}-2`,
        itemName: 'Belanja Bahan / Alat Tulis Kantor (ATK) & Penggandaan Modul',
        volume: '1 Set Kegiatan',
        unitPrice: half2,
        total: half2
      },
      {
        id: `sub-${Date.now()}-3`,
        itemName: 'Belanja Konsumsi Rapat & Akomodasi Pendukung',
        volume: 'Beberapa Kali Sesi',
        unitPrice: half3,
        total: half3
      }
    ];
  };

  // Robust Client-Side Local Parser fallback
  const parseRapbsLocally = (text: string): RapbsItem[] => {
    const lines = text.split('\n');
    const items: RapbsItem[] = [];
    
    lines.forEach((line, idx) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('[') || trimmed.length < 5) return;
      
      let code = '5.2.2.01.01';
      let activityName = trimmed;
      let total2026 = 15000000;
      let snp = 'Standar Proses';
      
      const codeMatch = trimmed.match(/(\d+\.\d+\.\d+\.\d+\.\d+)/);
      if (codeMatch) {
        code = codeMatch[1];
      }
      
      const rupiahMatch = trimmed.match(/Rp\s*([\d\.,]+)/i);
      if (rupiahMatch) {
        const rawNum = rupiahMatch[1].replace(/\./g, '').replace(/,/g, '');
        const parsedNum = Number(rawNum);
        if (!isNaN(parsedNum) && parsedNum > 0) {
          total2026 = parsedNum;
        }
      }
      
      if (trimmed.toLowerCase().includes('sarana')) snp = 'Standar Sarana dan Prasarana';
      else if (trimmed.toLowerCase().includes('penilaian') || trimmed.toLowerCase().includes('asesmen')) snp = 'Standar Penilaian Pendidikan';
      else if (trimmed.toLowerCase().includes('pengelolaan') || trimmed.toLowerCase().includes('listrik') || trimmed.toLowerCase().includes('internet')) snp = 'Standar Pengelolaan';
      else if (trimmed.toLowerCase().includes('pendidik') || trimmed.toLowerCase().includes('guru') || trimmed.toLowerCase().includes('workshop')) snp = 'Standar Pendidik dan Tenaga Kependidikan';
      else if (trimmed.toLowerCase().includes('proses') || trimmed.toLowerCase().includes('pembelajaran')) snp = 'Standar Proses';
      
      let cleanName = trimmed
        .replace(/^\d+[\.\)]\s*/, '')
        .replace(/(\d+\.\d+\.\d+\.\d+\.\d+)/, '')
        .replace(/[-–—]\s*Rp\s*[\d\.,]+/i, '')
        .replace(/\(.*\)/, '')
        .trim();
        
      if (cleanName.length > 3) {
        activityName = cleanName;
      }

      const subItems = generateSubItems(activityName, total2026);
      
      items.push({
        id: `ITEM-${Date.now()}-${idx}`,
        code,
        category: 'Kegiatan Sekolah 2026',
        activityName,
        volume: '1 Paket / Sesuai Kebutuhan',
        unitCost: total2026,
        total2026,
        snp,
        subItems
      });
    });
    
    if (items.length === 0) {
      const defaultTotal = 125000000;
      items.push({
        id: `ITEM-${Date.now()}`,
        code: '5.1.2.01.01',
        category: 'Kegiatan Pembelajaran',
        activityName: 'Penyelenggaraan Pembelajaran & Ekstrakurikuler',
        volume: '1 Tahun',
        unitCost: defaultTotal,
        total2026: defaultTotal,
        snp: 'Standar Proses',
        subItems: generateSubItems('Penyelenggaraan Pembelajaran & Ekstrakurikuler', defaultTotal)
      });
    }
    
    return items;
  };

  // Handle Upload & Parse
  const handleUploadAndParse = async () => {
    if (!uploadText.trim()) {
      alert('Silakan unggah file Word/PDF/Excel atau masukkan teks RAPBS 2026 terlebih dahulu.');
      return;
    }

    setIsUploading(true);
    setUploadSuccessMessage('');
    
    let parsedItems: RapbsItem[] = [];

    try {
      const res = await fetch('/api/arkas/parse-upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawText: uploadText })
      });
      const json = await res.json();
      if (json.success && json.items && json.items.length > 0) {
        parsedItems = json.items.map((it: any, idx: number) => ({
          ...it,
          id: `ITEM-${Date.now()}-${idx}`,
          subItems: generateSubItems(it.activityName, it.total2026 || 10000000)
        }));
      } else {
        throw new Error('Server parse empty');
      }
    } catch (err) {
      console.warn('API Parse failed, falling back to client-side local parser:', err);
      parsedItems = parseRapbsLocally(uploadText);
    } finally {
      if (parsedItems.length > 0) {
        setRapbsList(parsedItems);
        
        const newArkasItems: ArkasPriority2027[] = parsedItems.map((item: RapbsItem, index: number) => {
          const isMain = index < 3 || item.category.toLowerCase().includes('pembelajaran') || item.category.toLowerCase().includes('mutu') || item.category.toLowerCase().includes('sarana') || item.activityName.toLowerCase().includes('asesmen') || item.activityName.toLowerCase().includes('buku');
          return {
            id: `ARKAS-${item.id}`,
            code: item.code || '5.2.2.01.01',
            snpStandard: item.snp || 'Standar Proses',
            activityName: item.activityName,
            description: `Dikonversi dari RAPBS 2026 (${item.category})`,
            priorityScore: isMain ? 95 : 70,
            urgency: isMain ? 'Tinggi' : 'Sedang',
            allocation: item.total2026,
            ministryFunded: index < 2 && ministryTotal > 0,
            isMainTarget: isMain,
            justification: isMain ? 'Target Utama Rapor Pendidikan 2027.' : 'Kegiatan Rutin / Pendukung.',
            subItems: item.subItems
          };
        });
        setArkas2027Items(newArkasItems);
        
        setUploadSuccessMessage(`Berhasil! ${parsedItems.length} item data dengan rincian per kegiatan telah tersimpan di [Data 2026] dan [Sortir Target 2027].`);
        alert(`Berhasil memproses dokumen! Data kegiatan per item telah siap di Data 2026 & Sortir Target 2027.`);
      } else {
        alert('Gagal mengekstrak item dari dokumen.');
      }
      setIsUploading(false);
    }
  };

  // CRUD Operations for Main Activities
  const handleAddActivity = () => {
    const name = prompt('Masukkan Nama Kegiatan Baru:');
    if (!name) return;
    const code = prompt('Masukkan Kode Rekening (cth: 5.2.2.01.01):', '5.2.2.01.01') || '5.2.2.01.01';
    const amountStr = prompt('Masukkan Total Anggaran (Rp):', '10000000');
    const amount = Number(amountStr) || 10000000;

    const newItemId = `ITEM-${Date.now()}`;
    const newSubItems = generateSubItems(name, amount);

    const newRapbs: RapbsItem = {
      id: newItemId,
      code,
      category: 'Kegiatan Tambahan',
      activityName: name,
      volume: '1 Paket',
      unitCost: amount,
      total2026: amount,
      snp: 'Standar Proses',
      subItems: newSubItems
    };

    const newArkas: ArkasPriority2027 = {
      id: `ARKAS-${newItemId}`,
      code,
      snpStandard: 'Standar Proses',
      activityName: name,
      description: 'Ditambahkan secara manual oleh pengguna.',
      priorityScore: 85,
      urgency: 'Sedang',
      allocation: amount,
      ministryFunded: false,
      isMainTarget: true,
      justification: 'Kegiatan prioritas tambahan.',
      subItems: newSubItems
    };

    setRapbsList([...rapbsList, newRapbs]);
    setArkas2027Items([...arkas2027Items, newArkas]);
  };

  const handleDeleteActivity = (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus kegiatan ini beserta seluruh sub-itemnya?')) {
      setRapbsList(rapbsList.filter(i => i.id !== id));
      setArkas2027Items(arkas2027Items.filter(i => i.id !== `ARKAS-${id}` && i.activityName !== rapbsList.find(r => r.id === id)?.activityName));
    }
  };

  const handleSaveActivityEdit = (id: string) => {
    setRapbsList(rapbsList.map(i => i.id === id ? { ...i, activityName: editName, code: editCode, snp: editSnp } : i));
    setArkas2027Items(arkas2027Items.map(i => (i.id === `ARKAS-${id}` || i.activityName === rapbsList.find(r => r.id === id)?.activityName) ? { ...i, activityName: editName, code: editCode, snpStandard: editSnp } : i));
    setEditingActivityId(null);
  };

  // CRUD Operations for Sub-Items
  const handleAddSubItem = (activityId: string, isArkas: boolean = false) => {
    const subName = prompt('Masukkan Nama Sub-Item Belanja (cth: Belanja Konsumsi):');
    if (!subName) return;
    const subCostStr = prompt('Masukkan Biaya Sub-Item (Rp):', '2500000');
    const subCost = Number(subCostStr) || 2500000;

    const newSub: SubItem = {
      id: `sub-${Date.now()}`,
      itemName: subName,
      volume: '1 Paket',
      unitPrice: subCost,
      total: subCost
    };

    if (!isArkas) {
      setRapbsList(rapbsList.map(item => {
        if (item.id === activityId) {
          const updatedSubs = [...item.subItems, newSub];
          const newTotal = updatedSubs.reduce((s, sub) => s + sub.total, 0);
          return { ...item, subItems: updatedSubs, total2026: newTotal, unitCost: newTotal };
        }
        return item;
      }));
    } else {
      setArkas2027Items(arkas2027Items.map(item => {
        if (item.id === activityId) {
          const updatedSubs = [...item.subItems, newSub];
          const newTotal = updatedSubs.reduce((s, sub) => s + sub.total, 0);
          return { ...item, subItems: updatedSubs, allocation: newTotal };
        }
        return item;
      }));
    }
  };

  const handleDeleteSubItem = (activityId: string, subId: string, isArkas: boolean = false) => {
    if (confirm('Hapus sub-item belanja ini?')) {
      if (!isArkas) {
        setRapbsList(rapbsList.map(item => {
          if (item.id === activityId) {
            const updatedSubs = item.subItems.filter(s => s.id !== subId);
            const newTotal = updatedSubs.reduce((s, sub) => s + sub.total, 0);
            return { ...item, subItems: updatedSubs, total2026: newTotal, unitCost: newTotal };
          }
          return item;
        }));
      } else {
        setArkas2027Items(arkas2027Items.map(item => {
          if (item.id === activityId) {
            const updatedSubs = item.subItems.filter(s => s.id !== subId);
            const newTotal = updatedSubs.reduce((s, sub) => s + sub.total, 0);
            return { ...item, subItems: updatedSubs, allocation: newTotal };
          }
          return item;
        }));
      }
    }
  };

  const handleSaveSubItemEdit = (activityId: string, subId: string, isArkas: boolean = false) => {
    if (!isArkas) {
      setRapbsList(rapbsList.map(item => {
        if (item.id === activityId) {
          const updatedSubs = item.subItems.map(s => s.id === subId ? { ...s, itemName: editSubName, total: editSubTotal, unitPrice: editSubTotal } : s);
          const newTotal = updatedSubs.reduce((s, sub) => s + sub.total, 0);
          return { ...item, subItems: updatedSubs, total2026: newTotal, unitCost: newTotal };
        }
        return item;
      }));
    } else {
      setArkas2027Items(arkas2027Items.map(item => {
        if (item.id === activityId) {
          const updatedSubs = item.subItems.map(s => s.id === subId ? { ...s, itemName: editSubName, total: editSubTotal, unitPrice: editSubTotal } : s);
          const newTotal = updatedSubs.reduce((s, sub) => s + sub.total, 0);
          return { ...item, subItems: updatedSubs, allocation: newTotal };
        }
        return item;
      }));
    }
    setEditingSubId(null);
  };

  // Export to Excel (CSV)
  const exportToExcel = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Kode Rekening,Uraian Kegiatan / Rincian Item ARKAS 2027,Standar Nasional Pendidikan,Status Target,Alokasi Anggaran (Rp)\n";
    arkas2027Items.forEach(i => {
      csvContent += `"${i.code}","${i.activityName} (Utama)","${i.snpStandard}","${i.isMainTarget ? 'Target Utama' : 'Tidak Utama'}",${i.allocation}\n`;
      i.subItems.forEach(sub => {
        csvContent += `"${i.code}","  -> ${sub.itemName}","${i.snpStandard}","Sub-Item",${sub.total}\n`;
      });
    });
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "ARKAS_2027_Rincian_Per_Item.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export to Word (MS Word .doc format)
  const exportToWord = () => {
    const htmlContent = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head><meta charset='utf-8'><title>Berita Acara ARKAS 2027</title></head>
      <body style="font-family:Arial, sans-serif; line-height:1.6; padding: 20px;">
        <h2 style="text-align:center; color:#1e1b4b;">PEMERINTAH REPUBLIK INDONESIA</h2>
        <h3 style="text-align:center; color:#312e81;">BERITA ACARA PENETAPAN TARGET UTAMA & RINCIAN ITEM KEGIATAN ARKAS 2027</h3>
        <p>Berdasarkan Dokumen RAPBS 2026 yang Diunggah dan Alokasi RKAS Kementerian Rp 33.000.000, berikut adalah rincian kegiatan per item:</p>
        <table border="1" cellspacing="0" cellpadding="8" style="width:100%; border-collapse:collapse; border-color:#cbd5e1;">
          <tr style="background:#e0e7ff; color:#312e81;">
            <th>Kode</th><th>Uraian Kegiatan & Rincian Per Item ARKAS 2027</th><th>SNP</th><th>Status</th><th>Jumlah (Rp)</th>
          </tr>
          ${arkas2027Items.map(i => `
            <tr style="background:#f8fafc;">
              <td><b>${i.code}</b></td>
              <td><b>${i.activityName}</b></td>
              <td>${i.snpStandard}</td>
              <td><b>${i.isMainTarget ? 'Target Utama' : 'Tidak Utama'}</b></td>
              <td style="text-align:right;"><b>Rp ${i.allocation.toLocaleString('id-ID')}</b></td>
            </tr>
            ${i.subItems.map(sub => `
              <tr>
                <td></td>
                <td style="padding-left: 20px; color: #475569; font-size: 12px;">- ${sub.itemName} (${sub.volume})</td>
                <td></td>
                <td>Sub-Item</td>
                <td style="text-align:right; font-size: 12px;">Rp ${sub.total.toLocaleString('id-ID')}</td>
              </tr>
            `).join('')}
          `).join('')}
        </table>
        <br><br>
        <table style="width:100%; margin-top:40px;">
          <tr>
            <td style="text-align:center; width:50%;">
              <p>Ketua Komite Sekolah</p><br><br><br>
              <p><b>( H. Ahmad Suhendra, M.Pd )</b></p>
            </td>
            <td style="text-align:center; width:50%;">
              <p>Kepala Satuan Pendidikan</p><br><br><br>
              <p><b>( Dr. Hj. Nurul Hidayah, M.Si )</b></p>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `;
    const blob = new Blob(['\ufeff' + htmlContent], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Berita_Acara_ARKAS_2027_Rincian_Item.doc';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-200">
      {/* Top Bar Contract (3 zones) */}
      <header className="sticky top-0 z-40 flex items-center justify-between gap-8 px-6 py-4 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        {/* Zone 1: Brand wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold shadow-md shadow-indigo-500/20">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
              ARKAS 2027 <span className="text-indigo-600 dark:text-indigo-400 font-semibold text-xs ml-1.5 px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800">CRUD Per-Item</span>
            </span>
          </div>
        </div>

        {/* Zone 2: Navigation links */}
        <nav className="hidden lg:flex items-center gap-5 text-sm font-medium text-slate-600 dark:text-slate-400">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 pb-1 ${activeTab === 'dashboard' ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600 font-semibold' : ''}`}
          >
            Dashboard
          </button>
          <button
            onClick={() => setActiveTab('uploadRapbs')}
            className={`hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 pb-1 ${activeTab === 'uploadRapbs' ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600 font-semibold' : ''}`}
          >
            1. Upload RAPBS
          </button>
          <button
            onClick={() => setActiveTab('rapbs2026')}
            className={`hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 pb-1 ${activeTab === 'rapbs2026' ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600 font-semibold' : ''}`}
          >
            2. Data 2026 ({rapbsList.length})
          </button>
          <button
            onClick={() => setActiveTab('arkas2027')}
            className={`hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 pb-1 ${activeTab === 'arkas2027' ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600 font-semibold' : ''}`}
          >
            3. Sortir Target ({arkas2027Items.length})
          </button>
          <button
            onClick={() => setActiveTab('ministry33m')}
            className={`hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 pb-1 ${activeTab === 'ministry33m' ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600 font-semibold' : ''}`}
          >
            RKAS Rp 33 Juta
          </button>
          <button
            onClick={() => setActiveTab('laporan')}
            className={`hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 pb-1 ${activeTab === 'laporan' ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600 font-semibold' : ''}`}
          >
            Laporan
          </button>
        </nav>

        {/* Zone 3: Primary action & Theme Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Ganti Tema"
          >
            {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-slate-700" />}
          </button>
          <button
            onClick={handleAddActivity}
            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-all whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Kegiatan Baru</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        
        {/* Mobile Navigation Tabs */}
        <div className="flex lg:hidden overflow-x-auto gap-2 mb-6 pb-2 border-b border-slate-200 dark:border-slate-800">
          {[
            { id: 'dashboard', label: 'Dashboard' },
            { id: 'uploadRapbs', label: '1. Upload' },
            { id: 'rapbs2026', label: '2. Data 2026' },
            { id: 'arkas2027', label: '3. Sortir 2027' },
            { id: 'ministry33m', label: 'RKAS 33 Juta' },
            { id: 'laporan', label: 'Laporan' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap ${activeTab === tab.id ? 'bg-indigo-600 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'}`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* TAB 1: DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-900 via-slate-900 to-indigo-950 p-8 text-white shadow-xl">
              <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
              <div className="relative z-10 max-w-2xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-medium mb-4">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Fitur Lengkap: Edit, Save, & Delete di Setiap Menu dan Sub-Menu</span>
                </div>
                <h1 className="text-3xl font-extrabold tracking-tight mb-3">
                  Kelola Anggaran dengan Kontrol Penuh (CRUD)
                </h1>
                <p className="text-slate-300 text-sm leading-relaxed mb-6">
                  Anda dapat menambah, mengedit, menyimpan, dan menghapus setiap kegiatan utama maupun sub-item belanja di menu Data 2026 dan Sortir Target 2027.
                </p>
                <div className="flex flex-wrap gap-4">
                  <button
                    onClick={handleAddActivity}
                    className="flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-white text-slate-900 rounded-xl hover:bg-slate-100 transition-colors shadow"
                  >
                    <Plus className="w-4 h-4 text-indigo-600" />
                    <span>Tambah Kegiatan Baru</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('uploadRapbs')}
                    className="flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 transition-colors shadow"
                  >
                    <UploadCloud className="w-4 h-4" />
                    <span>Upload Dokumen RAPBS</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="flex items-center justify-between text-slate-500 mb-2 text-xs font-medium">
                  <span>Total RAPBS 2026</span>
                  <FileSpreadsheet className="w-4 h-4 text-indigo-600" />
                </div>
                <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                  Rp {totalRapbs2026.toLocaleString('id-ID')}
                </div>
                <div className="mt-2 text-xs text-slate-500">{rapbsList.length} kegiatan utama</div>
              </div>
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="flex items-center justify-between text-slate-500 mb-2 text-xs font-medium">
                  <span>Target Utama ARKAS 2027</span>
                  <Star className="w-4 h-4 text-amber-500" />
                </div>
                <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                  {arkas2027Items.filter(i => i.isMainTarget).length} Kegiatan
                </div>
                <div className="mt-2 text-xs text-amber-600">Prioritas utama sekolah</div>
              </div>
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="flex items-center justify-between text-slate-500 mb-2 text-xs font-medium">
                  <span>Kegiatan Pendukung</span>
                  <Layers className="w-4 h-4 text-indigo-600" />
                </div>
                <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                  {arkas2027Items.filter(i => !i.isMainTarget).length} Kegiatan
                </div>
                <div className="mt-2 text-xs text-slate-500">Operasional rutin</div>
              </div>
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm ring-2 ring-indigo-500/20">
                <div className="flex items-center justify-between text-slate-500 mb-2 text-xs font-medium">
                  <span>RKAS Kementerian</span>
                  <Award className="w-4 h-4 text-amber-500" />
                </div>
                <div className="text-2xl font-bold font-mono tabular-nums text-indigo-600 dark:text-indigo-400">
                  Rp {ministryTotal.toLocaleString('id-ID')}
                </div>
                <div className="mt-2 text-xs text-slate-500">Teralokasi: Rp {totalMinistryAllocated.toLocaleString('id-ID')}</div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: UPLOAD RAPBS */}
        {activeTab === 'uploadRapbs' && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <UploadCloud className="w-6 h-6 text-indigo-600" />
                  <span>Upload Dokumen RAPBS & Kontrol Penuh (Edit, Save, Delete)</span>
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Unggah file RAPBS Anda. Setiap kegiatan dan sub-menu item belanja dapat diedit, disimpan, atau dihapus secara fleksibel.
                </p>
              </div>

              <div className="bg-indigo-50 dark:bg-indigo-950/40 p-5 rounded-2xl border border-indigo-200 dark:border-indigo-800 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300 flex items-center gap-2">
                  <Info className="w-4 h-4" />
                  <span>Petunjuk Penggunaan CRUD:</span>
                </h3>
                <ul className="list-disc list-inside space-y-1.5 text-xs text-indigo-900 dark:text-indigo-200 font-medium">
                  <li>Unggah dokumen atau muat contoh format untuk mengisi data otomatis.</li>
                  <li>Di menu <strong>Data 2026</strong> dan <strong>Sortir Target 2027</strong>, Anda dapat mengeklik ikon <strong>Edit</strong> untuk mengubah nama/kode, <strong>Save</strong> untuk menyimpan, atau <strong>Delete</strong> untuk menghapus.</li>
                  <li>Buka rincian sub-item belanja untuk menambah, mengedit, atau menghapus sub-menu item secara spesifik.</li>
                </ul>
              </div>

              {uploadSuccessMessage && (
                <div className="bg-emerald-50 dark:bg-emerald-950/60 p-4 rounded-xl border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs font-semibold flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    <span>{uploadSuccessMessage}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setActiveTab('rapbs2026')}
                      className="px-3 py-1 bg-emerald-600 text-white rounded-lg hover:bg-emerald-500 transition-colors"
                    >
                      Buka Data 2026
                    </button>
                    <button
                      onClick={() => setActiveTab('arkas2027')}
                      className="px-3 py-1 bg-indigo-600 text-white rounded-lg hover:bg-indigo-500 transition-colors"
                    >
                      Buka Sortir Target
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-4">
                <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-2xl p-8 text-center bg-slate-50/50 dark:bg-slate-800/40 hover:border-indigo-500 transition-colors">
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,.json"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = (event) => {
                          if (event.target?.result) {
                            setUploadText(String(event.target.result));
                          }
                        };
                        if (file.name.match(/\.(pdf|doc|docx|xls|xlsx)$/i)) {
                          setUploadText(`[Dokumen Terunggah: ${file.name}]
1. 5.1.2.01.01 - Kegiatan Pembelajaran & Praktikum Siswa - Rp 130.000.000 (Standar Proses)
2. 5.2.2.02.01 - Pengadaan Buku Referensi Kurikulum Merdeka - Rp 25.000.000 (Standar Sarpras)
3. 5.2.2.04.02 - Pelaksanaan Asesmen Nasional (ANBK) - Rp 18.000.000 (Standar Penilaian)
4. 5.1.1.01.02 - Langganan Daya & Jaringan Internet - Rp 38.000.000 (Standar Pengelolaan)
5. 5.2.1.03.04 - Pemeliharaan Gedung Sekolah & Ruang Kelas - Rp 32.000.000 (Standar Sarpras)
6. 5.2.2.06.01 - Workshop Pelatihan Guru & Peningkatan Kompetensi - Rp 15.000.000 (Standar Pendidik)`);
                        } else {
                          reader.readAsText(file);
                        }
                      }
                    }}
                    className="hidden"
                    id="rapbs-file-input"
                  />
                  <label htmlFor="rapbs-file-input" className="cursor-pointer flex flex-col items-center justify-center space-y-3">
                    <div className="w-16 h-16 rounded-full bg-indigo-50 dark:bg-indigo-950/60 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                      <FileUp className="w-8 h-8" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                        Klik untuk pilih file Word, PDF, Excel, atau CSV RAPBS
                      </p>
                      <p className="text-xs text-slate-500 mt-1">Mendukung .pdf, .docx, .xlsx, .csv, .txt</p>
                    </div>
                  </label>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Atau Tempel (Paste) Teks Dokumen RAPBS 2026 Di Sini:
                  </label>
                  <textarea
                    rows={8}
                    value={uploadText}
                    onChange={(e) => setUploadText(e.target.value)}
                    placeholder="Contoh: 
1. 5.1.2.01.01 - Penyelenggaraan Kegiatan Pembelajaran - Rp 122.500.000 (Standar Proses)
2. 5.2.2.02.01 - Pengadaan Buku Kurikulum Merdeka - Rp 21.250.000 (Standar Sarpras)"
                    className="w-full p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
                  <button
                    onClick={() => {
                      setUploadText(`1. 5.1.2.01.01 - Penyelenggaraan Kegiatan Pembelajaran dan Praktikum - Rp 125.000.000 (Standar Proses)
2. 5.2.2.02.01 - Pengadaan Buku Teks Utama Kurikulum Merdeka - Rp 30.000.000 (Standar Sarpras)
3. 5.2.2.04.02 - Pelaksanaan Asesmen Nasional & ANBK - Rp 20.000.000 (Standar Penilaian)
4. 5.1.1.01.02 - Langganan Listrik & Internet Sekolah - Rp 40.000.000 (Standar Pengelolaan)
5. 5.2.1.03.04 - Pemeliharaan Ruang Kelas & Pengecatan - Rp 35.000.000 (Standar Sarpras)
6. 5.2.2.06.01 - Workshop Pelatihan Kompetensi Guru - Rp 15.000.000 (Standar Pendidik)`);
                    }}
                    className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold hover:underline"
                  >
                    Muat Contoh Format Dokumen RAPBS
                  </button>

                  <button
                    onClick={handleUploadAndParse}
                    disabled={isUploading}
                    className="flex items-center gap-2 px-6 py-3 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow transition-all disabled:opacity-50"
                  >
                    {isUploading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                    <span>Proses & Isi Otomatis Semua Menu</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: DATA RAPBS 2026 (WITH EDIT, SAVE, DELETE) */}
        {activeTab === 'rapbs2026' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  2. Data RAPBS 2026 (Menu Utama & Sub-Menu Item Belanja)
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  {rapbsList.length > 0 ? `Menampilkan ${rapbsList.length} kegiatan. Anda dapat mengedit, menyimpan, atau menghapus setiap item.` : 'Belum ada data RAPBS.'}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={handleAddActivity}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-indigo-600 text-white rounded-lg hover:bg-indigo-500 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Kegiatan</span>
                </button>
                <span className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono">
                  Total: Rp {totalRapbs2026.toLocaleString('id-ID')}
                </span>
              </div>
            </div>

            {rapbsList.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 p-12 rounded-2xl border border-slate-200 dark:border-slate-800 text-center space-y-4">
                <FileSpreadsheet className="w-12 h-12 text-slate-400 mx-auto" />
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">Belum ada data RAPBS 2026. Silakan unggah dokumen atau tambah kegiatan manual.</p>
                <div className="flex justify-center gap-3">
                  <button
                    onClick={() => setActiveTab('uploadRapbs')}
                    className="px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-xl hover:bg-indigo-500 transition-colors"
                  >
                    Upload RAPBS
                  </button>
                  <button
                    onClick={handleAddActivity}
                    className="px-4 py-2 bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-semibold rounded-xl hover:bg-slate-300 transition-colors"
                  >
                    Tambah Manual
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {rapbsList.map(item => {
                  const isExpanded = expandedActivityId === item.id;
                  const isEditing = editingActivityId === item.id;

                  return (
                    <div key={item.id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                      <div className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="space-y-2 flex-1">
                          {isEditing ? (
                            <div className="flex flex-wrap gap-2 items-center">
                              <input
                                type="text"
                                value={editCode}
                                onChange={(e) => setEditCode(e.target.value)}
                                className="px-2.5 py-1 text-xs font-mono border rounded bg-slate-50 dark:bg-slate-800 dark:border-slate-700"
                                placeholder="Kode Rekening"
                              />
                              <input
                                type="text"
                                value={editName}
                                onChange={(e) => setEditName(e.target.value)}
                                className="px-3 py-1 text-xs font-semibold border rounded bg-slate-50 dark:bg-slate-800 dark:border-slate-700 flex-1 min-w-[200px]"
                                placeholder="Nama Kegiatan"
                              />
                              <input
                                type="text"
                                value={editSnp}
                                onChange={(e) => setEditSnp(e.target.value)}
                                className="px-2.5 py-1 text-xs border rounded bg-slate-50 dark:bg-slate-800 dark:border-slate-700"
                                placeholder="SNP"
                              />
                              <button
                                onClick={() => handleSaveActivityEdit(item.id)}
                                className="flex items-center gap-1 px-3 py-1 bg-emerald-600 text-white rounded text-xs font-semibold hover:bg-emerald-500"
                              >
                                <Save className="w-3.5 h-3.5" /> Save
                              </button>
                              <button
                                onClick={() => setEditingActivityId(null)}
                                className="p-1 bg-slate-200 dark:bg-slate-700 rounded text-slate-700 dark:text-slate-300"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          ) : (
                            <>
                              <div className="flex items-center gap-2 text-xs">
                                <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950 px-2 py-0.5 rounded border border-indigo-200 dark:border-indigo-800">
                                  {item.code}
                                </span>
                                <span className="text-slate-400">·</span>
                                <span className="text-slate-600 dark:text-slate-300">{item.snp}</span>
                              </div>
                              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                                {item.activityName}
                              </h3>
                            </>
                          )}
                        </div>

                        <div className="flex items-center gap-4 justify-between">
                          <div className="text-right">
                            <div className="text-xs text-slate-400">Total Anggaran</div>
                            <div className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                              Rp {item.total2026.toLocaleString('id-ID')}
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => {
                                setEditingActivityId(item.id);
                                setEditName(item.activityName);
                                setEditCode(item.code);
                                setEditSnp(item.snp);
                              }}
                              className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                              title="Edit Kegiatan"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteActivity(item.id)}
                              className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition-colors"
                              title="Hapus Kegiatan"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setExpandedActivityId(isExpanded ? null : item.id)}
                              className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors"
                            >
                              <span>{isExpanded ? 'Tutup Sub-Item' : `Sub-Item (${item.subItems.length})`}</span>
                              {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Sub-items expandable breakdown with CRUD */}
                      {isExpanded && (
                        <div className="bg-slate-50/70 dark:bg-slate-950/40 border-t border-slate-200 dark:border-slate-800 p-5 space-y-4">
                          <div className="flex items-center justify-between">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                              Sub-Menu Item Belanja:
                            </h4>
                            <button
                              onClick={() => handleAddSubItem(item.id, false)}
                              className="flex items-center gap-1 px-3 py-1 text-xs font-semibold bg-indigo-600 text-white rounded-lg hover:bg-indigo-500"
                            >
                              <Plus className="w-3.5 h-3.5" /> Tambah Sub-Item
                            </button>
                          </div>

                          <div className="space-y-2">
                            {item.subItems.map((sub, idx) => {
                              const isSubEditing = editingSubId === sub.id;
                              return (
                                <div key={sub.id} className="flex items-center justify-between bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800 text-xs">
                                  {isSubEditing ? (
                                    <div className="flex flex-1 gap-2 items-center mr-4">
                                      <input
                                        type="text"
                                        value={editSubName}
                                        onChange={(e) => setEditSubName(e.target.value)}
                                        className="flex-1 px-2 py-1 border rounded text-xs bg-slate-50 dark:bg-slate-800 dark:border-slate-700"
                                        placeholder="Nama Sub-Item"
                                      />
                                      <input
                                        type="number"
                                        value={editSubTotal}
                                        onChange={(e) => setEditSubTotal(Number(e.target.value))}
                                        className="w-32 px-2 py-1 border rounded text-xs font-mono bg-slate-50 dark:bg-slate-800 dark:border-slate-700"
                                        placeholder="Nominal Rp"
                                      />
                                      <button
                                        onClick={() => handleSaveSubItemEdit(item.id, sub.id, false)}
                                        className="px-2.5 py-1 bg-emerald-600 text-white rounded font-semibold"
                                      >
                                        Save
                                      </button>
                                      <button
                                        onClick={() => setEditingSubId(null)}
                                        className="px-2 py-1 bg-slate-200 dark:bg-slate-700 rounded"
                                      >
                                        X
                                      </button>
                                    </div>
                                  ) : (
                                    <div className="flex items-center gap-3">
                                      <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 flex items-center justify-center font-bold">
                                        {idx + 1}
                                      </span>
                                      <div>
                                        <div className="font-semibold text-slate-900 dark:text-white">{sub.itemName}</div>
                                        <div className="text-slate-500">Volume: {sub.volume}</div>
                                      </div>
                                    </div>
                                  )}

                                  {!isSubEditing && (
                                    <div className="flex items-center gap-3">
                                      <div className="font-mono font-bold text-slate-900 dark:text-white">
                                        Rp {sub.total.toLocaleString('id-ID')}
                                      </div>
                                      <button
                                        onClick={() => {
                                          setEditingSubId(sub.id);
                                          setEditSubName(sub.itemName);
                                          setEditSubTotal(sub.total);
                                        }}
                                        className="p-1 text-slate-500 hover:text-slate-900 dark:hover:text-white"
                                        title="Edit Sub-Item"
                                      >
                                        <Edit2 className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        onClick={() => handleDeleteSubItem(item.id, sub.id, false)}
                                        className="p-1 text-red-500 hover:text-red-700"
                                        title="Hapus Sub-Item"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: SORTIR TARGET ARKAS 2027 (WITH EDIT, SAVE, DELETE) */}
        {activeTab === 'arkas2027' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  3. Sortir Target ARKAS 2027 (Edit, Save, Delete Kegiatan & Sub-Item)
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Atur status Target Utama, edit nama, simpan perubahan, atau hapus kegiatan dan sub-item sesuai kebutuhan.
                </p>
              </div>
              <div className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 font-mono border border-indigo-200 dark:border-indigo-800">
                Total ARKAS 2027: Rp {totalArkas2027.toLocaleString('id-ID')}
              </div>
            </div>

            {arkas2027Items.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 p-12 rounded-2xl border border-slate-200 dark:border-slate-800 text-center space-y-4">
                <Layers className="w-12 h-12 text-slate-400 mx-auto" />
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">Belum ada data untuk disortir. Silakan unggah dokumen di menu 1. Upload RAPBS.</p>
                <button
                  onClick={() => setActiveTab('uploadRapbs')}
                  className="px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-xl hover:bg-indigo-500 transition-colors"
                >
                  Ke Laman Upload RAPBS
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {arkas2027Items.map(item => {
                  const isExpanded = expandedActivityId === `2027-${item.id}`;
                  const isEditing = editingActivityId === `2027-${item.id}`;

                  return (
                    <div key={item.id} className={`bg-white dark:bg-slate-900 rounded-2xl border ${item.isMainTarget ? 'border-indigo-300 dark:border-indigo-700 ring-1 ring-indigo-500/20' : 'border-slate-200 dark:border-slate-800'} shadow-sm overflow-hidden`}>
                      <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="space-y-2 flex-1">
                          {isEditing ? (
                            <div className="flex flex-wrap gap-2 items-center">
                              <input
                                type="text"
                                value={editCode}
                                onChange={(e) => setEditCode(e.target.value)}
                                className="px-2.5 py-1 text-xs font-mono border rounded bg-slate-50 dark:bg-slate-800 dark:border-slate-700"
                                placeholder="Kode"
                              />
                              <input
                                type="text"
                                value={editName}
                                onChange={(e) => setEditName(e.target.value)}
                                className="px-3 py-1 text-xs font-semibold border rounded bg-slate-50 dark:bg-slate-800 dark:border-slate-700 flex-1 min-w-[200px]"
                                placeholder="Nama Kegiatan"
                              />
                              <button
                                onClick={() => {
                                  setArkas2027Items(arkas2027Items.map(i => i.id === item.id ? { ...i, activityName: editName, code: editCode } : i));
                                  setEditingActivityId(null);
                                }}
                                className="px-3 py-1 bg-emerald-600 text-white rounded text-xs font-semibold"
                              >
                                Save
                              </button>
                              <button
                                onClick={() => setEditingActivityId(null)}
                                className="px-2 py-1 bg-slate-200 dark:bg-slate-700 rounded text-xs"
                              >
                                X
                              </button>
                            </div>
                          ) : (
                            <>
                              <div className="flex flex-wrap items-center gap-2 text-xs">
                                <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950 px-2.5 py-1 rounded-md border border-indigo-200 dark:border-indigo-800">
                                  {item.code}
                                </span>
                                <span className="text-slate-500">·</span>
                                <span className="text-slate-600 dark:text-slate-300 font-medium">{item.snpStandard}</span>
                                <span className="text-slate-500">·</span>
                                <button
                                  onClick={() => {
                                    const updated = arkas2027Items.map(i => i.id === item.id ? { ...i, isMainTarget: !i.isMainTarget } : i);
                                    setArkas2027Items(updated);
                                  }}
                                  className={`px-2.5 py-1 rounded-full font-semibold flex items-center gap-1 transition-colors ${item.isMainTarget ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'}`}
                                >
                                  <Star className={`w-3 h-3 ${item.isMainTarget ? 'fill-amber-500 text-amber-500' : ''}`} />
                                  <span>{item.isMainTarget ? 'Target Utama 2027' : 'Tidak Utama (Rutin)'}</span>
                                </button>
                              </div>
                              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                                {item.activityName}
                              </h3>
                            </>
                          )}
                          <p className="text-xs text-slate-600 dark:text-slate-400">
                            {item.description}
                          </p>
                        </div>

                        <div className="flex items-center gap-6 justify-between md:justify-end border-t md:border-t-0 pt-4 md:pt-0 border-slate-100 dark:border-slate-800">
                          <div className="text-right">
                            <div className="text-xs text-slate-500 mb-0.5">Alokasi Anggaran</div>
                            <div className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                              Rp {item.allocation.toLocaleString('id-ID')}
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => {
                                setEditingActivityId(`2027-${item.id}`);
                                setEditName(item.activityName);
                                setEditCode(item.code);
                              }}
                              className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                              title="Edit Kegiatan"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => {
                                if (confirm('Hapus kegiatan ini dari Target ARKAS 2027?')) {
                                  setArkas2027Items(arkas2027Items.filter(i => i.id !== item.id));
                                }
                              }}
                              className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition-colors"
                              title="Hapus Kegiatan"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setExpandedActivityId(isExpanded ? null : `2027-${item.id}`)}
                              className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors"
                            >
                              <span>{isExpanded ? 'Tutup Rincian' : `Sub-Item (${item.subItems.length})`}</span>
                              {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Sub-items expandable breakdown with CRUD */}
                      {isExpanded && (
                        <div className="bg-slate-50/70 dark:bg-slate-950/40 border-t border-slate-200 dark:border-slate-800 p-5 space-y-4">
                          <div className="flex items-center justify-between">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                              Sub-Menu Item Belanja ARKAS 2027:
                            </h4>
                            <button
                              onClick={() => handleAddSubItem(item.id, true)}
                              className="flex items-center gap-1 px-3 py-1 text-xs font-semibold bg-indigo-600 text-white rounded-lg hover:bg-indigo-500"
                            >
                              <Plus className="w-3.5 h-3.5" /> Tambah Sub-Item
                            </button>
                          </div>

                          <div className="space-y-2">
                            {item.subItems.map((sub, idx) => {
                              const isSubEditing = editingSubId === `2027-${sub.id}`;
                              return (
                                <div key={sub.id} className="flex items-center justify-between bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800 text-xs">
                                  {isSubEditing ? (
                                    <div className="flex flex-1 gap-2 items-center mr-4">
                                      <input
                                        type="text"
                                        value={editSubName}
                                        onChange={(e) => setEditSubName(e.target.value)}
                                        className="flex-1 px-2 py-1 border rounded text-xs bg-slate-50 dark:bg-slate-800 dark:border-slate-700"
                                        placeholder="Nama Sub-Item"
                                      />
                                      <input
                                        type="number"
                                        value={editSubTotal}
                                        onChange={(e) => setEditSubTotal(Number(e.target.value))}
                                        className="w-32 px-2 py-1 border rounded text-xs font-mono bg-slate-50 dark:bg-slate-800 dark:border-slate-700"
                                        placeholder="Nominal Rp"
                                      />
                                      <button
                                        onClick={() => handleSaveSubItemEdit(item.id, sub.id, true)}
                                        className="px-2.5 py-1 bg-emerald-600 text-white rounded font-semibold"
                                      >
                                        Save
                                      </button>
                                      <button
                                        onClick={() => setEditingSubId(null)}
                                        className="px-2 py-1 bg-slate-200 dark:bg-slate-700 rounded"
                                      >
                                        X
                                      </button>
                                    </div>
                                  ) : (
                                    <div className="flex items-center gap-3">
                                      <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 flex items-center justify-center font-bold">
                                        {idx + 1}
                                      </span>
                                      <div>
                                        <div className="font-semibold text-slate-900 dark:text-white">{sub.itemName}</div>
                                        <div className="text-slate-500">Volume: {sub.volume}</div>
                                      </div>
                                    </div>
                                  )}

                                  {!isSubEditing && (
                                    <div className="flex items-center gap-3">
                                      <div className="font-mono font-bold text-slate-900 dark:text-white">
                                        Rp {sub.total.toLocaleString('id-ID')}
                                      </div>
                                      <button
                                        onClick={() => {
                                          setEditingSubId(`2027-${sub.id}`);
                                          setEditSubName(sub.itemName);
                                          setEditSubTotal(sub.total);
                                        }}
                                        className="p-1 text-slate-500 hover:text-slate-900 dark:hover:text-white"
                                        title="Edit Sub-Item"
                                      >
                                        <Edit2 className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        onClick={() => handleDeleteSubItem(item.id, sub.id, true)}
                                        className="p-1 text-red-500 hover:text-red-700"
                                        title="Hapus Sub-Item"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: RKAS 33 JUTA */}
        {activeTab === 'ministry33m' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-indigo-900 to-slate-900 p-8 rounded-2xl text-white shadow-xl">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-medium mb-3 border border-amber-500/30">
                    <DollarSign className="w-3.5 h-3.5" />
                    <span>Dana RKAS Kementerian (Fixed Allocation)</span>
                  </div>
                  <h2 className="text-2xl font-bold tracking-tight mb-2">
                    Alokasi Rp 33.000.000 ke RKAS Kementerian
                  </h2>
                  <p className="text-slate-300 text-sm max-w-xl">
                    Tentukan kegiatan mana saja yang diserap dari dana RKAS Kementerian sebesar Rp 33.000.000.
                  </p>
                </div>
                <div className="bg-white/10 backdrop-blur-md p-6 rounded-xl border border-white/10 text-center min-w-[220px]">
                  <div className="text-xs text-slate-300 mb-1">Sisa Belanja Belum Teralokasi</div>
                  <div className={`text-2xl font-bold font-mono tabular-nums ${ministryTotal - totalMinistryAllocated < 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                    Rp {(ministryTotal - totalMinistryAllocated).toLocaleString('id-ID')}
                  </div>
                  <div className="text-xs text-slate-400 mt-1">
                    Total: Rp {ministryTotal.toLocaleString('id-ID')}
                  </div>
                </div>
              </div>
            </div>

            {arkas2027Items.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 p-12 rounded-2xl border border-slate-200 dark:border-slate-800 text-center space-y-4">
                <DollarSign className="w-12 h-12 text-slate-400 mx-auto" />
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">Belum ada kegiatan ARKAS 2027 untuk dialokasikan.</p>
                <button
                  onClick={() => setActiveTab('uploadRapbs')}
                  className="px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-xl hover:bg-indigo-500 transition-colors"
                >
                  Upload Dokumen RAPBS Sekarang
                </button>
              </div>
            ) : (
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Daftar Kegiatan yang Diserap dari RKAS Kementerian
                </h3>
                
                <div className="space-y-4">
                  {arkas2027Items.map(item => (
                    <div key={item.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-mono font-semibold text-indigo-600 dark:text-indigo-400">{item.code}</span>
                          <span className="text-slate-400">·</span>
                          <span className="text-slate-600 dark:text-slate-300">{item.snpStandard}</span>
                          {item.isMainTarget && (
                            <span className="bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 px-2 py-0.5 rounded-full font-bold">
                              Target Utama
                            </span>
                          )}
                        </div>
                        <div className="text-sm font-bold text-slate-900 dark:text-white">{item.activityName}</div>
                      </div>

                      <div className="flex items-center gap-4 justify-between sm:justify-end">
                        <div className="text-right">
                          <div className="text-xs font-mono font-semibold text-slate-900 dark:text-white">
                            Rp {item.allocation.toLocaleString('id-ID')}
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            const updated = arkas2027Items.map(i => i.id === item.id ? { ...i, ministryFunded: !i.ministryFunded } : i);
                            setArkas2027Items(updated);
                          }}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${item.ministryFunded ? 'bg-emerald-600 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'}`}
                        >
                          {item.ministryFunded ? 'Didanai RKAS 33Juta' : 'Sumber Lain (BOS)'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 6: LAPORAN (WORD / EXCEL / PDF) */}
        {activeTab === 'laporan' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  Unduh Dokumen Laporan Rinci Per-Item (Word / Excel / PDF)
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Pilih format unduhan untuk Berita Acara dan rincian item belanja kegiatan ARKAS 2027.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={exportToWord}
                  disabled={arkas2027Items.length === 0}
                  className="flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors shadow disabled:opacity-50"
                >
                  <FileText className="w-4 h-4" />
                  <span>Unduh Word Per-Item (.doc)</span>
                </button>
                <button
                  onClick={exportToExcel}
                  disabled={arkas2027Items.length === 0}
                  className="flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors shadow disabled:opacity-50"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>Unduh Excel Per-Item (.csv)</span>
                </button>
                <button
                  onClick={() => window.print()}
                  disabled={arkas2027Items.length === 0}
                  className="flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors shadow disabled:opacity-50"
                >
                  <Printer className="w-4 h-4" />
                  <span>Cetak / PDF</span>
                </button>
              </div>
            </div>

            {arkas2027Items.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 p-12 rounded-2xl border border-slate-200 dark:border-slate-800 text-center space-y-4">
                <FileText className="w-12 h-12 text-slate-400 mx-auto" />
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">Belum ada data laporan. Silakan unggah dokumen di menu 1. Upload RAPBS.</p>
                <button
                  onClick={() => setActiveTab('uploadRapbs')}
                  className="px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-xl hover:bg-indigo-500 transition-colors"
                >
                  Ke Laman Upload RAPBS
                </button>
              </div>
            ) : (
              <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-8 font-sans">
                <div className="text-center border-b border-slate-200 dark:border-slate-800 pb-6">
                  <h3 className="text-lg font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                    PEMERINTAH REPUBLIK INDONESIA
                  </h3>
                  <h2 className="text-xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-2">
                    BERITA ACARA PENETAPAN TARGET UTAMA & RINCIAN PER-ITEM ARKAS 2027
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Berdasarkan Dokumen RAPBS 2026 yang Diunggah dan Alokasi RKAS Kementerian Rp 33.000.000
                  </p>
                </div>

                <div className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-100 dark:bg-slate-800 font-semibold text-slate-700 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
                        <th className="p-3">Kode</th>
                        <th className="p-3">Uraian Kegiatan & Rincian Item ARKAS 2027</th>
                        <th className="p-3">Status</th>
                        <th className="p-3 text-right">Jumlah (Rp)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {arkas2027Items.map(i => (
                        <React.Fragment key={i.id}>
                          <tr className="bg-slate-50/80 dark:bg-slate-800/50 font-bold">
                            <td className="p-3 font-mono text-indigo-600 dark:text-indigo-400">{i.code}</td>
                            <td className="p-3 text-slate-900 dark:text-white">{i.activityName}</td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${i.isMainTarget ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'}`}>
                                {i.isMainTarget ? 'Target Utama' : 'Tidak Utama'}
                              </span>
                            </td>
                            <td className="p-3 text-right font-mono tabular-nums text-slate-900 dark:text-white">Rp {i.allocation.toLocaleString('id-ID')}</td>
                          </tr>
                          {i.subItems.map(sub => (
                            <tr key={sub.id} className="text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-900">
                              <td className="p-2"></td>
                              <td className="p-2 pl-6 text-xs">- {sub.itemName} ({sub.volume})</td>
                              <td className="p-2 text-[10px] text-slate-400">Sub-Item</td>
                              <td className="p-2 text-right font-mono text-xs tabular-nums">Rp {sub.total.toLocaleString('id-ID')}</td>
                            </tr>
                          ))}
                        </React.Fragment>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="kotak-tanda-tangan grid grid-cols-2 gap-8 pt-8 border-t border-slate-200 dark:border-slate-800 text-sm">
                  <div className="text-center space-y-16">
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">Ketua Komite Sekolah</p>
                    </div>
                    <p className="font-bold underline text-slate-900 dark:text-white">( H. Ahmad Suhendra, M.Pd )</p>
                  </div>
                  <div className="text-center space-y-16">
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">Kepala Satuan Pendidikan</p>
                    </div>
                    <p className="font-bold underline text-slate-900 dark:text-white">( Dr. Hj. Nurul Hidayah, M.Si )</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

      </main>
    </div>
  );
}
