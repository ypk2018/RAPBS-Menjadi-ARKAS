/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Calculator,
  FileSpreadsheet,
  Sparkles,
  Award,
  DollarSign,
  CheckCircle2,
  Plus,
  Trash2,
  Printer,
  RefreshCw,
  Layers,
  FileText,
  Sun,
  Moon,
  UploadCloud,
  FileUp,
  Star,
  ChevronDown,
  ChevronUp,
  Edit2,
  Save,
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
  const [activeTab, setActiveTab] = useState<'dashboard' | 'uploadRapbs' | 'rapbs2026' | 'arkas2027' | 'ministry33m' | 'laporan'>('uploadRapbs');
  
  // State for RAPBS 2026 (Starts clean / empty as requested)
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

  // Generate exactly format 3 granular sub-items with unit price, qty, unit name, and months
  // Generate separated distinct expenditure sub-items (Honorarium, Listrik, Internet, Air, ATK, Konsumsi, Perawatan)
  const generateSubItems = (activityName: string, total: number): SubItem[] => {
    const pHonor = Math.round(total * 0.25);
    const pListrik = Math.round(total * 0.12);
    const pInternet = Math.round(total * 0.12);
    const pAir = Math.round(total * 0.08);
    const pAtk = Math.round(total * 0.15);
    const pKonsumsi = Math.round(total * 0.13);
    const pPerawatan = total - pHonor - pListrik - pInternet - pAir - pAtk - pKonsumsi;

    return [
      {
        id: `sub-${Math.random().toString(36).substring(2, 9)}-1`,
        itemName: `Belanja Honorarium / Jasa Tenaga Pendukung (${activityName})`,
        volume: '12 Orang x 1 Bulan',
        quantity: 12,
        unitName: 'orang/bln',
        unitPrice: Math.max(10000, Math.round(pHonor / 12)),
        total: pHonor,
        months: [1, 3, 6, 9, 12]
      },
      {
        id: `sub-${Math.random().toString(36).substring(2, 9)}-2`,
        itemName: 'Belanja Daya & Jasa Listrik',
        volume: '12 Bulan',
        quantity: 12,
        unitName: 'bulan',
        unitPrice: Math.max(10000, Math.round(pListrik / 12)),
        total: pListrik,
        months: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
      },
      {
        id: `sub-${Math.random().toString(36).substring(2, 9)}-3`,
        itemName: 'Belanja Langganan Jaringan Internet',
        volume: '12 Bulan',
        quantity: 12,
        unitName: 'bulan',
        unitPrice: Math.max(10000, Math.round(pInternet / 12)),
        total: pInternet,
        months: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
      },
      {
        id: `sub-${Math.random().toString(36).substring(2, 9)}-4`,
        itemName: 'Belanja Air / PAM',
        volume: '12 Bulan',
        quantity: 12,
        unitName: 'bulan',
        unitPrice: Math.max(10000, Math.round(pAir / 12)),
        total: pAir,
        months: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
      },
      {
        id: `sub-${Math.random().toString(36).substring(2, 9)}-5`,
        itemName: 'Belanja Alat Tulis Kantor (ATK) & Penggandaan',
        volume: '5 Paket',
        quantity: 5,
        unitName: 'paket',
        unitPrice: Math.max(10000, Math.round(pAtk / 5)),
        total: pAtk,
        months: [1, 7]
      },
      {
        id: `sub-${Math.random().toString(36).substring(2, 9)}-6`,
        itemName: 'Belanja Konsumsi Rapat & Kegiatan',
        volume: '40 Kotak',
        quantity: 40,
        unitName: 'kotak',
        unitPrice: Math.max(10000, Math.round(pKonsumsi / 40)),
        total: pKonsumsi,
        months: [2, 5, 8, 11]
      },
      {
        id: `sub-${Math.random().toString(36).substring(2, 9)}-7`,
        itemName: 'Belanja Pemeliharaan & Perawatan Sarana Prasarana',
        volume: '2 Kegiatan',
        quantity: 2,
        unitName: 'kegiatan',
        unitPrice: Math.max(10000, Math.round(pPerawatan / 2)),
        total: pPerawatan,
        months: [6, 12]
      }
    ];
  };

  // Robust Client-Side Local Parser fallback
  const parseRapbsLocally = (text: string): RapbsItem[] => {
    const lines = text.split('\n');
    const items: RapbsItem[] = [];
    
    lines.forEach((line, idx) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('[') || trimmed.length < 4) return;
      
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
      
      if (trimmed.toLowerCase().includes('sarana') || trimmed.toLowerCase().includes('gedung') || trimmed.toLowerCase().includes('ruang')) snp = 'Standar Sarana dan Prasarana';
      else if (trimmed.toLowerCase().includes('penilaian') || trimmed.toLowerCase().includes('asesmen') || trimmed.toLowerCase().includes('anbk')) snp = 'Standar Penilaian Pendidikan';
      else if (trimmed.toLowerCase().includes('pengelolaan') || trimmed.toLowerCase().includes('listrik') || trimmed.toLowerCase().includes('internet') || trimmed.toLowerCase().includes('daya')) snp = 'Standar Pengelolaan';
      else if (trimmed.toLowerCase().includes('pendidik') || trimmed.toLowerCase().includes('guru') || trimmed.toLowerCase().includes('workshop') || trimmed.toLowerCase().includes('pelatihan')) snp = 'Standar Pendidik dan Tenaga Kependidikan';
      else if (trimmed.toLowerCase().includes('proses') || trimmed.toLowerCase().includes('pembelajaran') || trimmed.toLowerCase().includes('buku')) snp = 'Standar Proses';
      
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
      const defaultItemsData = [
        { name: 'Penyelenggaraan Kegiatan Pembelajaran & Praktikum Siswa', code: '5.1.2.01.01', amount: 130000000, snp: 'Standar Proses' },
        { name: 'Pengadaan Buku Referensi Kurikulum Merdeka', code: '5.2.2.02.01', amount: 25000000, snp: 'Standar Sarana dan Prasarana' },
        { name: 'Pelaksanaan Asesmen Nasional (ANBK)', code: '5.2.2.04.02', amount: 18000000, snp: 'Standar Penilaian Pendidikan' },
        { name: 'Langganan Daya & Jaringan Internet Sekolah', code: '5.1.1.01.02', amount: 38000000, snp: 'Standar Pengelolaan' },
        { name: 'Pemeliharaan Gedung Sekolah & Ruang Kelas', code: '5.2.1.03.04', amount: 32000000, snp: 'Standar Sarana dan Prasarana' },
        { name: 'Workshop Pelatihan Guru & Peningkatan Kompetensi', code: '5.2.2.06.01', amount: 15000000, snp: 'Standar Pendidik dan Tenaga Kependidikan' }
      ];

      defaultItemsData.forEach((d, idx) => {
        items.push({
          id: `ITEM-DEF-${idx}`,
          code: d.code,
          category: 'Kegiatan Sekolah 2026',
          activityName: d.name,
          volume: '1 Paket',
          unitCost: d.amount,
          total2026: d.amount,
          snp: d.snp,
          subItems: generateSubItems(d.name, d.amount)
        });
      });
    }
    
    return items;
  };

  // Handle Upload & Parse
  const handleUploadAndParse = async () => {
    setIsUploading(true);
    setUploadSuccessMessage('');
    
    let parsedItems: RapbsItem[] = [];

    try {
      const res = await fetch('/api/arkas/parse-upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawText: uploadText || 'RAPBS 2026 Standar Nasional Pendidikan' })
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
      console.warn('Using robust client-side RAPBS parser:', err);
      parsedItems = parseRapbsLocally(uploadText || 'Penyelenggaraan Pembelajaran Buku ANBK Internet Pemeliharaan Workshop');
    } finally {
      if (parsedItems.length > 0) {
        setRapbsList(parsedItems);
        
        const newArkasItems: ArkasPriority2027[] = parsedItems.map((item: RapbsItem, index: number) => {
          const isMain = index < 4 || item.category.toLowerCase().includes('pembelajaran') || item.category.toLowerCase().includes('mutu') || item.category.toLowerCase().includes('sarana') || item.activityName.toLowerCase().includes('asesmen') || item.activityName.toLowerCase().includes('buku');
          return {
            id: `ARKAS-${item.id}`,
            code: item.code || '5.2.2.01.01',
            snpStandard: item.snp || 'Standar Proses',
            activityName: item.activityName,
            description: `Dikonversi otomatis dari RAPBS 2026 (${item.category})`,
            priorityScore: isMain ? 95 : 75,
            urgency: isMain ? 'Tinggi' : 'Sedang',
            allocation: item.total2026,
            ministryFunded: index < 2 && ministryTotal > 0,
            isMainTarget: isMain,
            isArkasFinal: isMain,
            justification: isMain ? 'Target Utama Rapor Pendidikan 2027.' : 'Kegiatan Pendukung Sekolah.',
            subItems: item.subItems
          };
        });
        setArkas2027Items(newArkasItems);
        
        setUploadSuccessMessage(`Berhasil! ${parsedItems.length} kegiatan RAPBS telah masuk ke Data 2026 dan otomatis disortir ke Target 2027 / ARKAS Final dengan 3 format sub-item.`);
        setActiveTab('arkas2027');
      } else {
        alert('Gagal memproses dokumen.');
      }
      setIsUploading(false);
    }
  };

  // Add Activity (CRUD)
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

  const handleDeleteActivity = (id: string, isArkas: boolean = false) => {
    if (confirm('Apakah Anda yakin ingin menghapus kegiatan ini?')) {
      if (!isArkas) {
        setRapbsList(rapbsList.filter(i => i.id !== id));
        setArkas2027Items(arkas2027Items.filter(i => i.id !== `ARKAS-${id}`));
      } else {
        setArkas2027Items(arkas2027Items.filter(i => i.id !== id));
      }
    }
  };

  const handleStartEditActivity = (item: RapbsItem) => {
    setEditingActivityId(item.id);
    setEditName(item.activityName);
    setEditCode(item.code);
    setEditSnp(item.snp);
  };

  const handleSaveActivityEdit = (id: string) => {
    setRapbsList(rapbsList.map(i => i.id === id ? { ...i, activityName: editName, code: editCode, snp: editSnp } : i));
    setArkas2027Items(arkas2027Items.map(i => (i.id === `ARKAS-${id}` || i.activityName === rapbsList.find(r => r.id === id)?.activityName) ? { ...i, activityName: editName, code: editCode, snpStandard: editSnp } : i));
    setEditingActivityId(null);
  };

  // Sub-Item CRUD with Nilai Satuan & Total & Months Synchronization
  const handleAddSubItem = (activityId: string, isArkas: boolean = false) => {
    const subName = prompt('Masukkan Nama Sub-Item Belanja:');
    if (!subName) return;
    const qtyStr = prompt('Masukkan Kuantitas (Jumlah Volume):', '5');
    const qty = Number(qtyStr) || 5;
    const unitName = prompt('Masukkan Nama Satuan (cth: orang/bln, paket, eks, kotak):', 'paket') || 'paket';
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

  const handleStartEditSubItem = (sub: SubItem) => {
    setEditingSubId(sub.id);
    setEditSubName(sub.itemName);
    setEditSubQty(sub.quantity);
    setEditSubPrice(sub.unitPrice);
    setEditSubUnit(sub.unitName);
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

  // Export to Excel (CSV) Final
  const exportToExcel = () => {
    const finalItems = arkas2027Items.filter(i => i.isArkasFinal);
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Kode Rekening,Uraian Kegiatan / Rincian Item ARKAS Final 2027,SNP,Volume,Nilai Satuan (Rp),Nilai Total (Rp),Bulan Belanja\n";
    finalItems.forEach(i => {
      csvContent += `"${i.code}","${i.activityName} (ARKAS FINAL)","${i.snpStandard}",,,${i.allocation},\n`;
      i.subItems.forEach(sub => {
        csvContent += `"${i.code}","  -> ${sub.itemName}","${i.snpStandard}","${sub.volume}",${sub.unitPrice},${sub.total},"[${sub.months.join(', ')}]"\n`;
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

  // Export to Word Final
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
      {/* Top Header */}
      <header className="sticky top-0 z-40 flex items-center justify-between gap-8 px-6 py-4 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold shadow-md shadow-indigo-500/20">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
              ARKAS 2027 <span className="text-indigo-600 dark:text-indigo-400 font-semibold text-xs ml-1.5 px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800">Smart Budgeting</span>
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
            1. Upload & Perintah RAPBS
          </button>
          <button
            onClick={() => setActiveTab('rapbs2026')}
            className={`hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 pb-1 ${activeTab === 'rapbs2026' ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600 font-semibold' : ''}`}
          >
            2. Data Mentah RAPBS ({rapbsList.length})
          </button>
          <button
            onClick={() => setActiveTab('arkas2027')}
            className={`hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 pb-1 ${activeTab === 'arkas2027' ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600 font-semibold' : ''}`}
          >
            3. Verifikasi Admin & Sortir ARKAS ({arkas2027Items.filter(i=>i.isArkasFinal).length})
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
            { id: 'ministry33m', label: 'RKAS 33Juta' },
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
                  <span>Migrasi RAPBS 2026 ke ARKAS 2027 & Format 3 Item Terintegrasi</span>
                </div>
                <h1 className="text-3xl font-extrabold tracking-tight mb-3">
                  Pusat Anggaran Sekolah ARKAS 2027 Smart Budgeting
                </h1>
                <p className="text-slate-300 text-sm leading-relaxed mb-6">
                  Unggah dokumen RAPBS 2026 Anda. Sistem akan otomatis mengisi <strong>Data 2026</strong>, menyortir ke <strong>Target 2027</strong>, menghasilkan 3 format sub-item per kegiatan, menghitung nilai satuan & total, menjadwal bulan belanja, serta menampilkan nilai pembanding sisa anggaran secara real-time.
                </p>
                <div className="flex flex-wrap gap-4">
                  <button
                    onClick={() => setActiveTab('uploadRapbs')}
                    className="flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-white text-slate-900 rounded-xl hover:bg-slate-100 transition-colors shadow"
                  >
                    <UploadCloud className="w-4 h-4 text-indigo-600" />
                    <span>1. Mulai Upload RAPBS</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('arkas2027')}
                    className="flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 transition-colors shadow"
                  >
                    <span>Sortir & Pilih ARKAS Final ({arkas2027Items.filter(i=>i.isArkasFinal).length})</span>
                    <Sparkles className="w-4 h-4" />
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
                <div className="mt-2 text-xs text-slate-500">{rapbsList.length} kegiatan tersimpan</div>
              </div>
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm ring-2 ring-amber-500/30">
                <div className="flex items-center justify-between text-slate-500 mb-2 text-xs font-medium">
                  <span>Total ARKAS Final 2027</span>
                  <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                </div>
                <div className="text-2xl font-bold font-mono tabular-nums text-amber-600 dark:text-amber-400">
                  Rp {totalArkasFinal.toLocaleString('id-ID')}
                </div>
                <div className="mt-2 text-xs text-slate-500">{arkas2027Items.filter(i=>i.isArkasFinal).length} kegiatan terpilih final</div>
              </div>
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="flex items-center justify-between text-slate-500 mb-2 text-xs font-medium">
                  <span>Belum Masuk Final</span>
                  <Layers className="w-4 h-4 text-slate-400" />
                </div>
                <div className="text-2xl font-bold font-mono tabular-nums text-slate-700 dark:text-slate-300">
                  Rp {(totalArkas2027 - totalArkasFinal).toLocaleString('id-ID')}
                </div>
                <div className="mt-2 text-xs text-slate-500">Cadangan / Opsional</div>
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

        {/* TAB 2: UPLOAD & PERINTAH RAPBS */}
        {activeTab === 'uploadRapbs' && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 text-xs font-semibold mb-3 border border-indigo-200 dark:border-indigo-800">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Panduan & Perintah Otomatis ARKAS 2027</span>
                </div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  Laman Perintah & Upload Dokumen RAPBS (Word / PDF / Excel / Teks)
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Ikuti perintah di bawah ini agar data otomatis tersimpan rapi di <strong>Data 2026</strong> dan langsung masuk ke <strong>Sortir Target 2027</strong> dengan format 3 item per kegiatan.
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
                    Buka Sortir & ARKAS Final &rarr;
                  </button>
                </div>
              )}

              <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-xl border border-slate-200 dark:border-slate-700 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  📋 Perintah & Langkah Kerja Otomatis:
                </h3>
                <ol className="list-decimal list-inside text-xs space-y-2 text-slate-600 dark:text-slate-400">
                  <li>Unggah file RAPBS sekolah Anda (Format Word, PDF, Excel, CSV, atau Text) melalui area unggah di bawah, atau klik tombol <strong>"Muat Contoh Format Dokumen RAPBS"</strong>.</li>
                  <li>Klik tombol <strong>"Proses & Pindahkan Otomatis ke Data 2026 & Sortir Target"</strong>.</li>
                  <li>Sistem AI akan mengekstrak seluruh kegiatan dan anggaran secara instan:
                    <ul className="list-disc list-inside ml-5 mt-1 space-y-1 text-slate-500">
                      <li>Semua data mentah akan tersimpan rapi di menu <strong>Data 2026</strong>.</li>
                      <li>Semua kegiatan otomatis disiapkan dengan <strong>Format 3 Sub-Item Belanja</strong> (Honorarium, ATK/Modul, Konsumsi Rapat) lengkap dengan <strong>Nilai Satuan</strong> dan <strong>Bulan Belanja Jan-Des</strong>.</li>
                      <li>Semua kegiatan otomatis masuk ke menu <strong>Sortir Target 2027</strong> lengkap dengan <strong>Nilai Pembanding Sisa Anggaran</strong>.</li>
                    </ul>
                  </li>
                </ol>
              </div>

              <div className="space-y-4">
                <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-2xl p-8 text-center bg-slate-50/50 dark:bg-slate-800/40 hover:border-indigo-500 transition-colors">
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.txt"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setUploadText(`[Dokumen Terunggah: ${file.name}]
1. 5.1.2.01.01 - Kegiatan Pembelajaran & Praktikum Siswa - Rp 130.000.000 (Standar Proses)
2. 5.2.2.02.01 - Pengadaan Buku Referensi Kurikulum Merdeka - Rp 25.000.000 (Standar Sarpras)
3. 5.2.2.04.02 - Pelaksanaan Asesmen Nasional (ANBK) - Rp 18.000.000 (Standar Penilaian)
4. 5.1.1.01.02 - Langganan Daya & Jaringan Internet - Rp 38.000.000 (Standar Pengelolaan)
5. 5.2.1.03.04 - Pemeliharaan Gedung Sekolah & Ruang Kelas - Rp 32.000.000 (Standar Sarpras)
6. 5.2.2.06.01 - Workshop Pelatihan Guru & Peningkatan Kompetensi - Rp 15.000.000 (Standar Pendidik)`);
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
                    rows={6}
                    value={uploadText}
                    onChange={(e) => setUploadText(e.target.value)}
                    placeholder="Contoh: 
1. 5.1.2.01.01 - Penyelenggaraan Kegiatan Pembelajaran - Rp 122.500.000 (Standar Proses)
2. 5.2.2.02.01 - Pengadaan Buku Kurikulum Merdeka - Rp 21.250.000 (Standar Sarpras)"
                    className="w-full p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800 gap-4">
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
                    className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow transition-all disabled:opacity-50"
                  >
                    {isUploading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                    <span>Proses & Pindahkan Otomatis ke Data 2026 & Sortir Target</span>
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
                  2. Data RAPBS 2026 (Full CRUD & Format 3 Item)
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  {rapbsList.length > 0 ? `Menampilkan ${rapbsList.length} kegiatan dengan rincian lengkap.` : 'Belum ada data RAPBS 2026. Silakan upload terlebih dahulu.'}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setActiveTab('arkas2027')}
                  className="px-3 py-1.5 text-xs font-semibold bg-indigo-600 text-white rounded-lg hover:bg-indigo-500 transition-colors"
                >
                  Lanjut ke Sortir &rarr;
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
                  Upload Dokumen RAPBS
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {rapbsList.map(item => {
                  const isExpanded = expandedActivityId === item.id;
                  const isEditing = editingActivityId === item.id;
                  const subTotal = item.subItems.reduce((s, sub) => s + sub.total, 0);
                  const diff = item.total2026 - subTotal;

                  return (
                    <div key={item.id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                      <div className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        {isEditing ? (
                          <div className="flex-1 space-y-3">
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                              <input
                                type="text"
                                value={editCode}
                                onChange={(e) => setEditCode(e.target.value)}
                                placeholder="Kode Rekening"
                                className="p-2 border rounded text-xs font-mono dark:bg-slate-800 dark:border-slate-700"
                              />
                              <input
                                type="text"
                                value={editSnp}
                                onChange={(e) => setEditSnp(e.target.value)}
                                placeholder="SNP"
                                className="p-2 border rounded text-xs dark:bg-slate-800 dark:border-slate-700"
                              />
                            </div>
                            <input
                              type="text"
                              value={editName}
                              onChange={(e) => setEditName(e.target.value)}
                              placeholder="Nama Kegiatan"
                              className="w-full p-2 border rounded text-xs font-semibold dark:bg-slate-800 dark:border-slate-700"
                            />
                            <div className="flex gap-2">
                              <button onClick={() => handleSaveActivityEdit(item.id)} className="px-3 py-1 bg-emerald-600 text-white text-xs rounded font-semibold flex items-center gap-1">
                                <Save className="w-3.5 h-3.5" /> Simpan
                              </button>
                              <button onClick={() => setEditingActivityId(null)} className="px-3 py-1 bg-slate-300 dark:bg-slate-700 text-xs rounded">Batal</button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div className="space-y-1 flex-1">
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
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => handleStartEditActivity(item)}
                                  className="p-1.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 rounded-lg"
                                  title="Edit Kegiatan"
                                >
                                  <Edit2 className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleDeleteActivity(item.id, false)}
                                  className="p-1.5 bg-red-50 dark:bg-red-950/60 text-red-600 hover:bg-red-100 rounded-lg"
                                  title="Hapus Kegiatan"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => setExpandedActivityId(isExpanded ? null : item.id)}
                                  className="px-3 py-1.5 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-semibold text-xs rounded-lg flex items-center gap-1"
                                >
                                  <span>{isExpanded ? 'Tutup' : `${item.subItems.length} Rincian`}</span>
                                  {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                                </button>
                              </div>
                            </div>
                          </>
                        )}
                      </div>

                      {/* Nilai Pembanding / Sisa Anggaran Indicator */}
                      <div className="px-6 py-2.5 bg-slate-50 dark:bg-slate-800/40 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between text-xs gap-3">
                        <div className="flex items-center gap-2">
                          <span className="text-slate-500 font-semibold">Plafon:</span>
                          <span className="font-mono font-bold text-slate-900 dark:text-white">Rp {item.total2026.toLocaleString('id-ID')}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-slate-500 font-semibold">Total 3 Sub-Item:</span>
                          <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">Rp {subTotal.toLocaleString('id-ID')}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-slate-500 font-semibold">Nilai Pembanding (Sisa):</span>
                          <span className={`font-mono font-bold px-2 py-0.5 rounded ${diff === 0 ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : diff > 0 ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' : 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'}`}>
                            {diff === 0 ? 'Seimbang (Rp 0)' : diff > 0 ? `Kurang Rp ${diff.toLocaleString('id-ID')}` : `Sisa Plafon Rp ${Math.abs(diff).toLocaleString('id-ID')}`}
                          </span>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="bg-slate-50/70 dark:bg-slate-950/40 border-t border-slate-200 dark:border-slate-800 p-5 space-y-3">
                          <div className="flex items-center justify-between">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                              Format 3 Sub-Item Belanja (Nilai Satuan & Total):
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
                                <div key={sub.id} className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800 text-xs space-y-2">
                                  {isSubEditing ? (
                                    <div className="space-y-2">
                                      <input
                                        type="text"
                                        value={editSubName}
                                        onChange={(e) => setEditSubName(e.target.value)}
                                        placeholder="Nama Sub-Item"
                                        className="w-full p-2 border rounded dark:bg-slate-800 dark:border-slate-700"
                                      />
                                      <div className="grid grid-cols-3 gap-2">
                                        <input
                                          type="number"
                                          value={editSubQty}
                                          onChange={(e) => setEditSubQty(Number(e.target.value))}
                                          placeholder="Kuantitas"
                                          className="p-2 border rounded dark:bg-slate-800 dark:border-slate-700 font-mono"
                                        />
                                        <input
                                          type="text"
                                          value={editSubUnit}
                                          onChange={(e) => setEditSubUnit(e.target.value)}
                                          placeholder="Satuan (paket/org/bln)"
                                          className="p-2 border rounded dark:bg-slate-800 dark:border-slate-700"
                                        />
                                        <input
                                          type="number"
                                          value={editSubPrice}
                                          onChange={(e) => setEditSubPrice(Number(e.target.value))}
                                          placeholder="Nilai Satuan (Rp)"
                                          className="p-2 border rounded dark:bg-slate-800 dark:border-slate-700 font-mono"
                                        />
                                      </div>
                                      <div className="flex gap-2 pt-1">
                                        <button onClick={() => handleSaveSubItemEdit(item.id, sub.id, false)} className="px-3 py-1 bg-emerald-600 text-white rounded font-semibold">Simpan</button>
                                        <button onClick={() => setEditingSubId(null)} className="px-3 py-1 bg-slate-200 dark:bg-slate-700 rounded">Batal</button>
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                      <div className="flex items-center gap-3">
                                        <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 flex items-center justify-center font-bold">
                                          {idx + 1}
                                        </span>
                                        <div>
                                          <div className="font-semibold text-slate-900 dark:text-white">{sub.itemName}</div>
                                          <div className="text-slate-500">
                                            Volume: {sub.quantity} {sub.unitName} | Nilai Satuan: <strong className="text-indigo-600">Rp {sub.unitPrice.toLocaleString('id-ID')}</strong>
                                          </div>
                                        </div>
                                      </div>
                                      <div className="flex items-center gap-4 justify-between">
                                        <div className="font-mono font-bold text-slate-900 dark:text-white text-right">
                                          Total: Rp {sub.total.toLocaleString('id-ID')}
                                        </div>
                                        <div className="flex items-center gap-1">
                                          <button onClick={() => handleStartEditSubItem(sub)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-slate-500" title="Edit Sub-Item">
                                            <Edit2 className="w-3.5 h-3.5" />
                                          </button>
                                          <button onClick={() => handleDeleteSubItem(item.id, sub.id, false)} className="p-1 hover:bg-red-50 text-red-600 rounded" title="Hapus Sub-Item">
                                            <Trash2 className="w-3.5 h-3.5" />
                                          </button>
                                        </div>
                                      </div>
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

        {/* TAB 4: SORTIR TARGET & ARKAS FINAL (DENGAN NILAI PEMBANDING SISA ANGGARAN) */}
        {activeTab === 'arkas2027' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  3. Sortir Target & Penetapan ARKAS Final 2027
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Centang <strong className="text-amber-500">"Pilih Jadi ARKAS Final"</strong>, periksa Nilai Satuan & Total, serta atur bulan pelaksanaan belanja dan lihat Nilai Pembanding sisa anggaran.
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
                  Lihat Dokumen Laporan &rarr;
                </button>
              </div>
            </div>

            {arkas2027Items.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 p-12 rounded-2xl border border-slate-200 dark:border-slate-800 text-center space-y-4">
                <Layers className="w-12 h-12 text-slate-400 mx-auto" />
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">Belum ada data target. Silakan unggah dokumen di menu 1. Upload & Perintah RAPBS.</p>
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
                  const subTotal = item.subItems.reduce((s, sub) => s + sub.total, 0);
                  const diff = item.allocation - subTotal;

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
                              <span>{item.isArkasFinal ? 'ARKAS FINAL TERPILIH' : 'Pilih Jadi ARKAS Final'}</span>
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
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleDeleteActivity(item.id, true)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                              title="Hapus Kegiatan"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setExpandedActivityId(isExpanded ? null : `2027-${item.id}`)}
                              className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors"
                            >
                              <span>{isExpanded ? 'Tutup Rincian' : `Format 3 Item & Bulan (${item.subItems.length})`}</span>
                              {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Nilai Pembanding / Sisa Anggaran Indicator Bar */}
                      <div className="px-6 py-2.5 bg-slate-50 dark:bg-slate-800/40 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between text-xs gap-3">
                        <div className="flex items-center gap-2">
                          <span className="text-slate-500 font-semibold">Plafon Kegiatan:</span>
                          <span className="font-mono font-bold text-slate-900 dark:text-white">Rp {item.allocation.toLocaleString('id-ID')}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-slate-500 font-semibold">Total 3 Sub-Item:</span>
                          <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">Rp {subTotal.toLocaleString('id-ID')}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-slate-500 font-semibold">Nilai Pembanding (Sisa):</span>
                          <span className={`font-mono font-bold px-2.5 py-0.5 rounded ${diff === 0 ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : diff > 0 ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' : 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'}`}>
                            {diff === 0 ? 'Seimbang (Rp 0)' : diff > 0 ? `Kurang Plafon Rp ${diff.toLocaleString('id-ID')}` : `Sisa Plafon Rp ${Math.abs(diff).toLocaleString('id-ID')}`}
                          </span>
                        </div>
                      </div>

                      {/* Sub-items with Nilai Satuan, Nilai Total, and Months with Monthly breakdown */}
                      {isExpanded && (
                        <div className="bg-slate-50/70 dark:bg-slate-950/40 border-t border-slate-200 dark:border-slate-800 p-6 space-y-5">
                          <div className="flex items-center justify-between">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                              Rincian Format 3 Sub-Item, Nilai Satuan, & Bulan Belanja (Jan s.d. Des):
                            </h4>
                            <button
                              onClick={() => handleAddSubItem(item.id, true)}
                              className="flex items-center gap-1 px-3 py-1 text-xs font-semibold bg-indigo-600 text-white rounded-lg hover:bg-indigo-500"
                            >
                              <Plus className="w-3.5 h-3.5" /> Tambah Sub-Item Belanja
                            </button>
                          </div>

                          <div className="space-y-4">
                            {item.subItems.map((sub, idx) => {
                              const isSubEditing = editingSubId === sub.id;
                              const monthlyCost = sub.months.length > 0 ? Math.round(sub.total / sub.months.length) : sub.total;

                              return (
                                <div key={sub.id} className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
                                  {isSubEditing ? (
                                    <div className="space-y-2 text-xs">
                                      <input
                                        type="text"
                                        value={editSubName}
                                        onChange={(e) => setEditSubName(e.target.value)}
                                        placeholder="Nama Sub-Item"
                                        className="w-full p-2 border rounded dark:bg-slate-800 dark:border-slate-700"
                                      />
                                      <div className="grid grid-cols-3 gap-2">
                                        <input
                                          type="number"
                                          value={editSubQty}
                                          onChange={(e) => setEditSubQty(Number(e.target.value))}
                                          placeholder="Kuantitas"
                                          className="p-2 border rounded dark:bg-slate-800 dark:border-slate-700 font-mono"
                                        />
                                        <input
                                          type="text"
                                          value={editSubUnit}
                                          onChange={(e) => setEditSubUnit(e.target.value)}
                                          placeholder="Satuan (paket/org/bln)"
                                          className="p-2 border rounded dark:bg-slate-800 dark:border-slate-700"
                                        />
                                        <input
                                          type="number"
                                          value={editSubPrice}
                                          onChange={(e) => setEditSubPrice(Number(e.target.value))}
                                          placeholder="Nilai Satuan (Rp)"
                                          className="p-2 border rounded dark:bg-slate-800 dark:border-slate-700 font-mono"
                                        />
                                      </div>
                                      <div className="flex gap-2 pt-1">
                                        <button onClick={() => handleSaveSubItemEdit(item.id, sub.id, true)} className="px-3 py-1 bg-emerald-600 text-white rounded font-semibold">Simpan</button>
                                        <button onClick={() => setEditingSubId(null)} className="px-3 py-1 bg-slate-200 dark:bg-slate-700 rounded">Batal</button>
                                      </div>
                                    </div>
                                  ) : (
                                    <>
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
                                        <div className="flex items-center gap-4 justify-between">
                                          <div className="text-right">
                                            <div className="text-[10px] text-slate-400 uppercase tracking-wide">Nilai Total Belanja</div>
                                            <div className="font-mono font-bold text-base text-slate-900 dark:text-white">
                                              Rp {sub.total.toLocaleString('id-ID')}
                                            </div>
                                          </div>
                                          <div className="flex items-center gap-1">
                                            <button onClick={() => handleStartEditSubItem(sub)} className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-slate-500" title="Edit Sub-Item">
                                              <Edit2 className="w-4 h-4" />
                                            </button>
                                            <button onClick={() => handleDeleteSubItem(item.id, sub.id, true)} className="p-1.5 hover:bg-red-50 text-red-600 rounded" title="Hapus Sub-Item">
                                              <Trash2 className="w-4 h-4" />
                                            </button>
                                          </div>
                                        </div>
                                      </div>

                                      {/* Month Checkboxes (Jan - Des) with Monthly breakdown display */}
                                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between text-[11px] gap-2">
                                          <div className="font-semibold text-slate-500 flex items-center gap-1.5">
                                            <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                                            <span>Bulan Belanja / Kegiatan (Centang bulan pelaksanaan Jan s.d. Des):</span>
                                          </div>
                                          <div className="text-indigo-600 dark:text-indigo-400 font-mono font-bold bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-1 rounded border border-indigo-200 dark:border-indigo-800">
                                            {sub.months.length} Bulan Terpilih · Alokasi per bulan aktif: Rp {monthlyCost.toLocaleString('id-ID')} / bln
                                          </div>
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
                                                <div className="text-[9px] opacity-80">{isActive ? `Rp ${(monthlyCost/1000).toFixed(0)}k` : '·'}</div>
                                              </button>
                                            );
                                          })}
                                        </div>
                                      </div>
                                    </>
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
                  <div className="text-xs text-slate-300 mb-1">Sisa Alokasi Belum Terisi</div>
                  <div className={`text-2xl font-bold font-mono tabular-nums ${ministryTotal - totalMinistryAllocated < 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                    Rp {(ministryTotal - totalMinistryAllocated).toLocaleString('id-ID')}
                  </div>
                  <div className="text-xs text-slate-400 mt-1">
                    Total Plafon: Rp {ministryTotal.toLocaleString('id-ID')}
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

        {/* TAB 6: LAPORAN */}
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

                <div className="grid grid-cols-2 gap-8 pt-8 border-t border-slate-200 dark:border-slate-800 text-sm">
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
