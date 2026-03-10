import { TrendingUp, TrendingDown, Minus, Lightbulb, Target, BarChart3, Download, Printer, Plus, FileText, Image as ImageIcon, FileSpreadsheet, Activity } from 'lucide-react';
import { motion } from 'motion/react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell, LineChart, Line, AreaChart, Area } from 'recharts';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

interface AnalysisResult {
  summary: string;
  score?: number;
  metrics: Array<{
    label: string;
    value: string;
    numericValue?: number;
    trend: 'up' | 'down' | 'stable';
    action: string;
    description: string;
    chartData?: number[];
  }>;
  strategicRecommendations: string[];
  improvementDetails: Array<{
    area: string;
    howToImprove: string;
  }>;
  topPerformers?: Array<{
    name: string;
    conversions: number;
    cost: number;
    roas: number;
  }>;
  suggestions: string[];
  insights: string[];
}

interface AnalysisViewProps {
  analysis: AnalysisResult;
  data: any[];
  onUploadMore?: () => void;
}

export function AnalysisView({ analysis, data, onUploadMore }: AnalysisViewProps) {
  // Prepare chart data from raw data if available
  const chartData = Array.isArray(data) ? data.slice(0, 10).map((item: any) => ({
    name: (item.Campaign || item.CampaignName || item.Campaign_Name || item.Keyword || 'Unknown').substring(0, 15),
    clicks: Number(item.Clicks || item.clicks || 0),
    conversions: Number(item.Conversions || item.conversions || 0),
    cost: Number(item.Cost || item.cost || 0)
  })).filter(item => item.name !== 'Unknown') : [];

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    const blob = new Blob([JSON.stringify(analysis, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AdsAnalyzer_Report_${new Date().getTime()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadPDF = async () => {
    const element = document.getElementById('analysis-report');
    if (!element) return;
    
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: '#f9fafb'
    });
    
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`AdsAnalyzer_Report_${new Date().getTime()}.pdf`);
  };

  const downloadJPG = async () => {
    const element = document.getElementById('analysis-report');
    if (!element) return;
    
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: '#f9fafb'
    });
    
    const imgData = canvas.toDataURL('image/jpeg', 0.9);
    const link = document.createElement('a');
    link.href = imgData;
    link.download = `AdsAnalyzer_Report_${new Date().getTime()}.jpg`;
    link.click();
  };

  const downloadCSV = () => {
    if (!data || data.length === 0) return;
    
    const headers = Object.keys(data[0]);
    const csvRows = [
      headers.join(','),
      ...data.map(row => headers.map(header => JSON.stringify(row[header] || '')).join(','))
    ];
    
    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `AdsAnalyzer_Data_${new Date().getTime()}.csv`);
    link.click();
    URL.revokeObjectURL(url);
  };

  // Calculate a mock score if not provided
  const score = analysis.score || 78;

  return (
    <div id="analysis-report" className="space-y-8 pb-12 print:p-0 bg-zinc-50/30 p-4 rounded-3xl">
      <div className="flex items-center justify-between print:hidden">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
            <BarChart3 className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-bold text-zinc-900">Analiză Performanță</h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={downloadPDF}
            className="p-2 text-zinc-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
            title="Descarcă PDF"
          >
            <FileText className="w-5 h-5" />
          </button>
          <button
            onClick={downloadJPG}
            className="p-2 text-zinc-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
            title="Descarcă JPG"
          >
            <ImageIcon className="w-5 h-5" />
          </button>
          <button
            onClick={downloadCSV}
            className="p-2 text-zinc-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
            title="Descarcă CSV"
          >
            <FileSpreadsheet className="w-5 h-5" />
          </button>
          <button
            onClick={handlePrint}
            className="p-2 text-zinc-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
            title="Printează Raport"
          >
            <Printer className="w-5 h-5" />
          </button>
          <button
            onClick={handleDownload}
            className="p-2 text-zinc-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
            title="Descarcă JSON"
          >
            <Download className="w-5 h-5" />
          </button>
          {onUploadMore && (
            <button
              onClick={onUploadMore}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-zinc-200 rounded-xl text-sm font-bold text-zinc-600 hover:bg-zinc-50 transition-all shadow-sm"
            >
              <Plus className="w-4 h-4" />
              Adaugă alt raport
            </button>
          )}
        </div>
      </div>

      {/* Score and Summary Header */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-3xl p-8 shadow-sm border border-zinc-100 flex flex-col items-center justify-center text-center"
        >
          <div className="relative w-32 h-32 mb-4">
            <svg className="w-full h-full" viewBox="0 0 36 36">
              <path
                className="text-zinc-100"
                strokeDasharray="100, 100"
                strokeWidth="3"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className="text-indigo-600"
                strokeDasharray={`${score}, 100`}
                strokeWidth="3"
                strokeLinecap="round"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-black text-zinc-900">{score}</span>
              <span className="text-[10px] font-bold text-zinc-400 uppercase">Scor Ads</span>
            </div>
          </div>
          <h4 className="font-bold text-zinc-900">Performanță Bună</h4>
          <p className="text-xs text-zinc-500 mt-1">Bazat pe Hagakure Model</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-2 bg-white rounded-3xl p-8 shadow-sm border border-zinc-100"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Sumar Executiv</h3>
            <div className="flex gap-2">
              <span className="text-[9px] font-bold bg-indigo-50 text-indigo-600 px-2 py-1 rounded-full border border-indigo-100 uppercase">Hagakure</span>
              <span className="text-[9px] font-bold bg-emerald-50 text-emerald-600 px-2 py-1 rounded-full border border-emerald-100 uppercase">Search Excellence</span>
            </div>
          </div>
          <p className="text-zinc-600 leading-relaxed text-sm">
            {analysis.summary}
          </p>
        </motion.div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {(analysis.metrics || []).map((metric, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-white p-6 rounded-2xl shadow-sm border border-zinc-100 hover:border-indigo-200 transition-colors flex flex-col"
          >
            <div className="flex justify-between items-start mb-2">
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">{metric.label || 'Indicator'}</span>
              {metric.trend === 'up' && <TrendingUp className="w-4 h-4 text-emerald-500" />}
              {metric.trend === 'down' && <TrendingDown className="w-4 h-4 text-red-500" />}
              {metric.trend === 'stable' && <Minus className="w-4 h-4 text-zinc-400" />}
            </div>
            <div className="flex items-baseline gap-2 mb-1">
              <div className="text-2xl font-black text-indigo-600">{metric.value || 'N/A'}</div>
              {metric.numericValue !== undefined && metric.value && !metric.value.includes(metric.numericValue.toString()) && (
                <div className="text-[10px] font-bold text-zinc-400">({metric.numericValue.toFixed(2)})</div>
              )}
            </div>
            
            {/* Sparkline Chart for Metric */}
            {metric.chartData && metric.chartData.length > 0 && (
              <div className="h-12 w-full mb-4">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={metric.chartData.map((val, i) => ({ val, i }))}>
                    <defs>
                      <linearGradient id={`gradient-${idx}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <Area 
                      type="monotone" 
                      dataKey="val" 
                      stroke="#6366f1" 
                      fillOpacity={1} 
                      fill={`url(#gradient-${idx})`} 
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}

            <div className="mt-auto pt-4 border-t border-zinc-50">
              <p className="text-[9px] font-bold text-indigo-600 uppercase mb-1">Analiză & Acțiune:</p>
              <p className="text-[11px] text-zinc-600 font-medium leading-tight mb-2">{metric.action || 'Se recomandă monitorizarea acestui indicator.'}</p>
              <p className="text-[10px] text-zinc-400 leading-tight italic">{metric.description || 'Nu există detalii suplimentare disponibile.'}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Strategic Recommendations */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-indigo-900 rounded-3xl p-8 text-white"
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-white/10 rounded-lg">
            <Target className="w-5 h-5 text-indigo-300" />
          </div>
          <h3 className="text-xl font-bold">Recomandări Strategice Globale</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(analysis.strategicRecommendations || []).map((rec, idx) => (
            <div key={idx} className="flex gap-3 items-start p-4 bg-white/5 rounded-2xl border border-white/10">
              <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-indigo-400 shrink-0" />
              <span className="text-indigo-50/90 text-[13px] leading-relaxed">{rec}</span>
            </div>
          ))}
          {(!analysis.strategicRecommendations || analysis.strategicRecommendations.length === 0) && (
            <p className="text-indigo-200 text-sm italic">Nu sunt recomandări disponibile pentru acest raport.</p>
          )}
        </div>
      </motion.div>

      {/* Improvement Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white rounded-3xl p-8 border border-zinc-100 shadow-sm"
        >
          <h3 className="text-lg font-bold text-zinc-900 mb-6 flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-amber-500" />
            Unde și Cum să Îmbunătățești
          </h3>
          <div className="space-y-6">
            {(analysis.improvementDetails || []).map((detail, idx) => (
              <div key={idx} className="space-y-1">
                <h4 className="font-bold text-zinc-900 text-[13px]">{detail.area}</h4>
                <p className="text-[13px] text-zinc-500 leading-relaxed">{detail.howToImprove}</p>
              </div>
            ))}
            {(!analysis.improvementDetails || analysis.improvementDetails.length === 0) && (
              <p className="text-zinc-400 text-sm italic">Nu există detalii de optimizare specifice.</p>
            )}
          </div>
        </motion.div>

        {/* Visualization */}
        <div className="space-y-8">
          {chartData.length > 0 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white rounded-3xl p-8 shadow-sm border border-zinc-100"
            >
              <h3 className="text-lg font-bold text-zinc-900 mb-6 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-indigo-600" />
                Distribuție Clicks per Campanie
              </h3>
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                    <Tooltip 
                      cursor={{ fill: '#f8fafc' }}
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
                    />
                    <Bar dataKey="clicks" radius={[6, 6, 0, 0]}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#6366f1' : '#818cf8'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          )}

          {analysis.topPerformers && analysis.topPerformers.length > 0 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white rounded-3xl p-8 shadow-sm border border-zinc-100"
            >
              <h3 className="text-lg font-bold text-zinc-900 mb-6 flex items-center gap-2">
                <Activity className="w-5 h-5 text-emerald-600" />
                Top Performers (ROAS vs Cost)
              </h3>
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analysis.topPerformers} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                    <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                    <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} width={100} />
                    <Tooltip 
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
                    />
                    <Bar dataKey="roas" fill="#10b981" radius={[0, 6, 6, 0]} barSize={20} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
