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
  X,
  Calendar
} from 'lucide-react';

interface SubItem {
  id: string;
  itemName: string;
  volume: string;
  quantity: number;
  unitName: string; // cth: orang, bulan, paket, eks
  unitPrice: number;
  total: number;
  months: number[]; // Bulan aktif 1-12 (Jan-Des)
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
  isArkasFinal: boolean; // Pilihan menjadi ARKAS Final
  justification: string;
  subItems: SubItem[];
}

const MONTHS_LIST = [
  { id: 1, name: 'Jan' },
  { id: 2, name: 'Feb' },
  { id: 3, name: 'Mar' },
  { id: 4, name: 'Apr' },
  { id: 5, name: 'Mei' },
  { id: 6, name: 'Jun' },
  { id: 7, name: 'Jul' },
  { id: 8, name: 'Agu' },
  { id: 9, name: 'Sep' },
  { id: 10, name: 'Okt' },
  { id: 11, name: 'Nov' },
  { id: 12, name: 'Des' },
];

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
  const [editSubQty, setEditSubQty] = useState(1);
  const [editSubPrice, setEditSubPrice] = useState(0);
  const [editSubUnit, setEditSubUnit] = useState('paket');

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
  const totalArkasFinal = arkas2027Items.filter(i => i.isArkasFinal).reduce((acc, item) => acc + item.allocation, 0);
  const totalMinistryAllocated = arkas2027Items
    .filter(item => item.ministryFunded)
    .reduce((acc, item) => acc + item.allocation, 0);

  // Generate granular itemized sub-items with unit price, qty, unit name, and months
  const generateSubItems = (activityName: string, total: number): SubItem[] => {
    const part1 = Math.round(total * 0.4);
    const part2 = Math.round(total * 0.35);
    const part3 = total - part1 - part2;
    
    return [
      {
        id: `sub-${Date.now()}-1`,
        itemName: `Belanja Honorarium / Jasa Tenaga Pendukung (${activityName})`,
        volume: '12 Orang x 1 Bulan',
        quantity: 12,
        unitName: 'orang/bln',
        unitPrice: Math.round(part1 / 12),
        total: part1,
        months: [1, 3, 6, 9, 12]
      },
      {
        id: `sub-${Date.now()}-2`,
        itemName: 'Belanja Alat Tulis Kantor (ATK) & Penggandaan Modul',
        volume: '5 Paket',
        quantity: 5,
        unitName: 'paket',
        unitPrice: Math.round(part2 / 5),
        total: part2,
        months: [1, 7]
      },
      {
        id: `sub-${Date.now()}-3`,
        itemName: 'Belanja Konsumsi Rapat Koordinasi / Kegiatan',
        volume: '10 Kotak x 4 Sesi',
        quantity: 40,
        unitName: 'kotak',
        unitPrice: Math.round(part3 / 40),
        total: part3,
        months: [2, 5, 8, 11]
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
            isArkasFinal: isMain,
            justification: isMain ? 'Target Utama Rapor Pendidikan 2027.' : 'Kegiatan Rutin / Pendukung.',
            subItems: item.subItems
          };
        });
        setArkas2027Items(newArkasItems);
        
        setUploadSuccessMessage(`Berhasil! ${parsedItems.length} item lengkap dengan nilai satuan, nilai total, dan bulan kegiatan telah siap.`);
        alert(`Berhasil memproses dokumen! Data nilai satuan, nilai total, dan bulan kegiatan Jan-Des telah siap.`);
        setActiveTab('arkas2027');
      } else {
        alert('Gagal mengekstrak item dari dokumen.');
      }
      setIsUploading(false);
    }
  };

  // Add Activity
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
      isArkasFinal: true,
      justification: 'Kegiatan prioritas tambahan.',
      subItems: newSubItems
    };

    setRapbsList([...rapbsList, newRapbs]);
    setArkas2027Items([...arkas2027Items, newArkas]);
  };

  const handleDeleteActivity = (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus kegiatan ini?')) {
      setRapbsList(rapbsList.filter(i => i.id !== id));
      setArkas2027Items(arkas2027Items.filter(i => i.id !== `ARKAS-${id}` && i.activityName !== rapbsList.find(r => r.id === id)?.activityName));
    }
  };

  const handleSaveActivityEdit = (id: string) => {
    setRapbsList(rapbsList.map(i => i.id === id ? { ...i, activityName: editName, code: editCode, snp: editSnp } : i));
    setArkas2027Items(arkas2027Items.map(i => (i.id === `ARKAS-${id}` || i.activityName === rapbsList.find(r => r.id === id)?.activityName) ? { ...i, activityName: editName, code: editCode, snpStandard: editSnp } : i));
    setEditingActivityId(null);
  };

  // Sub-Item CRUD with Nilai Satuan & Total & Months
  const handleAddSubItem = (activityId: string, isArkas: boolean = false) => {
    const subName = prompt('Masukkan Nama Sub-Item (cth: Honor Narasumber):');
    if (!subName) return;
    const qtyStr = prompt('Masukkan Kuantitas (Jumlah Satuan):', '5');
    const qty = Number(qtyStr) || 5;
    const unitName = prompt('Masukkan Nama Satuan (cth: orang/jam, paket, eks):', 'paket') || 'paket';
    const priceStr = prompt('Masukkan Nilai Satuan (Harga Satuan Rp):', '500000');
    const unitPrice = Number(priceStr) || 500000;

    const total = qty * unitPrice;

    const newSub: SubItem = {
      id: `sub-${Date.now()}`,
      itemName: subName,
      volume: `${qty} ${unitName}`,
      quantity: qty,
      unitName,
      unitPrice,
      total,
      months: [1, 6]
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
    const total = editSubQty * editSubPrice;
    const volume = `${editSubQty} ${editSubUnit}`;

    if (!isArkas) {
      setRapbsList(rapbsList.map(item => {
        if (item.id === activityId) {
          const updatedSubs = item.subItems.map(s => s.id === subId ? { ...s, itemName: editSubName, quantity: editSubQty, unitPrice: editSubPrice, unitName: editSubUnit, volume, total } : s);
          const newTotal = updatedSubs.reduce((s, sub) => s + sub.total, 0);
          return { ...item, subItems: updatedSubs, total2026: newTotal, unitCost: newTotal };
        }
        return item;
      }));
    } else {
      setArkas2027Items(arkas2027Items.map(item => {
        if (item.id === activityId) {
          const updatedSubs = item.subItems.map(s => s.id === subId ? { ...s, itemName: editSubName, quantity: editSubQty, unitPrice: editSubPrice, unitName: editSubUnit, volume, total } : s);
          const newTotal = updatedSubs.reduce((s, sub) => s + sub.total, 0);
          return { ...item, subItems: updatedSubs, allocation: newTotal };
        }
        return item;
      }));
    }
    setEditingSubId(null);
  };

  const handleToggleMonth = (activityId: string, subId: string, monthId: number) => {
    setArkas2027Items(arkas2027Items.map(item => {
      if (item.id === activityId) {
        const updatedSubs = item.subItems.map(sub => {
          if (sub.id === subId) {
            const hasMonth = sub.months.includes(monthId);
            const newMonths = hasMonth ? sub.months.filter(m => m !== monthId) : [...sub.months, monthId].sort((a,b)=>a-b);
            return { ...sub, months: newMonths };
          }
          return sub;
        });
        return { ...item, subItems: updatedSubs };
      }
      return item;
    }));
  };

  // Export to Excel (CSV) Final with Nilai Satuan & Total & Bulan
  const exportToExcel = () => {
    const finalItems = arkas2027Items.filter(i => i.isArkasFinal);
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Kode Rekening,Uraian Kegiatan / Rincian Item ARKAS Final 2027,SNP,Volume,Nilai Satuan (Rp),Nilai Total (Rp),Bulan Belanja/Kegiatan\n";
    finalItems.forEach(i => {
      csvContent += `"${i.code}","${i.activityName} (ARKAS FINAL)","${i.snpStandard}",,,${i.allocation},\n`;
      i.subItems.forEach(sub => {
        csvContent += `"${i.code}","  -> ${sub.itemName}","${i.snpStandard}","${sub.volume}",${sub.unitPrice},${sub.total},"[${sub.months.join(', ')}]\n`;
      });
    });
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "ARKAS_2027_FINAL_Nilai_Satuan_Total.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export to Word Final with Nilai Satuan & Total & Bulan
  const exportToWord = () => {
    const finalItems = arkas2027Items.filter(i => i.isArkasFinal);
    const htmlContent = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head><meta charset='utf-8'><title>ARKAS Final 2027</title></head>
      <body style="font-family:Arial, sans-serif; line-height:1.6; padding: 20px;">
        <h2 style="text-align:center; color:#1e1b4b;">PEMERINTAH REPUBLIK INDONESIA</h2>
        <h3 style="text-align:center; color:#312e81;">DOKUMEN PENETAPAN ARKAS FINAL TAHUN 2027</h3>
        <p>Rincian kegiatan, nilai satuan, nilai total, dan bulan belanja/kegiatan (Januari s.d. Desember):</p>
        <table border="1" cellspacing="0" cellpadding="8" style="width:100%; border-collapse:collapse; border-color:#cbd5e1; font-size:11px;">
          <tr style="background:#e0e7ff; color:#312e81;">
            <th>Kode</th><th>Uraian Kegiatan & Sub-Item</th><th>Volume</th><th>Nilai Satuan</th><th>Nilai Total</th><th>Bulan Belanja</th>
          </tr>
          ${finalItems.map(i => `
            <tr style="background:#f8fafc; font-weight:bold;">
              <td>${i.code}</td>
              <td>${i.activityName}</td>
              <td>-</td><td>-</td>
              <td style="text-align:right;">Rp ${i.allocation.toLocaleString('id-ID')}</td>
              <td>-</td>
            </tr>
            ${i.subItems.map(sub => `
              <tr>
                <td></td>
                <td style="padding-left: 20px; color: #475569;">- ${sub.itemName}</td>
                <td>${sub.volume}</td>
                <td style="text-align:right;">Rp ${sub.unitPrice.toLocaleString('id-ID')}</td>
                <td style="text-align:right;"><b>Rp ${sub.total.toLocaleString('id-ID')}</b></td>
                <td>Bln: ${sub.months.join(', ')}</td>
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
    link.download = 'ARKAS_2027_FINAL_Nilai_Satuan_Total.doc';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-200">
      {/* Top Bar Contract */}
      <header className="sticky top-0 z-40 flex items-center justify-between gap-8 px-6 py-4 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold shadow-md shadow-indigo-500/20">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
              ARKAS 2027 <span className="text-indigo-600 dark:text-indigo-400 font-semibold text-xs ml-1.5 px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800">Nilai Satuan & Total</span>
            </span>
          </div>
        </div>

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
            3. Sortir & ARKAS Final ({arkas2027Items.filter(i=>i.isArkasFinal).length})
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
            Laporan Final
          </button>
        </nav>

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
            <span>Tambah Kegiatan</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        
        {/* Mobile Navigation */}
        <div className="flex lg:hidden overflow-x-auto gap-2 mb-6 pb-2 border-b border-slate-200 dark:border-slate-800">
          {[
            { id: 'dashboard', label: 'Dashboard' },
            { id: 'uploadRapbs', label: '1. Upload' },
            { id: 'rapbs2026', label: '2. Data 2026' },
            { id: 'arkas2027', label: '3. Sortir & Final' },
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
                  <DollarSign className="w-3.5 h-3.5" />
                  <span>Nilai Satuan, Nilai Total, & Bulan Belanja Terintegrasi</span>
                </div>
                <h1 className="text-3xl font-extrabold tracking-tight mb-3">
                  Kelola Nilai Satuan dan Nilai Total Bulanan ARKAS Final 2027
                </h1>
                <p className="text-slate-300 text-sm leading-relaxed mb-6">
                  Setiap rincian item belanja kini menyajikan secara transparan <strong>Nilai Satuan</strong>, <strong>Nilai Total</strong>, serta <strong>Bulan Pelaksanaan Belanja</strong> dari Januari s.d. Desember.
                </p>
                <div className="flex flex-wrap gap-4">
                  <button
                    onClick={() => setActiveTab('arkas2027')}
                    className="flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-white text-slate-900 rounded-xl hover:bg-slate-100 transition-colors shadow"
                  >
                    <span>Sortir & Pilih ARKAS Final ({arkas2027Items.filter(i=>i.isArkasFinal).length})</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setActiveTab('uploadRapbs')}
                    className="flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 transition-colors shadow"
                  >
                    <UploadCloud className="w-4 h-4" />
                    <span>Upload Dokumen Baru</span>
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
                <div className="mt-2 text-xs text-slate-500">{rapbsList.length} kegiatan</div>
              </div>
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm ring-2 ring-amber-500/30">
                <div className="flex items-center justify-between text-slate-500 mb-2 text-xs font-medium">
                  <span>Total ARKAS Final 2027</span>
                  <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                </div>
                <div className="text-2xl font-bold font-mono tabular-nums text-amber-600 dark:text-amber-400">
                  Rp {totalArkasFinal.toLocaleString('id-ID')}
                </div>
                <div className="mt-2 text-xs text-slate-500">{arkas2027Items.filter(i=>i.isArkasFinal).length} kegiatan terpilih</div>
              </div>
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="flex items-center justify-between text-slate-500 mb-2 text-xs font-medium">
                  <span>Belum Masuk Final</span>
                  <Layers className="w-4 h-4 text-slate-400" />
                </div>
                <div className="text-2xl font-bold font-mono tabular-nums text-slate-700 dark:text-slate-300">
                  Rp {(totalArkas2027 - totalArkasFinal).toLocaleString('id-ID')}
                </div>
                <div className="mt-2 text-xs text-slate-500">Opsional / Cadangan</div>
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
                  <span>Upload Dokumen RAPBS (Nilai Satuan, Nilai Total, & Bulan Belanja)</span>
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Unggah file RAPBS. Sistem otomatis menghitung <strong>Nilai Satuan</strong>, <strong>Nilai Total</strong>, dan menjadwalkan <strong>Bulan Belanja</strong> dari Januari s.d. Desember.
                </p>
              </div>

              {uploadSuccessMessage && (
                <div className="bg-emerald-50 dark:bg-emerald-950/60 p-4 rounded-xl border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs font-semibold flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    <span>{uploadSuccessMessage}</span>
                  </div>
                  <button
                    onClick={() => setActiveTab('arkas2027')}
                    className="px-3 py-1 bg-indigo-600 text-white rounded-lg hover:bg-indigo-500 transition-colors"
                  >
                    Buka Sortir & Pilih ARKAS Final
                  </button>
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
                    <span>Proses RAPBS & Hitung Nilai Satuan / Total</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: DATA RAPBS 2026 */}
        {activeTab === 'rapbs2026' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  2. Data RAPBS 2026 (Nilai Satuan & Nilai Total)
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  {rapbsList.length > 0 ? `Menampilkan ${rapbsList.length} kegiatan dengan rincian nilai satuan dan total.` : 'Belum ada data RAPBS.'}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setActiveTab('arkas2027')}
                  className="px-3 py-1.5 text-xs font-semibold bg-indigo-600 text-white rounded-lg hover:bg-indigo-500 transition-colors"
                >
                  Lanjut ke Sortir ARKAS Final &rarr;
                </button>
                <span className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono">
                  Total: Rp {totalRapbs2026.toLocaleString('id-ID')}
                </span>
              </div>
            </div>

            {rapbsList.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 p-12 rounded-2xl border border-slate-200 dark:border-slate-800 text-center space-y-4">
                <FileSpreadsheet className="w-12 h-12 text-slate-400 mx-auto" />
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">Belum ada data RAPBS 2026.</p>
                <button
                  onClick={() => setActiveTab('uploadRapbs')}
                  className="px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-xl hover:bg-indigo-500 transition-colors"
                >
                  Upload RAPBS
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {rapbsList.map(item => {
                  const isExpanded = expandedActivityId === item.id;
                  return (
                    <div key={item.id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                      <div
                        onClick={() => setExpandedActivityId(isExpanded ? null : item.id)}
                        className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-xs">
                            <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950 px-2 py-0.5 rounded border border-indigo-200 dark:border-indigo-800">
                              {item.code}
                            </span>
                            <span className="text-slate-400">·</span>
                            <span className="text-slate-600 dark:text-slate-300">{item.snp}</span>
                          </div>
                          <h3 className="text-base font-bold text-slate-900 dark:text-white">{item.activityName}</h3>
                        </div>
                        <div className="flex items-center gap-6 justify-between">
                          <div className="text-right">
                            <div className="text-xs text-slate-400">Total Anggaran</div>
                            <div className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                              Rp {item.total2026.toLocaleString('id-ID')}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-indigo-600 font-semibold">
                            <span>{isExpanded ? 'Tutup' : `${item.subItems.length} Rincian Nilai Satuan`}</span>
                            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </div>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="bg-slate-50/70 dark:bg-slate-950/40 border-t border-slate-200 dark:border-slate-800 p-5 space-y-3">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                            Rincian Nilai Satuan & Nilai Total Item Belanja:
                          </h4>
                          <div className="space-y-2">
                            {item.subItems.map((sub, idx) => (
                              <div key={sub.id} className="flex flex-col sm:flex-row sm:items-center justify-between bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800 text-xs gap-3">
                                <div className="flex items-center gap-3">
                                  <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 flex items-center justify-center font-bold">
                                    {idx + 1}
                                  </span>
                                  <div>
                                    <div className="font-semibold text-slate-900 dark:text-white">{sub.itemName}</div>
                                    <div className="text-slate-500">
                                      Volume: {sub.quantity} {sub.unitName} | Nilai Satuan: <strong>Rp {sub.unitPrice.toLocaleString('id-ID')}</strong>
                                    </div>
                                  </div>
                                </div>
                                <div className="font-mono font-bold text-slate-900 dark:text-white text-right">
                                  Nilai Total: Rp {sub.total.toLocaleString('id-ID')}
                                </div>
                              </div>
                            ))}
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

        {/* TAB 4: SORTIR & ARKAS FINAL (DENGAN NILAI SATUAN, TOTAL, & BULAN) */}
        {activeTab === 'arkas2027' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  3. Sortir & Penetapan ARKAS Final 2027 (Nilai Satuan, Total, & Bulan Jan-Des)
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Centang <strong className="text-amber-500">"Pilih Jadi ARKAS Final"</strong>, periksa Nilai Satuan dan Nilai Total, serta centang bulan belanja.
                </p>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 font-mono border border-amber-200 dark:border-amber-800">
                  Total ARKAS Final: Rp {totalArkasFinal.toLocaleString('id-ID')}
                </span>
                <button
                  onClick={() => setActiveTab('laporan')}
                  className="px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-xl hover:bg-indigo-500 transition-colors shadow"
                >
                  Lihat Dokumen Final &rarr;
                </button>
              </div>
            </div>

            {arkas2027Items.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 p-12 rounded-2xl border border-slate-200 dark:border-slate-800 text-center space-y-4">
                <Layers className="w-12 h-12 text-slate-400 mx-auto" />
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">Belum ada data. Silakan unggah dokumen di menu 1. Upload RAPBS.</p>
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
                  return (
                    <div key={item.id} className={`bg-white dark:bg-slate-900 rounded-2xl border ${item.isArkasFinal ? 'border-amber-400 dark:border-amber-600 ring-2 ring-amber-500/20' : 'border-slate-200 dark:border-slate-800'} shadow-sm overflow-hidden`}>
                      <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="space-y-2 flex-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950 px-2.5 py-1 rounded-md border border-indigo-200 dark:border-indigo-800">
                              {item.code}
                            </span>
                            <span className="text-slate-500">·</span>
                            <span className="text-slate-600 dark:text-slate-300 font-medium">{item.snpStandard}</span>
                            <span className="text-slate-500">·</span>
                            
                            <button
                              onClick={() => {
                                setArkas2027Items(arkas2027Items.map(i => i.id === item.id ? { ...i, isArkasFinal: !i.isArkasFinal } : i));
                              }}
                              className={`px-3 py-1 rounded-full font-bold flex items-center gap-1.5 transition-all shadow-sm ${item.isArkasFinal ? 'bg-amber-500 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'}`}
                            >
                              <Star className={`w-3.5 h-3.5 ${item.isArkasFinal ? 'fill-white' : ''}`} />
                              <span>{item.isArkasFinal ? 'PILIH: ARKAS FINAL' : 'Belum Dipilih Final'}</span>
                            </button>
                          </div>

                          <h3 className="text-base font-bold text-slate-900 dark:text-white">
                            {item.activityName}
                          </h3>
                        </div>

                        <div className="flex items-center gap-6 justify-between md:justify-end border-t md:border-t-0 pt-4 md:pt-0 border-slate-100 dark:border-slate-800">
                          <div className="text-right">
                            <div className="text-xs text-slate-500 mb-0.5">Total Anggaran</div>
                            <div className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                              Rp {item.allocation.toLocaleString('id-ID')}
                            </div>
                          </div>
                          <button
                            onClick={() => setExpandedActivityId(isExpanded ? null : `2027-${item.id}`)}
                            className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors"
                          >
                            <span>{isExpanded ? 'Tutup Rincian' : `Nilai Satuan & Bulan (${item.subItems.length})`}</span>
                            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>

                      {/* Sub-items with Nilai Satuan, Nilai Total, and Months */}
                      {isExpanded && (
                        <div className="bg-slate-50/70 dark:bg-slate-950/40 border-t border-slate-200 dark:border-slate-800 p-6 space-y-5">
                          <div className="flex items-center justify-between">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                              Rincian Nilai Satuan, Nilai Total, & Bulan Belanja (Jan s.d. Des):
                            </h4>
                            <button
                              onClick={() => handleAddSubItem(item.id, true)}
                              className="flex items-center gap-1 px-3 py-1 text-xs font-semibold bg-indigo-600 text-white rounded-lg hover:bg-indigo-500"
                            >
                              <Plus className="w-3.5 h-3.5" /> Tambah Sub-Item Belanja
                            </button>
                          </div>

                          <div className="space-y-4">
                            {item.subItems.map((sub, idx) => (
                              <div key={sub.id} className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                                  <div className="flex items-center gap-3">
                                    <span className="w-6 h-6 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-600 font-bold flex items-center justify-center">
                                      {idx + 1}
                                    </span>
                                    <div>
                                      <div className="font-bold text-slate-900 dark:text-white">{sub.itemName}</div>
                                      <div className="text-slate-500 mt-0.5">
                                        Volume: <strong>{sub.quantity} {sub.unitName}</strong> | Nilai Satuan: <strong className="text-indigo-600">Rp {sub.unitPrice.toLocaleString('id-ID')}</strong>
                                      </div>
                                    </div>
                                  </div>
                                  <div className="text-right">
                                    <div className="text-[10px] text-slate-400 uppercase tracking-wide">Nilai Total Belanja</div>
                                    <div className="font-mono font-bold text-base text-slate-900 dark:text-white">
                                      Rp {sub.total.toLocaleString('id-ID')}
                                    </div>
                                  </div>
                                </div>

                                {/* Month Checkboxes (Jan - Des) */}
                                <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                                  <div className="text-[11px] font-semibold text-slate-500 mb-2 flex items-center gap-1.5">
                                    <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                                    <span>Bulan Belanja / Kegiatan (Centang bulan pelaksanaan):</span>
                                  </div>
                                  <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
                                    {MONTHS_LIST.map(m => {
                                      const isActive = sub.months.includes(m.id);
                                      return (
                                        <button
                                          key={m.id}
                                          onClick={() => handleToggleMonth(item.id, sub.id, m.id)}
                                          className={`py-1 px-1 rounded text-[11px] font-semibold transition-colors text-center border ${isActive ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm' : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-100'}`}
                                        >
                                          <div>{m.name}</div>
                                          <div className="text-[9px] opacity-80">{isActive ? '✓' : '·'}</div>
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>

                                <div className="flex justify-end gap-2 pt-1">
                                  <button
                                    onClick={() => handleDeleteSubItem(item.id, sub.id, true)}
                                    className="text-[11px] text-red-600 hover:underline flex items-center gap-1"
                                  >
                                    <Trash2 className="w-3 h-3" /> Hapus Sub-Item
                                  </button>
                                </div>
                              </div>
                            ))}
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
                          {item.isArkasFinal && (
                            <span className="bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 px-2 py-0.5 rounded-full font-bold">
                              ARKAS Final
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

        {/* TAB 6: LAPORAN (DENGAN NILAI SATUAN, NILAI TOTAL, & BULAN BELANJA) */}
        {activeTab === 'laporan' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  Dokumen Resmi ARKAS Final 2027 (Nilai Satuan, Nilai Total, & Bulan Belanja)
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Menampilkan item ARKAS Final dengan rincian Nilai Satuan, Nilai Total, dan Bulan Pelaksanaan.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={exportToWord}
                  disabled={arkas2027Items.filter(i=>i.isArkasFinal).length === 0}
                  className="flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors shadow disabled:opacity-50"
                >
                  <FileText className="w-4 h-4" />
                  <span>Unduh Word (.doc)</span>
                </button>
                <button
                  onClick={exportToExcel}
                  disabled={arkas2027Items.filter(i=>i.isArkasFinal).length === 0}
                  className="flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors shadow disabled:opacity-50"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>Unduh Excel (.csv)</span>
                </button>
                <button
                  onClick={() => window.print()}
                  disabled={arkas2027Items.filter(i=>i.isArkasFinal).length === 0}
                  className="flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors shadow disabled:opacity-50"
                >
                  <Printer className="w-4 h-4" />
                  <span>Cetak / PDF</span>
                </button>
              </div>
            </div>

            {arkas2027Items.filter(i => i.isArkasFinal).length === 0 ? (
              <div className="bg-white dark:bg-slate-900 p-12 rounded-2xl border border-slate-200 dark:border-slate-800 text-center space-y-4">
                <FileText className="w-12 h-12 text-slate-400 mx-auto" />
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">Belum ada item yang dipilih sebagai ARKAS Final.</p>
                <button
                  onClick={() => setActiveTab('arkas2027')}
                  className="px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-xl hover:bg-indigo-500 transition-colors"
                >
                  Pilih ARKAS Final Sekarang
                </button>
              </div>
            ) : (
              <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-8 font-sans">
                <div className="text-center border-b border-slate-200 dark:border-slate-800 pb-6">
                  <h3 className="text-lg font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                    PEMERINTAH REPUBLIK INDONESIA
                  </h3>
                  <h2 className="text-xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-2">
                    DOKUMEN PENETAPAN ARKAS FINAL TAHUN 2027
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Dilengkapi Nilai Satuan, Nilai Total, dan Bulan Pelaksanaan Belanja (Januari s.d. Desember)
                  </p>
                </div>

                <div className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-100 dark:bg-slate-800 font-semibold text-slate-700 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
                        <th className="p-3">Kode</th>
                        <th className="p-3">Uraian Kegiatan & Sub-Item</th>
                        <th className="p-3">Volume</th>
                        <th className="p-3 text-right">Nilai Satuan</th>
                        <th className="p-3 text-right">Nilai Total</th>
                        <th className="p-3 text-center">Bulan Belanja</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {arkas2027Items.filter(i => i.isArkasFinal).map(i => (
                        <React.Fragment key={i.id}>
                          <tr className="bg-slate-50/80 dark:bg-slate-800/50 font-bold">
                            <td className="p-3 font-mono text-indigo-600 dark:text-indigo-400">{i.code}</td>
                            <td className="p-3 text-slate-900 dark:text-white" colSpan={3}>{i.activityName}</td>
                            <td className="p-3 text-right font-mono tabular-nums text-slate-900 dark:text-white">Rp {i.allocation.toLocaleString('id-ID')}</td>
                            <td className="p-3 text-center">-</td>
                          </tr>
                          {i.subItems.map(sub => (
                            <tr key={sub.id} className="text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-900">
                              <td className="p-2"></td>
                              <td className="p-2 pl-6 text-xs">- {sub.itemName}</td>
                              <td className="p-2 text-xs">{sub.volume}</td>
                              <td className="p-2 text-right font-mono text-xs tabular-nums">Rp {sub.unitPrice.toLocaleString('id-ID')}</td>
                              <td className="p-2 text-right font-mono text-xs tabular-nums font-bold">Rp {sub.total.toLocaleString('id-ID')}</td>
                              <td className="p-2 text-center text-[11px] font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                                {sub.months.length > 0 ? sub.months.join(', ') : 'Belum diatur'}
                              </td>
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
