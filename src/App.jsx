import React, { useState, useEffect } from 'react';
import { 
    Book, 
    FileText, 
    Calendar, 
    Target, 
    LayoutList, 
    Settings, 
    LogOut,
    Download,
    CheckCircle2,
    Loader2,
    AlertCircle,
    Printer,
    GraduationCap,
    Building,
    BookOpen
} from 'lucide-react';

const PROMPT_TEMPLATES = {
    analisisCP: `Bertindaklah sebagai Guru Ahli dan Pengembang Kurikulum Merdeka.
Tugas Anda: Membuat Analisis Capaian Pembelajaran (CP) berdasarkan data berikut:
Mata Pelajaran: {mapel} (Fase {fase})
CP Umum: {cpUmum}
CP Per Elemen: {cpElemen}
Nama Guru: {guru} (NIP: {nipGuru})
Kepala Sekolah: {kepsek} (NIP: {nipKepsek})
Kota & Tanggal: {kotaTanggal}

Buatlah dalam format HTML murni tabel (tanpa tag <html>, <body>, atau markdown backticks).
Gunakan <table class="w-full border-collapse border border-gray-300 text-sm mb-8">.
Gunakan <th class="border border-gray-300 bg-emerald-100 p-2 text-left">.
Kolom tabel: No, Elemen, Capaian Pembelajaran, Kompetensi yang Dituju, Ruang Lingkup Materi.
Di bagian bawah tabel, tambahkan format tanda tangan rapi (tanpa border) menggunakan <table> dengan lebar 100%. Sebelah kiri Kepala Sekolah ({kepsek}, NIP {nipKepsek}), sebelah kanan Guru Mata Pelajaran ({guru}, NIP {nipGuru}). Kota dan tanggal {kotaTanggal} wajib diisi.`,

    tp: `Berdasarkan Analisis CP berikut:\n{prevData}\n\nBuatlah Tujuan Pembelajaran (TP) untuk {mapel} Fase {fase}.
Nama Guru: {guru} (NIP: {nipGuru}), Kepala Sekolah: {kepsek} (NIP: {nipKepsek}), Tanggal: {kotaTanggal}.
Format output: HTML murni tabel (tanpa markdown).
Kolom tabel: No, Elemen, Tujuan Pembelajaran (TP).`,

    atp: `Berdasarkan Tujuan Pembelajaran berikut:\n{prevData}\n\nBuatlah Alur Tujuan Pembelajaran (ATP) untuk {mapel} Fase {fase}.
Alokasi Waktu Total: {alokasiWaktu}.
Nama Guru: {guru} (NIP: {nipGuru}), Kepala Sekolah: {kepsek} (NIP: {nipKepsek}), Tanggal: {kotaTanggal}.
Format output: HTML murni tabel (tanpa markdown).
Kolom tabel: No, Elemen, Tujuan Pembelajaran (TP), Materi Pokok, Profil Pelajar Pancasila, Alokasi Waktu (JP).`,

    prota: `Berdasarkan ATP berikut:\n{prevData}\n\nBuatlah Program Tahunan (Prota) untuk {mapel} Fase {fase} Tahun Pelajaran {tahun}.
Kalender Pendidikan: {kalender}.
Nama Guru: {guru} (NIP: {nipGuru}), Kepala Sekolah: {kepsek} (NIP: {nipKepsek}), Tanggal: {kotaTanggal}.
Format output: HTML murni tabel (tanpa markdown).
Kolom tabel: Semester, No, Materi Pokok/Tujuan Pembelajaran, Alokasi Waktu (JP), Keterangan.`,

    prosem1: `Berdasarkan Prota berikut:\n{prevData}\n\nBuatlah Program Semester (Prosem) KHUSUS SEMESTER 1 untuk {mapel} Fase {fase}.
Tahun Pelajaran: {tahun}. JP per Minggu: {jpMinggu}. Kalender: {kalender}.
Nama Guru: {guru} (NIP: {nipGuru}), Kepala Sekolah: {kepsek} (NIP: {nipKepsek}), Tanggal: {kotaTanggal}.
Format output: HTML murni tabel (tanpa markdown).
Kolom tabel: No, Tujuan Pembelajaran / Materi, Alokasi Waktu (JP), Bulan & Minggu ke-.`,

    prosem2: `Berdasarkan Prota berikut:\n{prevData}\n\nBuatlah Program Semester (Prosem) KHUSUS SEMESTER 2 untuk {mapel} Fase {fase}.
Tahun Pelajaran: {tahun}. JP per Minggu: {jpMinggu}. Kalender: {kalender}.
Nama Guru: {guru} (NIP: {nipGuru}), Kepala Sekolah: {kepsek} (NIP: {nipKepsek}), Tanggal: {kotaTanggal}.
Format output: HTML murni tabel (tanpa markdown).
Kolom tabel: No, Tujuan Pembelajaran / Materi, Alokasi Waktu (JP), Bulan & Minggu ke-.`,

    kktp: `Berdasarkan ATP berikut:\n{prevData}\n\nBuatlah Kriteria Ketercapaian Tujuan Pembelajaran (KKTP) untuk {mapel} Fase {fase}.
Rentang Nilai: {rentangNilai}
Nama Guru: {guru} (NIP: {nipGuru}), Kepala Sekolah: {kepsek} (NIP: {nipKepsek}), Tanggal: {kotaTanggal}.
Format output: HTML murni tabel (tanpa markdown).
Kolom tabel: No, Tujuan Pembelajaran (TP), Kompleksitas (T/S/R), Daya Dukung (T/S/R), Intake Siswa (T/S/R), Nilai KKTP.`,

    modul: `Bertindaklah sebagai Guru Ahli. Buatlah SATU Modul Ajar LENGKAP.
Data Sekolah: {sekolah}, Mata Pelajaran: {mapel}, Fase/Kelas: {fase}, Alokasi Waktu Total: {totalJP} JP ({jumlahPertemuan} Pertemuan).
Nama Guru: {guru} (NIP: {nipGuru}), Kepala Sekolah: {kepsek} (NIP: {nipKepsek}), Tanggal: {kotaTanggal}.
Fokus TP: "{selectedTP}"
Materi Utama: "{selectedMateri}"
Model Pembelajaran: "{modelPembelajaran}"

Sistematika Modul (Gunakan Heading HTML <h3>, <h4> dan list):
1. Informasi Umum (Identitas, Kompetensi Awal, Profil Pelajar Pancasila, Sarana Prasarana, Target Peserta Didik, Model Pembelajaran: {modelPembelajaran}).
2. Komponen Inti:
   - Tujuan Pembelajaran
   - Pemahaman Bermakna
   - Pertanyaan Pemantik
   - Kegiatan Pembelajaran (Rincian Pendahuluan, Inti, dan Penutup secara spesifik untuk {jumlahPertemuan} pertemuan).
3. Asesmen (Formatif/Sumatif).
4. Lampiran (LKPD singkat, Bahan Bacaan, Glosarium, Daftar Pustaka).

Format output: HTML murni (tanpa markdown). Di bagian bawah, sertakan tabel tanda tangan.`
};

