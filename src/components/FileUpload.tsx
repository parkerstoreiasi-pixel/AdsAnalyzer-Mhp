import React, { useState, useCallback } from 'react';
import { Upload, FileText, Image as ImageIcon, Loader2, AlertCircle } from 'lucide-react';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import JSZip from 'jszip';
import { motion, AnimatePresence } from 'motion/react';

interface FileUploadProps {
  onUpload: (data: any[], filename: string, fileType: string, base64Image?: string) => void;
  isLoading: boolean;
}

export function FileUpload({ onUpload, isLoading }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const processFile = async (file: File) => {
    setError(null);
    const filename = file.name;
    const extension = filename.split('.').pop()?.toLowerCase();

    console.log(`Processing file: ${filename} (${extension})`);

    try {
      if (extension === 'csv') {
        Papa.parse(file, {
          header: true,
          skipEmptyLines: true,
          complete: (results) => {
            if (results.data && results.data.length > 0) {
              onUpload(results.data, filename, 'csv');
            } else {
              setError('Fișierul CSV este gol sau nu are date valide.');
            }
          },
          error: (err) => setError(`Eroare la procesarea CSV: ${err.message}`)
        });
      } else if (extension === 'xlsx' || extension === 'xls') {
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const data = e.target?.result;
            const workbook = XLSX.read(data, { type: 'array' });
            const sheetName = workbook.SheetNames[0];
            const sheet = workbook.Sheets[sheetName];
            const jsonData = XLSX.utils.sheet_to_json(sheet);
            if (jsonData && jsonData.length > 0) {
              console.log(`Excel data parsed: ${jsonData.length} rows`);
              onUpload(jsonData, filename, 'excel');
            } else {
              setError('Fișierul Excel este gol sau nu are un format valid.');
            }
          } catch (err) {
            setError('Eroare la citirea fișierului Excel. Verifică dacă fișierul nu este corupt.');
            console.error('Excel parse error:', err);
          }
        };
        reader.onerror = () => setError('Eroare la citirea fișierului de pe disc.');
        reader.readAsArrayBuffer(file);
      } else if (extension === 'zip') {
        const zip = new JSZip();
        const content = await zip.loadAsync(file);
        const files = Object.values(zip.files).filter(f => !f.dir);
        
        console.log(`ZIP content: ${files.map(f => f.name).join(', ')}`);

        // Find the first relevant data file (CSV or Excel)
        const dataFile = files.find(f => {
          const name = f.name.toLowerCase();
          return name.endsWith('.csv') || name.endsWith('.xlsx') || name.endsWith('.xls');
        });

        if (dataFile) {
          console.log(`Extracting data file from ZIP: ${dataFile.name}`);
          const blob = await dataFile.async('blob');
          const newFile = new File([blob], dataFile.name);
          await processFile(newFile);
        } else {
          // If no data file, maybe it's an image?
          const imageFile = files.find(f => {
            const name = f.name.toLowerCase();
            return name.endsWith('.png') || name.endsWith('.jpg') || name.endsWith('.jpeg');
          });

          if (imageFile) {
            console.log(`Extracting image from ZIP: ${imageFile.name}`);
            const blob = await imageFile.async('blob');
            const newFile = new File([blob], imageFile.name);
            await processFile(newFile);
          } else {
            setError('Nu s-au găsit fișiere valide (CSV, Excel, Imagini) în arhiva ZIP.');
          }
        }
      } else if (['png', 'jpg', 'jpeg'].includes(extension || '')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const base64 = e.target?.result as string;
          onUpload([], filename, 'image', base64);
        };
        reader.onerror = () => setError('Eroare la citirea imaginii.');
        reader.readAsDataURL(file);
      } else {
        setError('Tip de fișier neacceptat. Te rugăm să încarci CSV, Excel, Imagine sau ZIP.');
      }
    } catch (err) {
      setError('A apărut o eroare la procesarea fișierului.');
      console.error(err);
    }
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  }, []);

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`relative border-2 border-dashed rounded-2xl p-12 transition-all duration-300 flex flex-col items-center justify-center gap-4 ${
          isDragging ? 'border-indigo-500 bg-indigo-50/50' : 'border-zinc-200 hover:border-indigo-400 hover:bg-zinc-50'
        } ${isLoading ? 'pointer-events-none opacity-60' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
      >
        <input
          type="file"
          className="absolute inset-0 opacity-0 cursor-pointer"
          onChange={onFileChange}
          accept=".csv,.xlsx,.xls,.zip,image/*"
        />
        
        <div className="p-4 bg-indigo-100 rounded-full text-indigo-600">
          {isLoading ? (
            <Loader2 className="w-8 h-8 animate-spin" />
          ) : (
            <Upload className="w-8 h-8" />
          )}
        </div>
        
        <div className="text-center">
          <h3 className="text-lg font-semibold text-zinc-900">
            {isLoading ? 'Analyzing Report...' : 'Upload Google Ads Report'}
          </h3>
          <p className="text-sm text-zinc-500 mt-1">
            Drag and drop your CSV, Excel, Image, or ZIP here
          </p>
        </div>

        <div className="flex gap-4 mt-2">
          <div className="flex items-center gap-1.5 text-xs text-zinc-400">
            <FileText className="w-3.5 h-3.5" />
            CSV / Excel / ZIP
          </div>
          <div className="flex items-center gap-1.5 text-xs text-zinc-400">
            <ImageIcon className="w-3.5 h-3.5" />
            Screenshots
          </div>
        </div>
      </motion.div>

      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 p-4 bg-red-50 border border-red-100 rounded-xl flex items-center gap-3 text-red-600 text-sm"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
