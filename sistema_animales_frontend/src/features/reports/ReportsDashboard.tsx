import { useState, useEffect, useCallback } from 'react';
import { BarChart3, PieChart, TrendingUp, Calendar, Activity, AlertCircle, HeartPulse, CheckCircle2, Dog, Printer, FileSpreadsheet, Filter, RefreshCw, ChevronDown, MapPin, Eye, Users, FileText, Search } from 'lucide-react';
import api from '../../api/axios';
import LoadingSpinner from '../../shared/components/LoadingSpinner';
import PageHeaderCard from '../../shared/components/PageHeaderCard';
import Modal from '../../shared/components/Modal';

interface DashboardStats {
  animals: { total: number; active: number; lost: number; for_adoption: number; deceased: number };
  stray_animals: { total: number; observed: number; rescued: number; in_treatment: number };
  adoptions: { available: number; in_process: number; completed: number };
  campaigns: { total: number; upcoming: number; finished: number };
  vaccinations_pending: number;
  users_total: number;
  sanitary?: { intact: number; sterilized: number };
  roi?: { registered: number; attended: number };
  audits?: { deaths_this_month: number; deaths_total: number };
  efficiency?: { stray_total: number; adopted: number };
}
interface SpeciesData { species: string; total: number }
interface MonthData { year: number; month: number; total: number }
interface CampaignData { id: number; title: string; scheduled_at: string; status: string; participants_count: number; attended_count: number }
interface StrayData { by_status: { status: string; total: number }[]; by_species: { species: string; total: number }[] }

const MONTHS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

