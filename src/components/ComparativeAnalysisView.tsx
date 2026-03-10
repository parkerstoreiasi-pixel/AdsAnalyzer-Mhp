import React from 'react';
import { motion } from 'motion/react';
import { Trophy, ArrowRight, Target, BarChart3, Plus, Printer, Download, FileText, Image as ImageIcon, FileSpreadsheet, Activity } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell, Legend, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

interface ComparativeAnalysisResult {
  summary: string;
  comparisons: Array<{
    metric: string;
    winner: string;
    details: string;
  }>;
  chartData?: Array<{
    reportName: string;
    ctr: number;
    roas: number;
    convRate: number;
    cpc: number;
    costPerConv: number;
    conversions: number;
    hagakureScore?: number;
    searchExcellenceScore?: number;
  }>;
  strategicRecommendations: string[];
  auditSummary: string;
}

interface ComparativeAnalysisViewProps {
  analysis: ComparativeAnalysisResult;
  originalReports?: any[];
  onUploadMore?: () => void;
}

export function ComparativeAnalysisView({ analysis, originalReports, onUploadMore }: ComparativeAnalysisViewProps) {
  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    const blob = new Blob([JSON.stringify(analysis, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AdsAnalyzer_Comparative_Report_${new Date().getTime()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadPDF = async () => {
    const element = document.getElementById('comparative-report');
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
    pdf.save(`AdsAnalyzer_Comparative_Report_${new Date().getTime()}.pdf`);
  };

  const downloadJPG = async () => {
    const element = document.getElementById('comparative-report');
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
    link.download = `AdsAnalyzer_Comparative_Report_${new Date().getTime()}.jpg`;
    link.click();
  };

  return (
    <div id="comparative-report" className="space-y-8 pb-12 print:p-0 bg-zinc-50/30 p-4 rounded-3xl">
      <div className="flex items-center justify-between print:hidden">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
            <BarChart3 className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-bold text-zinc-900">Analiză Comparativă</h2>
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

      {/* Original Reports List */}
      {originalReports && originalReports.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl p-6 shadow-sm border border-zinc-100"
        >
          <h3 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-4">Rapoarte Comparate</h3>
          <div className="flex flex-wrap gap-3">
            {originalReports.map((report, idx) => (
              <div key={idx} className="flex items-center gap-2 px-4 py-2 bg-zinc-50 rounded-2xl border border-zinc-100">
                <FileText className="w-4 h-4 text-indigo-500" />
                <span className="text-sm font-bold text-zinc-700">{report.filename}</span>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Comparative Summary */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl p-8 shadow-sm border border-zinc-100"
      >
        <h3 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-4">Sumar Comparativ (Hagakure & Search Excellence)</h3>
        <p className="text-zinc-600 leading-relaxed text-sm">
          {analysis.summary}
        </p>
      </motion.div>

      {/* Side-by-Side Comparison Table */}
      {analysis.chartData && analysis.chartData.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl p-8 shadow-sm border border-zinc-100 overflow-hidden"
        >
          <h3 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-6">Tabel Comparativ Side-by-Side</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-100">
                  <th className="py-4 px-4 text-[10px] font-bold text-zinc-400 uppercase">Metrică</th>
                  {analysis.chartData.map((data, i) => (
                    <th key={i} className="py-4 px-4 text-[10px] font-bold text-indigo-600 uppercase text-center">
                      {data.reportName}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="text-sm">
                <tr className="border-b border-zinc-50 hover:bg-zinc-50/50 transition-colors">
                  <td className="py-4 px-4 font-bold text-zinc-700">ROAS</td>
                  {analysis.chartData.map((data, i) => (
                    <td key={i} className="py-4 px-4 text-center text-zinc-600 font-mono">{data.roas}x</td>
                  ))}
                </tr>
                <tr className="border-b border-zinc-50 hover:bg-zinc-50/50 transition-colors">
                  <td className="py-4 px-4 font-bold text-zinc-700">CTR (%)</td>
                  {analysis.chartData.map((data, i) => (
                    <td key={i} className="py-4 px-4 text-center text-zinc-600 font-mono">{data.ctr}%</td>
                  ))}
                </tr>
                <tr className="border-b border-zinc-50 hover:bg-zinc-50/50 transition-colors">
                  <td className="py-4 px-4 font-bold text-zinc-700">Conv Rate (%)</td>
                  {analysis.chartData.map((data, i) => (
                    <td key={i} className="py-4 px-4 text-center text-zinc-600 font-mono">{data.convRate}%</td>
                  ))}
                </tr>
                <tr className="border-b border-zinc-50 hover:bg-zinc-50/50 transition-colors">
                  <td className="py-4 px-4 font-bold text-zinc-700">CPC</td>
                  {analysis.chartData.map((data, i) => (
                    <td key={i} className="py-4 px-4 text-center text-zinc-600 font-mono">{data.cpc}</td>
                  ))}
                </tr>
                <tr className="border-b border-zinc-50 hover:bg-zinc-50/50 transition-colors">
                  <td className="py-4 px-4 font-bold text-zinc-700">Cost/Conv</td>
                  {analysis.chartData.map((data, i) => (
                    <td key={i} className="py-4 px-4 text-center text-zinc-600 font-mono">{data.costPerConv}</td>
                  ))}
                </tr>
                <tr className="border-b border-zinc-50 hover:bg-zinc-50/50 transition-colors">
                  <td className="py-4 px-4 font-bold text-zinc-700">Conversii</td>
                  {analysis.chartData.map((data, i) => (
                    <td key={i} className="py-4 px-4 text-center text-zinc-600 font-mono">{data.conversions}</td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {/* Comparisons Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {analysis.comparisons.map((comp, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-white p-6 rounded-2xl shadow-sm border border-zinc-100 flex flex-col"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full uppercase tracking-wider">
                {comp.metric}
              </span>
              <div className="flex items-center gap-2 text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">
                <Trophy className="w-3 h-3" />
                <span className="text-[9px] font-black uppercase">Winner: {comp.winner}</span>
              </div>
            </div>
            <p className="text-sm text-zinc-600 leading-relaxed">{comp.details}</p>
          </motion.div>
        ))}
      </div>

      {/* Comparative Charts */}
      {analysis.chartData && analysis.chartData.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl p-8 shadow-sm border border-zinc-100"
        >
          <h3 className="text-lg font-bold text-zinc-900 mb-8 flex items-center gap-2">
            <Activity className="w-5 h-5 text-indigo-600" />
            Comparație Vizuală Metrică Avansată
          </h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Radar Chart for Scores */}
            <div className="h-[350px] lg:col-span-2 flex flex-col items-center">
              <h4 className="text-xs font-bold text-zinc-400 uppercase mb-8 text-center">Profil Strategic: Hagakure vs Search Excellence</h4>
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={analysis.chartData}>
                  <PolarGrid stroke="#f1f5f9" />
                  <PolarAngleAxis dataKey="reportName" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 8 }} />
                  <Radar
                    name="Hagakure Score"
                    dataKey="hagakureScore"
                    stroke="#6366f1"
                    fill="#6366f1"
                    fillOpacity={0.4}
                  />
                  <Radar
                    name="Search Excellence Score"
                    dataKey="searchExcellenceScore"
                    stroke="#10b981"
                    fill="#10b981"
                    fillOpacity={0.4}
                  />
                  <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }} />
                  <Legend />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            <div className="h-[300px]">
              <h4 className="text-xs font-bold text-zinc-400 uppercase mb-4 text-center">Eficiență: ROAS & Conversion Rate (%)</h4>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analysis.chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="reportName" axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: '#94a3b8' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
                  />
                  <Legend verticalAlign="top" height={36}/>
                  <Bar dataKey="roas" name="ROAS" fill="#6366f1" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="convRate" name="Conv Rate %" fill="#10b981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="h-[300px]">
              <h4 className="text-xs font-bold text-zinc-400 uppercase mb-4 text-center">Costuri: CPC & Cost per Conv</h4>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analysis.chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="reportName" axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: '#94a3b8' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
                  />
                  <Legend verticalAlign="top" height={36}/>
                  <Bar dataKey="cpc" name="CPC" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="costPerConv" name="Cost/Conv" fill="#ef4444" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="h-[300px]">
              <h4 className="text-xs font-bold text-zinc-400 uppercase mb-4 text-center">Volum: Conversii & CTR (%)</h4>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analysis.chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="reportName" axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: '#94a3b8' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
                  />
                  <Legend verticalAlign="top" height={36}/>
                  <Bar dataKey="conversions" name="Conversii" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="ctr" name="CTR %" fill="#ec4899" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </motion.div>
      )}

      {/* Strategic Recommendations */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-zinc-900 rounded-3xl p-8 text-white"
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-white/10 rounded-lg">
            <Target className="w-5 h-5 text-zinc-300" />
          </div>
          <h3 className="text-xl font-bold">Recomandări Strategice</h3>
        </div>
        <div className="space-y-4">
          {analysis.strategicRecommendations.map((rec, idx) => (
            <div key={idx} className="flex gap-4 items-center p-4 bg-white/5 rounded-2xl border border-white/10 group">
              <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center text-xs font-bold shrink-0 group-hover:scale-110 transition-transform">
                {idx + 1}
              </div>
              <span className="text-zinc-100/90 text-sm leading-relaxed">{rec}</span>
              <ArrowRight className="w-4 h-4 text-zinc-500 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          ))}
        </div>
      </motion.div>

      {/* Audit Summary */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-indigo-50 rounded-3xl p-8 border border-indigo-100"
      >
        <h3 className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest mb-4">Sumar Audituri</h3>
        <p className="text-indigo-900/80 leading-relaxed italic text-sm">
          "{analysis.auditSummary}"
        </p>
      </motion.div>
    </div>
  );
}