export default function App() {
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [activeTab, setActiveTab] = useState('data-global');
    const [isGenerating, setIsGenerating] = useState(false);
    const [generationProgress, setGenerationProgress] = useState(0);
    const [currentGeneratingDoc, setCurrentGeneratingDoc] = useState('');
    
    const [globalData, setGlobalData] = useState({
        provinsiKota: 'Sulawesi Selatan / Makassar',
        dinas: 'Dinas Pendidikan Kota Makassar',
        sekolah: 'SMP Negeri 1 Makassar',
        alamat: 'Jl. Bawakaraeng No. 1, Makassar',
        mapel: 'Informatika',
        singkatan: 'INF',
        fase: 'D / VII',
        tahun: '2026/2027',
        alokasiWaktu: '144 JP',
        jpMinggu: '4 JP',
        durasi: '40',
        rentangNilai: '0-74 (Belum Berkembang), 75-84 (Berkembang), 85-100 (Sangat Berkembang)',
        kalender: 'Semester 1: 18 Pekan Efektif. Semester 2: 16 Pekan Efektif.',
        cpUmum: 'Pada akhir fase D, peserta didik mampu memahami dampak sosial informatika, berpikir komputasional, membuat program, dan berkolaborasi.',
        cpElemen: 'Berpikir Komputasional (BK): Mampu memecahkan masalah.\nTeknologi Informasi dan Komunikasi (TIK): Mampu menggunakan aplikasi.',
        elemenList: 'BK, TIK, SK, JKI, AD, AP, DSI, PLB',
        guru: 'ahlun ansar',
        nipGuru: '19900101 201504 1 001',
        kepsek: 'Dr. H. Ahmad, M.Pd.',
        nipKepsek: '19750505 200003 1 005',
        kotaTanggal: 'Makassar, 15 Juli 2026'
    });

    const [documents, setDocuments] = useState({
        analisisCP: '', tp: '', atp: '', prota: '', prosem1: '', prosem2: '', kktp: '', modul: ''
    });

    const [modulOptions, setModulOptions] = useState([
        { tp: "[INF-D-001] Menerapkan berpikir komputasional untuk menyelesaikan persoalan.", materi: "Berpikir Komputasional", jp: 6, pertemuan: 3 },
        { tp: "[INF-D-002] Mengenal antarmuka pengguna dan pengelolaan folder.", materi: "Sistem Operasi & File", jp: 4, pertemuan: 2 }
    ]);
    const [selectedModulIndex, setSelectedModulIndex] = useState(0);
    const [isGeneratingModul, setIsGeneratingModul] = useState(false);
    const [modelPembelajaran, setModelPembelajaran] = useState('Problem Based Learning (PBL)');

    const callGeminiAPI = async (prompt) => {
        const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
        const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=${apiKey}`;

        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
        });

        if (!response.ok) {
            const errData = await response.json();
            throw new Error(`API Error: ${errData.error?.message || response.statusText}`);
        }

        const data = await response.json();
        let htmlResponse = data.candidates[0].content.parts[0].text;
        htmlResponse = htmlResponse.replace(/```html\n?/gi, '').replace(/```\n?/g, '');
        return htmlResponse.trim();
    };

    useEffect(() => {
        if (documents.atp) {
            try {
                const tempDiv = document.createElement('div');
                tempDiv.innerHTML = documents.atp;
                const rows = tempDiv.querySelectorAll('tr');
                const extracted = [];
                let isHeader = true;

                rows.forEach(row => {
                    if (isHeader) { isHeader = false; return; }
                    const cells = row.querySelectorAll('td');
                    if (cells.length >= 4) {
                        const tpText = cells[2]?.innerText?.trim() || '';
                        const materiText = cells[3]?.innerText?.trim() || '';
                        const jpText = cells[cells.length - 1]?.innerText?.trim() || '2';
                        const jpMatch = jpText.match(/\d+/);
                        const jp = jpMatch ? parseInt(jpMatch[0]) : 2;
                        const pertemuan = Math.max(1, Math.ceil(jp / 2));

                        if (tpText && tpText.length > 5) {
                            extracted.push({ tp: tpText, materi: materiText, jp: jp, pertemuan: pertemuan });
                        }
                    }
                });
                if(extracted.length > 0) {
                    setModulOptions(extracted);
                    setSelectedModulIndex(0);
                }
            } catch (e) {
                console.error("Gagal ekstrak modul dari ATP", e);
            }
        }
    }, [documents.atp]);

    const generateAllSequence = async () => {
        setIsGenerating(true);
        setGenerationProgress(0);
        const seq = [
            { id: 'analisisCP', title: 'Analisis CP', prompt: PROMPT_TEMPLATES.analisisCP },
            { id: 'tp', title: 'Tujuan Pembelajaran', prompt: PROMPT_TEMPLATES.tp },
            { id: 'atp', title: 'Alur Tujuan Pembelajaran', prompt: PROMPT_TEMPLATES.atp },
            { id: 'prota', title: 'Program Tahunan', prompt: PROMPT_TEMPLATES.prota },
            { id: 'prosem1', title: 'Program Semester 1', prompt: PROMPT_TEMPLATES.prosem1 },
            { id: 'prosem2', title: 'Program Semester 2', prompt: PROMPT_TEMPLATES.prosem2 },
            { id: 'kktp', title: 'KKTP', prompt: PROMPT_TEMPLATES.kktp },
        ];

        let currentDocs = { ...documents };
        let prevResult = '';

        for (let i = 0; i < seq.length; i++) {
            const step = seq[i];
            setCurrentGeneratingDoc(`Membuat ${step.title}...`);
            
            try {
                let finalPrompt = step.prompt.replace(/\{(\w+)\}/g, (match, key) => globalData[key] || match);
                if (step.id !== 'analisisCP') finalPrompt = finalPrompt.replace('{prevData}', prevResult);

                const htmlOutput = await callGeminiAPI(finalPrompt);
                currentDocs[step.id] = htmlOutput;
                setDocuments({ ...currentDocs });
                prevResult = htmlOutput; 
                setGenerationProgress(((i + 1) / seq.length) * 100);
                await new Promise(resolve => setTimeout(resolve, 15000));
            } catch (error) {
                alert(`Gagal membuat ${step.title}: ${error.message}`);
                setIsGenerating(false);
                return;
            }
        }

        setIsGenerating(false);
        alert("Berhasil! Seluruh dokumen 1 s.d. 6 telah digenerate.");
        setActiveTab('analisisCP');
    };

    const generateModulAjar = async () => {
        setIsGeneratingModul(true);
        const selectedData = modulOptions[selectedModulIndex];
        
        try {
            let finalPrompt = PROMPT_TEMPLATES.modul.replace(/\{(\w+)\}/g, (match, key) => globalData[key] || match);
            finalPrompt = finalPrompt
                .replace('{selectedTP}', selectedData.tp)
                .replace('{selectedMateri}', selectedData.materi)
                .replace('{totalJP}', selectedData.jp)
                .replace(/{jumlahPertemuan}/g, selectedData.pertemuan)
                .replace(/{modelPembelajaran}/g, modelPembelajaran);

            const htmlOutput = await callGeminiAPI(finalPrompt);
            setDocuments(prev => ({ ...prev, modul: htmlOutput }));
        } catch (error) {
            alert("Gagal membuat Modul Ajar: " + error.message);
        } finally {
            setIsGeneratingModul(false);
        }
    };

const exportToWord = (docId, title) => {
        const content = documents[docId];

        if (!content || typeof content !== 'string' || content.trim() === '') {
            alert(`Dokumen "${title}" belum digenerate atau masih kosong. Silakan buat dokumen terlebih dahulu.`);
            return;
        }

        // Templating HTML dengan CSS khusus yang Kompatibel dengan Microsoft Word
        const wordHTML = `
            <html xmlns:o='urn:schemas-microsoft-com:office:office' 
                  xmlns:w='urn:schemas-microsoft-com:office:word' 
                  xmlns='http://www.w3.org/TR/REC-html40'>
            <head>
                <meta charset='utf-8'>
                <title>${title}</title>
                <!--[if gte mso 9]>
                <xml>
                    <w:WordDocument>
                        <w:View>Print</w:View>
                        <w:Zoom>100</w:Zoom>
                        <w:DoNotOptimizeForCustomXSL/>
                    </w:WordDocument>
                </xml>
                <![endif]-->
                <style>
                    /* Penataan Font & Kertas Standar Word */
                    @page WordSection1 {
                        size: 595.3pt 841.9pt; /* Ukuran A4 */
                        margin: 56.7pt 56.7pt 56.7pt 56.7pt; /* Margin 2cm */
                        mso-header-margin: 35.4pt;
                        mso-footer-margin: 35.4pt;
                        mso-paper-source: 0;
                    }
                    div.WordSection1 { page: WordSection1; }
                    
                    body {
                        font-family: 'Calibri', 'Arial', sans-serif;
                        font-size: 11pt;
                        line-height: 1.3;
                        color: #000000;
                    }

                    /* Kop Surat Resmi */
                    .kop-surat {
                        text-align: center;
                        border-bottom: 2.25pt solid #1a3a5c;
                        padding-bottom: 6pt;
                        margin-bottom: 15pt;
                    }
                    .kop-surat p { margin: 0; padding: 0; font-weight: bold; text-transform: uppercase; color: #1a3a5c; }
                    .kop-h4 { font-size: 11pt; }
                    .kop-h2 { font-size: 14pt; }

                    /* Judul Dokumen */
                    h2.doc-title { text-align: center; font-size: 13pt; font-weight: bold; text-transform: uppercase; margin-bottom: 3pt; color: #1a3a5c; }
                    h3.doc-subtitle { text-align: center; font-size: 11pt; font-weight: bold; text-transform: uppercase; margin-top: 0; margin-bottom: 15pt; }

                    /* Tabel Identitas */
                    table.header-table { width: 100%; border-collapse: collapse; margin-bottom: 15pt; }
                    table.header-table td { border: none !important; padding: 3pt 5pt; font-size: 11pt; vertical-align: top; }

                    /* Tabel Konten AI (Diperbaiki agar Garis Tabel Rapi di Word) */
                    table {
                        width: 100%;
                        border-collapse: collapse;
                        margin-top: 10pt;
                        margin-bottom: 12pt;
                        mso-yfti-tbllook: 1184;
                        mso-padding-alt: 0cm 5.4pt 0cm 5.4pt;
                    }
                    th, td {
                        border: 1.0pt solid windowtext;
                        padding: 5pt 7pt;
                        vertical-align: top;
                        font-size: 10pt;
                    }
                    th {
                        background-color: #1a3a5c;
                        color: #FFFFFF;
                        font-weight: bold;
                        text-align: center;
                    }

                    /* Tabel Tanda Tangan */
                    table.signature-table { width: 100%; border-collapse: collapse; margin-top: 30pt; }
                    table.signature-table td { border: none !important; width: 50%; text-align: center; vertical-align: top; font-size: 11pt; }

                    p { margin-top: 0; margin-bottom: 6pt; }
                    h3 { font-size: 11pt; font-weight: bold; color: #1a3a5c; margin-top: 12pt; margin-bottom: 4pt; }
                </style>
            </head>
            <body>
                <div class="WordSection1">
                    
                    <!-- Kop Surat -->
                    <div class="kop-surat">
                        <p class="kop-h4">PEMERINTAH ${globalData.provinsiKota || 'PROVINSI / KABUPATEN'}</p>
                        <p class="kop-h4">${globalData.dinas || 'DINAS PENDIDIKAN'}</p>
                        <p class="kop-h2">${globalData.sekolah || 'SATUAN PENDIDIKAN'}</p>
                    </div>

                    <h2 class="doc-title">${title.toUpperCase()}</h2>
                    <h3 class="doc-subtitle">TAHUN PELAJARAN ${globalData.tahun || '2026/2027'}</h3>

                    <!-- BAGIAN A: IDENTITAS -->
                    <strong>BAGIAN A: IDENTITAS</strong>
                    <table class="header-table">
                        <tr>
                            <td style="width: 25%;">Satuan Pendidikan</td>
                            <td style="width: 2%;">:</td>
                            <td>${globalData.sekolah}</td>
                        </tr>
                        <tr>
                            <td>Mata Pelajaran</td>
                            <td>:</td>
                            <td>${globalData.mapel}</td>
                        </tr>
                        <tr>
                            <td>Fase / Kelas</td>
                            <td>:</td>
                            <td>${globalData.fase}</td>
                        </tr>
                        <tr>
                            <td>Alokasi Waktu Total</td>
                            <td>:</td>
                            <td>${globalData.alokasiWaktu || '72 JP'}</td>
                        </tr>
                    </table>

                    <!-- BAGIAN B: ISI DOKUMEN -->
                    <strong>BAGIAN B: KOMPONEN UTAMA DOKUMEN</strong>
                    <div style="margin-top: 8pt;">
                        ${content}
                    </div>

                    <!-- BAGIAN C: PENGESAHAN -->
                    <table class="signature-table">
                        <tr>
                            <td>
                                Mengetahui,<br>
                                Kepala ${globalData.sekolah}<br><br><br><br><br>
                                <strong><u>${globalData.kepsek || '........................................'}</u></strong><br>
                                NIP. ${globalData.nipKepsek || '........................................'}
                            </td>
                            <td>
                                ${globalData.kotaTanggal || 'Makassar, Juli 2026'}<br>
                                Guru Mata Pelajaran,<br><br><br><br><br>
                                <strong><u>${globalData.guru || '........................................'}</u></strong><br>
                                NIP. ${globalData.nipGuru || '........................................'}
                            </td>
                        </tr>
                    </table>

                </div>
            </body>
            </html>
        `;

        // Membuat Blob khusus Word
        const blob = new Blob(['\ufeff' + wordHTML], {
            type: 'application/msword'
        });

        // Pengunduhan File otomatis
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${title} - ${globalData.mapel}.doc`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

const printToPDF = (docId, title) => {
        const content = documents[docId];
        
        if (!content || typeof content !== 'string' || content.trim() === '') {
            alert(`Dokumen "${title}" belum digenerate atau masih kosong. Silakan buat dokumen terlebih dahulu.`);
            return;
        }

        // Menggunakan iframe tersembunyi agar lebih stabil dan tidak terblokir / blank oleh browser
        const iframe = document.createElement('iframe');
        iframe.style.display = 'none';
        document.body.appendChild(iframe);

        const doc = iframe.contentWindow.document;
        doc.open();
        doc.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset='utf-8'>
                <title>${title} - ${globalData.mapel}</title>
                <style>
                    body { font-family: 'Calibri', 'Arial', sans-serif; font-size: 11pt; color: #333; line-height: 1.4; padding: 20px; background: #fff; }
                    
                    /* Kop Instansi Resmi */
                    .kop-surat {
                        text-align: center;
                        border-bottom: 2pt solid #1a3a5c;
                        padding-bottom: 8pt;
                        margin-bottom: 15pt;
                    }
                    .kop-surat h4 { margin: 0; font-size: 11pt; font-weight: bold; text-transform: uppercase; color: #1a3a5c; }
                    .kop-surat h3 { margin: 3pt 0; font-size: 12pt; font-weight: bold; text-transform: uppercase; color: #1a3a5c; }
                    .kop-surat h2 { margin: 3pt 0; font-size: 14pt; font-weight: bold; text-transform: uppercase; color: #1a3a5c; }

                    h2.doc-title, h3.doc-subtitle { text-align: center; text-transform: uppercase; color: #1a3a5c; }
                    h2.doc-title { margin-bottom: 5pt; font-size: 13pt; }
                    h3.doc-subtitle { margin-top: 0; margin-bottom: 15pt; font-size: 11pt; }

                    /* Tabel Identitas */
                    .header-table { width: 100%; margin-top: 5pt; border-collapse: collapse; margin-bottom: 15pt; }
                    .header-table td { padding: 4pt 6pt; border: none !important; font-size: 11pt; vertical-align: top; }

                    /* Tabel Konten */
                    table { width: 100%; border-collapse: collapse; margin-bottom: 12pt; border: 1pt solid windowtext; page-break-inside: auto; }
                    tr { page-break-inside: avoid; page-break-after: auto; }
                    th, td { border: 1pt solid windowtext; padding: 6pt; vertical-align: top; font-size: 10pt; }
                    th { background-color: #1a3a5c; color: white; text-align: center; }
                    
                    h3 { font-size: 11pt; color: #1a3a5c; margin-top: 15pt; }
                    p { margin-bottom: 8pt; }

                    /* Tabel Tanda Tangan */
                    .signature-table { margin-top: 35pt; width: 100%; border: none !important; page-break-inside: avoid; }
                    .signature-table td { border: none !important; width: 50%; text-align: center; vertical-align: top; font-size: 11pt; }

                    @page { size: A4 portrait; margin: 2cm; }
                    @media print {
                        body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                    }
                </style>
            </head>
            <body>
                <div class="WordSectionPortrait">
                    
                    <!-- Kop Instansi Resmi -->
                    <div class="kop-surat">
                        <h4>PEMERINTAH ${globalData.provinsiKota || 'PROVINSI / KABUPATEN'}</h4>
                        <h4>${globalData.dinas || 'DINAS PENDIDIKAN'}</h4>
                        <h2>${globalData.sekolah || 'SATUAN PENDIDIKAN'}</h2>
                    </div>

                    <h2 class="doc-title">${title.toUpperCase()}</h2>
                    <h3 class="doc-subtitle">TAHUN PELAJARAN ${globalData.tahun || '2026/2027'}</h3>

                    <!-- BAGIAN A: IDENTITAS -->
                    <div style="margin-bottom: 15pt; border-bottom: 1pt solid #ccc; padding-bottom: 10pt;">
                        <strong>BAGIAN A: IDENTITAS</strong>
                        <table class="header-table">
                            <tr>
                                <td style="width: 25%;">Satuan Pendidikan</td>
                                <td style="width: 2%;">:</td>
                                <td>${globalData.sekolah}</td>
                            </tr>
                            <tr>
                                <td>Mata Pelajaran</td>
                                <td>:</td>
                                <td>${globalData.mapel}</td>
                            </tr>
                            <tr>
                                <td>Fase / Kelas</td>
                                <td>:</td>
                                <td>${globalData.fase}</td>
                            </tr>
                            <tr>
                                <td>Alokasi Waktu Total</td>
                                <td>:</td>
                                <td>${globalData.alokasiWaktu || '72 JP'}</td>
                            </tr>
                        </table>
                    </div>

                    <!-- BAGIAN B: KOMPONEN UTAMA DOKUMEN -->
                    <div>
                        <strong>BAGIAN B: KOMPONEN UTAMA DOKUMEN</strong>
                        <div style="margin-top: 10pt;">
                            ${content}
                        </div>
                    </div>

                    <!-- BAGIAN C: PENGESAHAN -->
                    <table class="signature-table">
                        <tr>
                            <td>
                                Mengetahui,<br>
                                Kepala ${globalData.sekolah}<br><br><br><br><br>
                                <strong><u>${globalData.kepsek || '........................................'}</u></strong><br>
                                NIP. ${globalData.nipKepsek || '........................................'}
                            </td>
                            <td>
                                ${globalData.kotaTanggal || 'Makassar, Juli 2026'}<br>
                                Guru Mata Pelajaran,<br><br><br><br><br>
                                <strong><u>${globalData.guru || '........................................'}</u></strong><br>
                                NIP. ${globalData.nipGuru || '........................................'}
                            </td>
                        </tr>
                    </table>

                </div>

                <script>
                    window.onload = function() {
                        setTimeout(() => {
                            window.focus();
                            window.print();
                        }, 300);
                    };
                </script>
            </body>
            </html>
        `);
        doc.close();

        // Bersihkan elemen iframe setelah dialog cetak ditutup
        setTimeout(() => {
            document.body.removeChild(iframe);
        }, 2000);
    };

    const TABS = [
        { id: 'data-global', label: 'Data Global (Input)', icon: Settings },
        { id: 'analisisCP', label: '1. Analisis CP', icon: FileText },
        { id: 'tp', label: '2. Tujuan Pemb. (TP)', icon: Target },
        { id: 'atp', label: '3. Alur (ATP)', icon: LayoutList },
        { id: 'prota', label: '4. Prota', icon: Calendar },
        { id: 'prosem1', label: '5a. Prosem Sem 1', icon: Calendar },
        { id: 'prosem2', label: '5b. Prosem Sem 2', icon: Calendar },
        { id: 'kktp', label: '6. KKTP', icon: CheckCircle2 },
        { id: 'modul', label: '7. Modul Ajar', icon: Book },
    ];

    if (!isLoggedIn) {
        return (
            <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center p-4">
                <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
                    <div className="p-8 bg-emerald-600 text-white flex flex-col items-center justify-center space-y-4">
                        <div className="bg-white p-4 rounded-full shadow-lg">
                            <GraduationCap className="w-10 h-10 text-emerald-600" />
                        </div>
                        <div className="text-center">
                            <h1 className="text-2xl font-black tracking-tight mb-1">Administrasi Kita</h1>
                            <p className="text-emerald-100 font-medium text-sm">Kementerian Pendidikan Dasar dan Menengah</p>
                        </div>
                    </div>
                    <div className="p-8">
                        <form onSubmit={(e) => { e.preventDefault(); setIsLoggedIn(true); }} className="space-y-6">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Username</label>
                                <input type="text" disabled value="ahlun ansar" className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-500 font-medium cursor-not-allowed" />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
                                <input type="password" required className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none" placeholder="Masukkan password (bebas)" />
                            </div>
                            <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-4 rounded-xl transition-colors flex justify-center items-center">
                                <span>Masuk Aplikasi</span>
                            </button>
                        </form>
                        <div className="mt-8 text-center border-t border-gray-100 pt-6">
                            <p className="text-xs text-gray-500 font-medium">Desain Oleh Ahlun Ansar</p>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex h-screen bg-gray-50 overflow-hidden font-sans">
            <div className="w-64 bg-white border-r border-gray-200 flex flex-col shadow-sm z-10">
                <div className="p-5 bg-emerald-600 text-white flex items-center space-x-3">
                    <GraduationCap className="w-8 h-8" />
                    <div>
                        <h2 className="font-bold leading-tight">Administrasi Kita</h2>
                        <span className="text-[10px] text-emerald-100">Perangkat Ajar 1 Tahun</span>
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto py-4">
                    <nav className="space-y-1 px-2">
                        {TABS.map(tab => {
                            const Icon = tab.icon;
                            const isActive = activeTab === tab.id;
                            const hasContent = tab.id !== 'data-global' && documents[tab.id];
                            return (
                                <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive ? 'bg-emerald-50 text-emerald-600' : 'text-gray-600 hover:bg-gray-100'}`}>
                                    <Icon className={`w-5 h-5 ${isActive ? 'text-emerald-600' : 'text-gray-400'}`} />
                                    <span className="flex-1 text-left">{tab.label}</span>
                                    {hasContent && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                                </button>
                            );
                        })}
                    </nav>
                </div>
                <div className="p-4 border-t border-gray-100">
                    <button onClick={() => setIsLoggedIn(false)} className="flex items-center space-x-2 text-sm text-red-600 hover:text-red-700 font-medium w-full px-2 py-2">
                        <LogOut className="w-4 h-4" /><span>Keluar</span>
                    </button>
                </div>
            </div>

            <div className="flex-1 flex flex-col h-full overflow-hidden">
                <header className="bg-white border-b border-gray-200 px-8 py-5 flex justify-between items-center z-10 shadow-sm">
                    <h1 className="text-xl font-bold text-gray-800">{TABS.find(t => t.id === activeTab)?.label}</h1>
                </header>

                <main className="flex-1 overflow-y-auto p-8 bg-gray-50">
                    {activeTab === 'data-global' && (
                        <div className="max-w-4xl mx-auto space-y-6 pb-12">
                            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                                <div className="p-4 border-b border-gray-100 flex items-center space-x-2 bg-emerald-50">
                                    <Building className="w-5 h-5 text-emerald-800" />
                                    <h3 className="font-semibold text-emerald-800">Blok 1: Identitas Sekolah & Guru</h3>
                                </div>
                                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {[
                                        {k: 'provinsiKota', l: 'Provinsi / Kota'}, {k: 'dinas', l: 'Dinas Pendidikan'},
                                        {k: 'sekolah', l: 'Satuan Pendidikan'}, {k: 'alamat', l: 'Alamat Sekolah'},
                                        {k: 'mapel', l: 'Mata Pelajaran'}, {k: 'singkatan', l: 'Singkatan Mapel'},
                                        {k: 'fase', l: 'Fase / Kelas'}, {k: 'tahun', l: 'Tahun Pelajaran'},
                                        {k: 'guru', l: 'Nama Guru'}, {k: 'nipGuru', l: 'NIP Guru'},
                                        {k: 'kepsek', l: 'Nama Kepsek'}, {k: 'nipKepsek', l: 'NIP Kepsek'},
                                        {k: 'kotaTanggal', l: 'Kota, Tanggal TTD'}
                                    ].map(item => (
                                        <div key={item.k}>
                                            <label className="block text-xs font-bold text-gray-600 mb-1">{item.l}</label>
                                            <input value={globalData[item.k]} onChange={(e) => setGlobalData({...globalData, [item.k]: e.target.value})}
                                                className="w-full p-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-emerald-500 outline-none" />
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                                <div className="p-4 border-b border-gray-100 flex items-center space-x-2 bg-emerald-50">
                                    <Target className="w-5 h-5 text-emerald-800" />
                                    <h3 className="font-semibold text-emerald-800">Blok 2: Pengaturan Waktu & Nilai</h3>
                                </div>
                                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-gray-600 mb-1">Alokasi Waktu Total</label>
                                        <input value={globalData.alokasiWaktu} onChange={(e) => setGlobalData({...globalData, alokasiWaktu: e.target.value})} className="w-full p-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-emerald-500 outline-none" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-600 mb-1">JP per Minggu</label>
                                        <input value={globalData.jpMinggu} onChange={(e) => setGlobalData({...globalData, jpMinggu: e.target.value})} className="w-full p-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-emerald-500 outline-none" />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-xs font-bold text-gray-600 mb-1">Rentang Nilai KKTP</label>
                                        <textarea value={globalData.rentangNilai} onChange={(e) => setGlobalData({...globalData, rentangNilai: e.target.value})} rows={2} className="w-full p-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-emerald-500 outline-none" />
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                                <div className="p-4 border-b border-gray-100 flex items-center space-x-2 bg-emerald-50">
                                    <BookOpen className="w-5 h-5 text-emerald-800" />
                                    <h3 className="font-semibold text-emerald-800">Blok 3: Referensi Capaian Pembelajaran (CP)</h3>
                                </div>
                                <div className="p-6 space-y-4">
                                    <div>
                                        <label className="block text-xs font-bold text-gray-600 mb-1">CP Umum</label>
                                        <textarea value={globalData.cpUmum} onChange={(e) => setGlobalData({...globalData, cpUmum: e.target.value})} rows={3} className="w-full p-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-emerald-500 outline-none" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-600 mb-1">CP Per Elemen</label>
                                        <textarea value={globalData.cpElemen} onChange={(e) => setGlobalData({...globalData, cpElemen: e.target.value})} rows={4} className="w-full p-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-emerald-500 outline-none" />
                                    </div>
                                </div>
                            </div>

                            <div className="mt-8 flex justify-end">
                                <button onClick={generateAllSequence} disabled={isGenerating} className="flex items-center space-x-2 px-8 py-4 rounded-xl text-white font-bold bg-emerald-600 hover:bg-emerald-700 shadow-lg">
                                    {isGenerating ? <Loader2 className="w-6 h-6 animate-spin" /> : <Settings className="w-6 h-6" />}
                                    <span className="text-lg">{isGenerating ? 'Memproses dengan AI...' : 'Generate Dokumen 1 s.d 6'}</span>
                                </button>
                            </div>

                            {isGenerating && (
                                <div className="mt-4 bg-white p-4 rounded-xl shadow-sm border border-emerald-100">
                                    <div className="flex justify-between text-sm mb-2 text-gray-600">
                                        <span className="font-medium animate-pulse text-emerald-600">{currentGeneratingDoc}</span>
                                        <span>{Math.round(generationProgress)}%</span>
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
                                        <div className="bg-emerald-500 h-2.5 rounded-full transition-all duration-500" style={{ width: `${generationProgress}%` }}></div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'modul' && (
                        <div className="max-w-5xl mx-auto space-y-6 pb-12">
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden p-6 space-y-6">
                                <div>
                                    <h3 className="font-bold text-gray-800 text-lg mb-1">Pengaturan Cepat Modul Ajar Presisi</h3>
                                    <p className="text-gray-500 text-sm">Pilih Tujuan Pembelajaran. TP, Materi, dan Estimasi Pertemuan disinkronisasi otomatis dari hasil generate ATP sebelumnya.</p>
                                </div>

                                <div className="space-y-6">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Pilih Tujuan Pembelajaran (TP)</label>
                                        <select 
                                            value={selectedModulIndex} 
                                            onChange={(e) => setSelectedModulIndex(Number(e.target.value))} 
                                            className="w-full p-3 border border-gray-300 rounded-lg bg-white shadow-sm font-medium text-gray-800 outline-none"
                                        >
                                            {modulOptions.map((opt, idx) => (
                                                <option key={idx} value={idx}>{opt.tp}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-sm font-bold text-gray-600 mb-2">Materi Pokok (Otomatis)</label>
                                            <input 
                                                disabled 
                                                value={modulOptions[selectedModulIndex]?.materi || ''} 
                                                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-700 font-medium cursor-not-allowed" 
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-gray-600 mb-2">Alokasi Waktu (Otomatis)</label>
                                            <input 
                                                disabled 
                                                value={`${modulOptions[selectedModulIndex]?.pertemuan || 1} Pertemuan (Total ${modulOptions[selectedModulIndex]?.jp || 2} JP)`} 
                                                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-700 font-medium cursor-not-allowed" 
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Model Pembelajaran</label>
                                        <select 
                                            value={modelPembelajaran} 
                                            onChange={(e) => setModelPembelajaran(e.target.value)} 
                                            className="w-full p-3 border border-gray-300 rounded-lg bg-white shadow-sm outline-none font-medium text-gray-800"
                                        >
                                            <option value="Problem Based Learning (PBL)">Problem Based Learning (PBL)</option>
                                            <option value="Project Based Learning (PjBL)">Project Based Learning (PjBL)</option>
                                            <option value="Discovery Learning">Discovery Learning</option>
                                            <option value="Inquiry Learning">Inquiry Learning</option>
                                            <option value="Cooperative Learning (Jigsaw/STAD)">Cooperative Learning (Jigsaw/STAD)</option>
                                            <option value="Direct Instruction (Pengajaran Langsung)">Direct Instruction (Pengajaran Langsung)</option>
                                            <option value="Teaching at The Right Level (TaRL)">Teaching at The Right Level (TaRL)</option>
                                            <option value="Blended Learning">Blended Learning</option>
                                        </select>
                                    </div>

                                    <button 
                                        onClick={generateModulAjar} 
                                        disabled={isGeneratingModul} 
                                        className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md transition flex items-center justify-center space-x-2"
                                    >
                                        {isGeneratingModul && <Loader2 className="w-5 h-5 animate-spin" />}
                                        <span>{isGeneratingModul ? 'Menyusun Modul Ajar...' : `Generate Modul Ajar (${modulOptions[selectedModulIndex]?.pertemuan || 1} Pertemuan)`}</span>
                                    </button>
                                </div>
                            </div>

                            {documents.modul && (
                                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                                    <div className="p-4 bg-gray-50 border-b flex justify-between items-center">
                                        <h3 className="font-semibold text-gray-700 flex items-center space-x-2">
                                            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                                            <span>Hasil Modul Ajar</span>
                                        </h3>
                                        <div className="flex space-x-2">
                                            <button onClick={() => printToPDF('modul', 'Modul Ajar')} className="px-3 py-1.5 border bg-white rounded flex items-center space-x-1 text-sm text-gray-700 hover:bg-gray-50"><Printer className="w-4 h-4"/><span>Print PDF</span></button>
                                            <button onClick={() => exportToWord('modul', 'Modul Ajar')} className="px-3 py-1.5 bg-emerald-600 text-white rounded flex items-center space-x-1 text-sm hover:bg-emerald-700"><Download className="w-4 h-4"/><span>Word</span></button>
                                        </div>
                                    </div>
                                    <div className="p-8 document-preview" dangerouslySetInnerHTML={{ __html: documents.modul }}></div>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab !== 'data-global' && activeTab !== 'modul' && (
                        <div className="max-w-5xl mx-auto bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-12">
                            <div className="p-4 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
                                <h3 className="font-semibold text-gray-700">Pratinjau: {TABS.find(t => t.id === activeTab)?.label}</h3>
                                <div className="flex space-x-2">
                                    <button onClick={() => printToPDF(activeTab, TABS.find(t => t.id === activeTab)?.label)} className="px-3 py-1.5 border bg-white rounded flex items-center space-x-1 text-sm text-gray-700 hover:bg-gray-50"><Printer className="w-4 h-4"/><span>Print PDF</span></button>
                                    <button onClick={() => exportToWord(activeTab, TABS.find(t => t.id === activeTab)?.label)} className="px-3 py-1.5 bg-emerald-600 text-white rounded flex items-center space-x-1 text-sm hover:bg-emerald-700"><Download className="w-4 h-4"/><span>Word</span></button>
                                </div>
                            </div>
                            <div className="p-8 overflow-x-auto bg-white document-preview">
                                {documents[activeTab] ? (
                                    <div dangerouslySetInnerHTML={{ __html: documents[activeTab] }}></div>
                                ) : (
                                    <p className="text-gray-400 text-center py-12">Dokumen belum digenerate. Silakan jalankan "Generate Dokumen 1 s.d 6" di tab Data Global.</p>
                                )}
                            </div>
                        </div>
                    )}
                </main>
            </div>
            
            <style dangerouslySetInnerHTML={{__html: `
                .document-preview table { width: 100%; border-collapse: collapse; margin-bottom: 2rem; font-size: 0.875rem; }
                .document-preview th, .document-preview td { border: 1px solid #d1d5db; padding: 0.75rem; text-align: left; }
                .document-preview th { background-color: #d1fae5; color: #065f46; font-weight: 600; }
                .document-preview h3 { font-size: 1.25rem; font-weight: bold; margin-top: 1.5rem; margin-bottom: 0.5rem; color: #111827; }
                .document-preview h4 { font-size: 1rem; font-weight: bold; margin-top: 1rem; margin-bottom: 0.5rem; color: #374151; }
                .document-preview ul, .document-preview ol { margin-left: 1.5rem; margin-bottom: 1rem; list-style-type: disc; }
                .document-preview p { margin-bottom: 1rem; line-height: 1.5; }
            `}} />
        </div>
    );
}