export default function ReportsDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [bySpecies, setBySpecies] = useState<SpeciesData[]>([]);
  const [perMonth, setPerMonth] = useState<MonthData[]>([]);
  const [campaigns, setCampaigns] = useState<CampaignData[]>([]);
  const [stray, setStray] = useState<StrayData | null>(null);
  const [loading, setLoading] = useState(true);
  const [speciesList, setSpeciesList] = useState<{ id: number, name: string }[]>([]);
  const [filters, setFilters] = useState({
    type: 'animals',
    start_date: '',
    end_date: '',
    species_id: '',
    breed: '',
    gender: '',
    status: '',
    user_group: 'all',
    campaign_id: '',
    health_type: 'all',
    social_type: 'user_activity',
    time_mode: 'general',
    month: '',
    year: ''
  });

  const [selectedCampaignReport, setSelectedCampaignReport] = useState<any>(null);
  const [loadingReport, setLoadingReport] = useState(false);

  const [previewData, setPreviewData] = useState<any[]>([]);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);

  const handleViewCampaignReport = async (id: number) => {
    setLoadingReport(true);
    try {
      const res = await api.get(`/reports/campaigns/${id}/detailed-report`);
      setSelectedCampaignReport(res.data);
    } catch (err) {
      console.error(err);
      alert('Error cargando el reporte detallado');
    } finally {
      setLoadingReport(false);
    }
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams();
      if (filters.start_date) query.append('start_date', filters.start_date);
      if (filters.end_date) query.append('end_date', filters.end_date);
      if (filters.species_id) query.append('species_id', filters.species_id);
      if (filters.gender) query.append('gender', filters.gender);
      if (filters.status) query.append('status', filters.status);
      const q = query.toString() ? `?${query.toString()}` : '';

      const [rStats, rSpecies, rMonth, rCamp, rStray] = await Promise.all([
        api.get(`/reports/dashboard${q}`),
        api.get('/reports/animals/by-species'),
        api.get('/reports/animals/per-month'),
        api.get(`/reports/campaigns/participation${q}`),
        api.get('/reports/stray-animals/summary'),
      ]);
      setStats(rStats.data);
      setBySpecies(rSpecies.data);
      setPerMonth(rMonth.data);
      setCampaigns(rCamp.data);
      setStray(rStray.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    api.get('/catalogs/species').then(r => setSpeciesList(r.data)).catch(console.error);
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading && !stats) return <LoadingSpinner message="Generando inteligencia operativa..." />;

  const maxSpecies = Math.max(...bySpecies.map(s => s.total), 1);
  const maxMonth = Math.max(...perMonth.map(m => m.total), 1);

  // Enterprise Semaphore System
  const getTrafficLight = (value: number, type: 'vaccines' | 'attendance' | 'lost') => {
    if (type === 'vaccines') {
      if (value > 50) return { color: 'text-red-700', bg: 'bg-red-50 border border-red-100', dot: 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]', label: 'Crítico' };
      if (value > 20) return { color: 'text-amber-700', bg: 'bg-amber-50 border border-amber-100', dot: 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.6)]', label: 'Alerta' };
      return { color: 'text-emerald-700', bg: 'bg-emerald-50 border border-emerald-100', dot: 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]', label: 'Óptimo' };
    }
    if (type === 'attendance') {
      if (value < 50) return { color: 'text-red-700', bg: 'bg-red-50 border border-red-100', dot: 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]', label: 'Bajo' };
      if (value < 80) return { color: 'text-amber-700', bg: 'bg-amber-50 border border-amber-100', dot: 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.6)]', label: 'Regular' };
      return { color: 'text-emerald-700', bg: 'bg-emerald-50 border border-emerald-100', dot: 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]', label: 'Excelente' };
    }
    if (type === 'lost') {
      if (value > 20) return { color: 'text-red-700', bg: 'bg-red-50 border border-red-100', dot: 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]', label: 'Crítico' };
      if (value > 5) return { color: 'text-amber-700', bg: 'bg-amber-50 border border-amber-100', dot: 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.6)]', label: 'Moderado' };
      return { color: 'text-emerald-700', bg: 'bg-emerald-50 border border-emerald-100', dot: 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]', label: 'Controlado' };
    }
    if (type === 'roi') {
      if (value < 40) return { color: 'text-red-700', bg: 'bg-red-50 border border-red-100', dot: 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]', label: 'Déficit' };
      if (value < 70) return { color: 'text-amber-700', bg: 'bg-amber-50 border border-amber-100', dot: 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.6)]', label: 'Retorno Medio' };
      return { color: 'text-emerald-700', bg: 'bg-emerald-50 border border-emerald-100', dot: 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]', label: 'Alto Impacto' };
    }
    if (type === 'audit') {
      if (value > 10) return { color: 'text-red-700', bg: 'bg-red-50 border border-red-100', dot: 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]', label: 'Alerta Roja' };
      if (value > 0) return { color: 'text-amber-700', bg: 'bg-amber-50 border border-amber-100', dot: 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.6)]', label: 'Bajo Observación' };
      return { color: 'text-emerald-700', bg: 'bg-emerald-50 border border-emerald-100', dot: 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]', label: 'Seguro' };
    }
    return { color: 'text-gray-600', bg: 'bg-gray-100 border border-gray-200', dot: 'bg-gray-500', label: 'N/A' };
  };

  const fetchRawData = async () => {
    const query = new URLSearchParams();
    query.append('type', filters.type);

    let computedStart = filters.start_date;
    let computedEnd = filters.end_date;

    if (filters.type === 'users') {
      query.append('user_group', filters.user_group);
    }

    if (filters.time_mode === 'general') {
      computedStart = '';
      computedEnd = '';
    } else if (filters.time_mode === 'month' && filters.month) {
      computedStart = `${filters.month}-01`;
      const [year, month] = filters.month.split('-');
      const lastDay = new Date(Number(year), Number(month), 0);
      computedEnd = `${filters.month}-${lastDay.getDate().toString().padStart(2, '0')}`;
    } else if (filters.time_mode === 'year' && filters.year) {
      computedStart = `${filters.year}-01-01`;
      computedEnd = `${filters.year}-12-31`;
    }

    if (computedStart) query.append('start_date', computedStart);
    if (computedEnd) query.append('end_date', computedEnd);
    if (filters.species_id) query.append('species_id', filters.species_id);
    if (filters.breed) query.append('breed', filters.breed);
    if (filters.gender) query.append('gender', filters.gender);
    if (filters.status) query.append('status', filters.status);
    if (filters.campaign_id) query.append('campaign_id', filters.campaign_id);
    if (filters.health_type) query.append('health_type', filters.health_type);
    if (filters.social_type) query.append('social_type', filters.social_type);
    const q = query.toString() ? `?${query.toString()}` : '';

    const res = await api.get(`/reports/export${q}`);
    return res.data.data;
  };

  const handlePreview = async () => {
    setIsPreviewLoading(true);
    setPreviewData([]);
    try {
      const data = await fetchRawData();
      if (!data || data.length === 0) {
        alert('No se encontraron registros con estos filtros.');
      } else {
        setPreviewData(data);
      }
    } catch (err) {
      console.error(err);
      alert('Error cargando la vista previa');
    } finally {
      setIsPreviewLoading(false);
    }
  };

  const handleExportCSV = async () => {
    try {
      if (!previewData || previewData.length === 0) {
        alert('No hay datos para exportar. Por favor visualiza el reporte primero.');
        return;
      }

      let csvContent = "data:text/csv;charset=utf-8,\uFEFF"; // BOM for Excel

      const headers = Object.keys(previewData[0]);
      csvContent += headers.map(h => `"${h}"`).join(",") + "\n";

      previewData.forEach((row: any) => {
        csvContent += headers.map(h => `"${row[h] ?? ''}"`).join(",") + "\n";
      });

      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `reporte_${filters.type}_siracom.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error(err);
      alert('Error exportando datos');
    }
  };

  const handlePrint = async () => {
    try {
      if (!previewData || previewData.length === 0) {
        alert('No hay datos para imprimir. Por favor visualiza el reporte primero.');
        return;
      }

      let printWindow = window.open('', '', 'width=1000,height=600');
      if (!printWindow) return;

      const headers = Object.keys(previewData[0]);
      const letterheadUrl = `${window.location.origin}/Menbrete.jpg`;

      let html = `
        <html>
          <head>
            <title>Reporte de Registros - SIRACOM</title>
            <style>
              * { box-sizing: border-box; }
              html, body {
                margin: 0;
                min-height: 100%;
                font-family: Arial, sans-serif;
                color: #1f2937;
                font-size: 10px;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
              }
              .letterhead {
                position: fixed;
                inset: 0;
                width: 100%;
                height: 100%;
                object-fit: cover;
                z-index: -1;
              }
              .page-content {
                position: relative;
                min-height: 100vh;
                padding: 165px 42px 105px;
              }
              .report-title { text-align: center; margin-bottom: 16px; }
              h2 {
                margin: 0 0 4px;
                color: #155f78;
                font-size: 18px;
                letter-spacing: 0.4px;
                text-transform: uppercase;
              }
              h4 {
                margin: 0;
                color: #475569;
                font-size: 11px;
                font-weight: 700;
              }
              table {
                width: 100%;
                border-collapse: collapse;
                background: rgba(255, 255, 255, 0.94);
                table-layout: fixed;
              }
              thead { display: table-header-group; }
              tr { page-break-inside: avoid; }
              th, td {
                border: 1px solid #cbd5e1;
                padding: 5px;
                text-align: left;
                vertical-align: top;
                overflow-wrap: anywhere;
              }
              th {
                background-color: #eaf5fa;
                color: #155f78;
                font-weight: bold;
                text-transform: uppercase;
                font-size: 8.5px;
              }
              td { font-size: 8.5px; }
              .filters {
                margin-bottom: 14px;
                padding: 10px 12px;
                background: rgba(255, 255, 255, 0.88);
                border: 1px solid #b7d6e3;
                border-radius: 8px;
                line-height: 1.55;
              }
              @media print {
                @page { size: A4 portrait; margin: 0; }
                body { background: #fff; }
              }
            </style>
          </head>
          <body>
            <img class="letterhead" src="${letterheadUrl}" alt="">
            <main class="page-content">
            <div class="report-title">
            <h2>Reporte Gubernamental - SIRACOM</h2>
            <h4>Módulo de Exportación: ${filters.type.toUpperCase()}</h4>
            </div>
            <div class="filters">
              <strong>Filtros aplicados:</strong><br>
              Desde: ${filters.start_date || 'Inicio'} | 
              Hasta: ${filters.end_date || 'Actualidad'} | 
              Especie: ${filters.species_id ? speciesList.find(s => s.id.toString() === filters.species_id)?.name : 'Todas'} | 
              Sexo: ${filters.gender === 'M' ? 'Macho' : filters.gender === 'F' ? 'Hembra' : 'Todos'} |
              Estado: ${filters.status || 'Todos'}
            </div>
            <table>
              <thead>
                <tr>
                  ${headers.map(h => `<th>${h}</th>`).join('')}
                </tr>
              </thead>
              <tbody>
      `;

      previewData.forEach((row: any) => {
        html += `
          <tr>
            ${headers.map(h => `<td>${row[h] ?? ''}</td>`).join('')}
          </tr>
        `;
      });

      html += `
              </tbody>
            </table>
            </main>
            <script>
              window.onload = function() {
                setTimeout(function() {
                  window.print();
                  window.close();
                }, 350);
              }
            </script>
          </body>
        </html>
      `;

      printWindow.document.write(html);
      printWindow.document.close();
    } catch (err) {
      console.error(err);
      alert('Error preparando impresión');
    }
  };

  const shellClass = "flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-gradient-to-br from-[#F8FCFD] via-white to-[#EAF5FA] relative";
  const panelClass = "relative overflow-hidden rounded-[28px] border border-white/80 bg-gradient-to-br from-white via-[#F8FCFD] to-[#EAF5FA]/90 shadow-xl shadow-[#3484A5]/10";
  const fieldClass = "w-full rounded-2xl border border-[#B7D6E3]/75 bg-white/90 px-4 py-3 text-sm font-semibold text-slate-800 shadow-sm shadow-[#3484A5]/5 outline-none transition focus:border-[#3484A5]/80 focus:ring-4 focus:ring-[#3484A5]/10";
  const selectClass = `${fieldClass} appearance-none pr-10`;
  const cardClass = "group relative overflow-hidden rounded-[24px] border border-white/80 bg-gradient-to-br from-white via-[#F9FCFD] to-[#E7F5F8] p-6 shadow-xl shadow-[#3484A5]/10 transition-all hover:-translate-y-1 hover:shadow-2xl hover:shadow-[#3484A5]/15";
  const cardGlowClass = "pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gradient-to-br from-[#27C6B8]/18 to-[#3484A5]/8";

  return (
    <div className="flex flex-col h-full w-full">
      <div className={shellClass}>
        <div className="pointer-events-none absolute left-20 top-24 h-72 w-72 rounded-full bg-[#27C6B8]/10 blur-3xl" />
        <div className="pointer-events-none absolute bottom-10 right-24 h-80 w-80 rounded-full bg-[#B68D40]/10 blur-3xl" />
        <div className="relative z-10 max-w-7xl mx-auto space-y-6">
          <PageHeaderCard
            title="Inteligencia Operativa"
            subtitle="Cuadro de mando integral y KPIs del sistema"
            icon={Activity}
          />

          {/* Filtros Estructurados (Grid Clean) */}
          <div className={`${panelClass} p-5 print:hidden`}>
            <div className="pointer-events-none absolute -right-16 -top-20 h-44 w-44 rounded-full bg-[#27C6B8]/15" />
            <div className="mb-5 flex flex-col gap-1 border-b border-[#D8EEF4] pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3 text-slate-900">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#08B3A5] to-[#156E83] text-white shadow-lg shadow-[#3484A5]/25">
                  <Filter size={19} />
                </div>
                <div>
                  <span className="block text-base font-black">Generador de Reportes Especializados</span>
                  <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#6C8296]">Filtros de consulta y exportación</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              <div className="lg:col-span-2">
                <label className="mb-2 block text-[11px] font-black uppercase tracking-[0.18em] text-[#156E83]">Módulo de Exportación</label>
                <div className="relative">
                  <select
                    value={filters.type}
                    onChange={e => setFilters(f => ({ ...f, type: e.target.value, species_id: '', gender: '', status: '', user_group: 'all', time_mode: 'general', month: '', year: '' }))}
                    className={selectClass}
                  >
                    <option value="animals">Animales de Compañía</option>
                    <option value="strays">Fauna Callejera </option>
                    <option value="campaigns">Campañas y Asistencias (RF-52)</option>
                    <option value="health">Salud y Vacunaciones (RF-53)</option>
                    <option value="users">Usuarios y Ciudadanos (RF-50)</option>
                    <option value="social">Social e Interacciones (Adicional)</option>
                  </select>
                  <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#3484A5] pointer-events-none" />
                </div>
              </div>

              {filters.type === 'users' && (
                <div>
                  <label className="mb-2 block text-[11px] font-black uppercase tracking-[0.18em] text-[#6C8296]">Grupo de Usuarios</label>
                  <div className="relative">
                    <select
                      value={filters.user_group}
                      onChange={e => setFilters(f => ({ ...f, user_group: e.target.value }))}
                      className={selectClass}
                    >
                      <option value="all">Todos</option>
                      <option value="citizens">Ciudadanos</option>
                      <option value="institutional">Personal Institucional</option>
                    </select>
                    <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#3484A5] pointer-events-none" />
                  </div>
                </div>
              )}

              {/* Filtro de Periodo Global */}
              <div>
                <label className="mb-2 block text-[11px] font-black uppercase tracking-[0.18em] text-[#6C8296]">Periodo</label>
                <div className="relative">
                  <select
                    value={filters.time_mode}
                    onChange={e => setFilters(f => ({ ...f, time_mode: e.target.value }))}
                    className={selectClass}
                  >
                    <option value="general">General (Todo el tiempo)</option>
                    <option value="month">Por Mes</option>
                    <option value="year">Por Año</option>
                    <option value="custom">Fechas Específicas</option>
                  </select>
                  <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#3484A5] pointer-events-none" />
                </div>
              </div>

              {filters.time_mode === 'month' && (
                <div>
                  <label className="mb-2 block text-[11px] font-black uppercase tracking-[0.18em] text-[#6C8296]">Mes a Consultar</label>
                  <input
                    type="month"
                    value={filters.month}
                    onChange={e => setFilters(f => ({ ...f, month: e.target.value }))}
                    className={fieldClass}
                  />
                </div>
              )}

              {filters.time_mode === 'year' && (
                <div>
                  <label className="mb-2 block text-[11px] font-black uppercase tracking-[0.18em] text-[#6C8296]">Año</label>
                  <input
                    type="number"
                    placeholder="Ej. 2026"
                    min="2000"
                    max="2100"
                    value={filters.year}
                    onChange={e => setFilters(f => ({ ...f, year: e.target.value }))}
                    className={fieldClass}
                  />
                </div>
              )}

              {filters.time_mode === 'custom' && (
                <>
                  <div>
                    <label className="mb-2 block text-[11px] font-black uppercase tracking-[0.18em] text-[#6C8296]">Fecha Inicio</label>
                    <input
                      type="date"
                      value={filters.start_date}
                      onChange={e => setFilters(f => ({ ...f, start_date: e.target.value }))}
                      className={fieldClass}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-[11px] font-black uppercase tracking-[0.18em] text-[#6C8296]">Fecha Fin</label>
                    <input
                      type="date"
                      value={filters.end_date}
                      onChange={e => setFilters(f => ({ ...f, end_date: e.target.value }))}
                      className={fieldClass}
                    />
                  </div>
                </>
              )}

              {/* Filtros Condicionales */}
              {(filters.type === 'animals' || filters.type === 'strays') && (
                <>
                  <div>
                    <label className="mb-2 block text-[11px] font-black uppercase tracking-[0.18em] text-[#6C8296]">Especie</label>
                    <div className="relative">
                      <select
                        value={filters.species_id}
                        onChange={e => setFilters(f => ({ ...f, species_id: e.target.value }))}
                        className={selectClass}
                      >
                        <option value="">Todas</option>
                        {speciesList.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                      </select>
                      <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#3484A5] pointer-events-none" />
                    </div>
                  </div>

                  {filters.type === 'animals' && (
                    <div>
                      <label className="mb-2 block text-[11px] font-black uppercase tracking-[0.18em] text-[#6C8296]">Raza</label>
                      <input
                        type="text"
                        placeholder="Ej. Bulldog, Persa..."
                        value={filters.breed}
                        onChange={e => setFilters(f => ({ ...f, breed: e.target.value }))}
                        className={fieldClass}
                      />
                    </div>
                  )}
                </>
              )}

              {filters.type === 'animals' && (
                <div>
                  <label className="mb-2 block text-[11px] font-black uppercase tracking-[0.18em] text-[#6C8296]">Sexo</label>
                  <div className="relative">
                    <select
                      value={filters.gender}
                      onChange={e => setFilters(f => ({ ...f, gender: e.target.value }))}
                      className={selectClass}
                    >
                      <option value="">Todos</option>
                      <option value="M">Macho</option>
                      <option value="F">Hembra</option>
                    </select>
                    <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#3484A5] pointer-events-none" />
                  </div>
                </div>
              )}

              {filters.type === 'campaigns' && (
                <div>
                  <label className="mb-2 block text-[11px] font-black uppercase tracking-[0.18em] text-[#6C8296]">Campaña a Consultar</label>
                  <div className="relative">
                    <select
                      value={filters.campaign_id}
                      onChange={e => setFilters(f => ({ ...f, campaign_id: e.target.value }))}
                      className={selectClass}
                    >
                      <option value="">Todas (Resumen General)</option>
                      {campaigns.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                    </select>
                    <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#3484A5] pointer-events-none" />
                  </div>
                </div>
              )}

              {filters.type === 'health' && (
                <div>
                  <label className="mb-2 block text-[11px] font-black uppercase tracking-[0.18em] text-[#6C8296]">Tipo de Registro</label>
                  <div className="relative">
                    <select
                      value={filters.health_type}
                      onChange={e => setFilters(f => ({ ...f, health_type: e.target.value }))}
                      className={selectClass}
                    >
                      <option value="all">Todos (Vacunas y Procedimientos)</option>
                      <option value="vaccines">Solo Vacunas</option>
                      <option value="procedures">Solo Procedimientos</option>
                    </select>
                    <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#3484A5] pointer-events-none" />
                  </div>
                </div>
              )}

              {filters.type === 'social' && (
                <div>
                  <label className="mb-2 block text-[11px] font-black uppercase tracking-[0.18em] text-[#6C8296]">Métrica a Consultar</label>
                  <div className="relative">
                    <select 
                      value={filters.social_type}
                      onChange={e => setFilters(f => ({ ...f, social_type: e.target.value }))}
                      className={selectClass}
                    >
                      <option value="user_activity">Actividad por Usuario (Likes, Posts, Comentarios)</option>
                      <option value="post_impact">Impacto de Publicaciones (Viralidad)</option>
                      <option value="traffic">Tráfico y Conexiones (Logins diarios)</option>
                    </select>
                    <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#3484A5] pointer-events-none" />
                  </div>
                </div>
              )}

              {filters.type !== 'health' && (
                <div className="flex gap-2 lg:col-span-1">
                  <div className="flex-1">
                    <label className="mb-2 block text-[11px] font-black uppercase tracking-[0.18em] text-[#6C8296]">Estado</label>
                    <div className="relative">
                      <select
                        value={filters.status}
                        onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}
                        className={selectClass}
                        disabled={filters.type === 'social'}
                      >
                        <option value="">Todos</option>
                        {filters.type === 'animals' && (
                          <>
                            <option value="ACTIVE">Activo</option>
                            <option value="LOST">Extraviado</option>
                            <option value="DECEASED">Fallecido</option>
                          </>
                        )}
                        {filters.type === 'strays' && (
                          <>
                            <option value="REPORTED">Reportado</option>
                            <option value="RESCUED">Rescatado</option>
                            <option value="IN_TREATMENT">En Tratamiento</option>
                          </>
                        )}
                        {filters.type === 'campaigns' && (
                          <>
                            <option value="DRAFT">Borrador</option>
                            <option value="PUBLISHED">Publicado</option>
                            <option value="FINISHED">Finalizado</option>
                          </>
                        )}
                        {filters.type === 'users' && (
                          <>
                            <option value="ACTIVE">Activo</option>
                            <option value="SUSPENDED">Suspendido</option>
                          </>
                        )}
                      </select>
                      <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#3484A5] pointer-events-none" />
                    </div>
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 lg:col-span-full mt-6">
                <button
                  onClick={() => {
                    setFilters({ type: 'animals', start_date: '', end_date: '', species_id: '', breed: '', gender: '', status: '', user_group: 'all', campaign_id: '', health_type: 'all', social_type: 'user_activity', time_mode: 'general', month: '', year: '' });
                    setPreviewData([]);
                  }}
                  className="flex items-center gap-2 rounded-2xl border border-[#B7D6E3]/75 bg-white/90 px-4 py-3 text-sm font-extrabold text-[#3484A5] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#EAF5FA]"
                  title="Limpiar filtros"
                >
                  <RefreshCw size={16} /> <span className="hidden sm:inline">Limpiar</span>
                </button>
                <button
                  onClick={handlePreview}
                  disabled={isPreviewLoading}
                  className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#08B3A5] to-[#3484A5] px-6 py-3 text-sm font-extrabold text-white shadow-lg shadow-[#3484A5]/25 transition hover:-translate-y-0.5 hover:shadow-xl disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {isPreviewLoading ? <LoadingSpinner /> : <Search size={16} />}
                  {isPreviewLoading ? 'Consultando...' : 'Visualizar Reporte'}
                </button>
              </div>
            </div>
          </div>

          {/* Previsualización de Datos */}
          {previewData.length > 0 && (
            <div className={`${panelClass} p-5 print:hidden mt-2`}>
              <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-[#D8EEF4] pb-4">
                <h3 className="text-lg font-black text-[#156E83]">Vista Previa ({previewData.length} registros)</h3>
                <div className="flex gap-3">
                  <button
                    onClick={handlePrint}
                    className="inline-flex items-center gap-2 rounded-2xl border border-[#3484A5]/30 bg-white px-4 py-2 text-sm font-extrabold text-[#3484A5] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#EAF5FA]"
                  >
                    <FileText size={16} /> <span className="hidden sm:inline">Exportar PDF</span>
                  </button>
                  <button
                    onClick={handleExportCSV}
                    className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#08B3A5] to-[#3484A5] px-4 py-2 text-sm font-extrabold text-white shadow-md shadow-[#3484A5]/25 transition hover:-translate-y-0.5 hover:shadow-lg"
                  >
                    <FileSpreadsheet size={16} /> <span className="hidden sm:inline">Exportar Excel</span>
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto rounded-xl border border-[#B7D6E3]/50 bg-white">
                <table className="w-full text-left text-sm text-slate-600">
                  <thead className="bg-[#EAF5FA] text-xs uppercase text-[#156E83]">
                    <tr>
                      {Object.keys(previewData[0]).map(key => (
                        <th key={key} className="px-4 py-3 font-bold whitespace-nowrap">{key}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D8EEF4]">
                    {previewData.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/50">
                        {Object.values(row).map((val: any, colIdx) => (
                          <td key={colIdx} className="px-4 py-3 whitespace-nowrap">{val}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>
      </div>

    </div>
  );
}
