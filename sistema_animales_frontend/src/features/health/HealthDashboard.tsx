import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  ShieldAlert,
  Activity,
  HeartPulse,
  Syringe,
  Search,
  Stethoscope,
  ClipboardList,
  Pill,
  CalendarClock,
  TrendingUp,
  BookOpen,
  FlaskConical,
  PawPrint,
  Edit2,
  Trash2
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

import api from '../../api/axios';
import LoadingSpinner from '../../shared/components/LoadingSpinner';
import AnimalSearchSelect from '../../shared/components/AnimalSearchSelect';
import VaccineCatalogDialog from './VaccineCatalogDialog';
import type { VaccineItem } from './VaccineCatalogDialog';
import ProcedureCatalogDialog from './ProcedureCatalogDialog';
import type { ProcedureItem } from './ProcedureCatalogDialog';
import Modal from '../../shared/components/Modal';

// Types removed here since they are exported from Dialogs

type AnimalPatient = {
  id?: number;
  name?: string;
  municipal_code?: string;
  species?: {
    name?: string;
  };
};

interface CatalogStats {
  vaccines: VaccineItem[];
  procedures: ProcedureItem[];
  vaccinationsPending: number;
}

export default function HealthDashboard() {
  const { hasRole } = useAuth();
  const navigate = useNavigate();

  const isAdmin = hasRole('ADMIN');
  const isVet = hasRole('VETERINARIAN');
  const isCoordinator = hasRole('COORDINATOR');
  const canAccess = isAdmin || isVet || isCoordinator;

  const [stats, setStats] =
    useState<CatalogStats>({
      vaccines: [],
      procedures: [],
      vaccinationsPending: 0,
    });
  const [loading, setLoading] = useState(true);
  const [selectedPatient, setSelectedPatient] =
    useState<AnimalPatient | null>(null);

  const [activeTab, setActiveTab] = useState<'clinical' | 'catalogs_manage' | 'catalogs_registry'>('clinical');

  const [editVaccine, setEditVaccine] = useState<VaccineItem | null>(null);
  const [editProcedure, setEditProcedure] = useState<ProcedureItem | null>(null);

  const handleDeleteVaccine = async (id: number, name: string) => {
    if (!confirm(`¿Eliminar vacuna "${name}"?`)) return;
    try {
      await api.delete(`/catalogs/vaccines/${id}`);
      fetchCatalogs();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error al eliminar');
    }
  };

  const handleDeleteProcedure = async (id: number, name: string) => {
    if (!confirm(`¿Eliminar procedimiento "${name}"?`)) return;
    try {
      await api.delete(`/catalogs/procedure-types/${id}`);
      fetchCatalogs();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error al eliminar');
    }
  };

  const fetchCatalogs = () => {
    Promise.all([
      api.get<VaccineItem[]>('/catalogs/vaccines'),
      api.get<ProcedureItem[]>(
        '/catalogs/procedure-types'
      ),
      api
        .get<{
          vaccinations_pending?: number;
        }>('/reports/dashboard')
        .catch(() => ({
          data: {
            vaccinations_pending: 0,
          },
        })),
    ])
      .then(([vaccinesRes, proceduresRes, dashboardRes]) => {
        setStats({
          vaccines: vaccinesRes.data,
          procedures: proceduresRes.data,
          vaccinationsPending:
            dashboardRes.data?.vaccinations_pending ||
            0,
        });
      })
      .catch((err) =>
        console.error('Error fetching health data', err)
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!canAccess) {
      // Stop the clinical loading state immediately for unauthorized users.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLoading(false);
      return;
    }

    fetchCatalogs();
  }, [canAccess]);

  if (!canAccess) {
    return (
      <div className="relative min-h-screen bg-transparent p-4 sm:p-6 flex items-center justify-center">
        <div className="bg-white/85 backdrop-blur-xl rounded-3xl shadow-xl shadow-slate-200/40 border border-white/60 p-10 text-center max-w-sm">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mb-5">
            <ShieldAlert size={34} />
          </div>
          <h2 className="text-xl font-black text-slate-800 mb-2">
            Acceso Restringido
          </h2>
          <p className="text-sm text-slate-500 font-medium leading-relaxed">
            No tienes los permisos necesarios para acceder al módulo de Salud Animal.
          </p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <LoadingSpinner message="Cargando módulo clínico..." />
    );
  }

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-[#F8FCFD] via-white to-[#EAF5FA] p-4 sm:p-6">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-20 right-0 w-[30rem] h-[30rem] bg-[#27C6B8]/12 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#3484A5]/12 rounded-full blur-3xl" />
        <div className="absolute bottom-16 right-1/3 w-80 h-80 bg-[#B68D40]/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto space-y-6">
        <div className="relative overflow-hidden rounded-[32px] border border-white/15 bg-gradient-to-br from-[#1D8EAA] via-[#17738A] to-[#0E5368] p-6 sm:p-8 shadow-2xl shadow-[#3484A5]/25">
          <div className="absolute inset-0 opacity-20">
            <div className="absolute top-0 right-0 w-72 h-72 bg-white/30 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2" />
            <div className="absolute bottom-0 left-0 w-56 h-56 bg-[#27C6B8]/40 rounded-full blur-2xl -translate-x-1/2 translate-y-1/2" />
          </div>
          <div className="absolute right-8 top-8 hidden rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-black uppercase tracking-[0.18em] text-white/80 backdrop-blur sm:inline-flex">
            Sistema clínico activo
          </div>

          <div className="relative flex items-center gap-5">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-sm border border-white/25 shadow-lg shadow-black/10">
              <HeartPulse className="w-8 h-8 text-white" />
            </div>

            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                {isAdmin || isCoordinator
                  ? 'Centro de Salud Animal'
                  : 'Panel Clínico Veterinario'}
              </h1>

              <p className="text-white/80 text-sm sm:text-base mt-1 font-medium">
                {isAdmin || isCoordinator
                  ? 'Gestión integral de salud, catálogos médicos y zoonosis'
                  : 'Atención clínica, expedientes y procedimientos'}
              </p>
            </div>
          </div>
        </div>



        {/* TABS NAVEGACIÓN */}
        {canAccess && (
          <div className="flex gap-4 border-b border-[#3484A5]/20 pb-px mt-8 overflow-x-auto whitespace-nowrap">
            <button
              onClick={() => setActiveTab('clinical')}
              className={`px-6 py-3 font-bold text-sm border-b-2 transition-all ${
                activeTab === 'clinical'
                  ? 'border-[#3484A5] text-[#3484A5]'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              Consultas Clínicas
            </button>
            <button
              onClick={() => setActiveTab('catalogs_manage')}
              className={`px-6 py-3 font-bold text-sm border-b-2 transition-all ${
                activeTab === 'catalogs_manage'
                  ? 'border-[#3484A5] text-[#3484A5]'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              Nuevos Tratamientos / Vacunas
            </button>
            <button
              onClick={() => setActiveTab('catalogs_registry')}
              className={`px-6 py-3 font-bold text-sm border-b-2 transition-all ${
                activeTab === 'catalogs_registry'
                  ? 'border-[#3484A5] text-[#3484A5]'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              Inventario Médico
            </button>
          </div>
        )}

        <div className="mt-6">
          {activeTab === 'clinical' && (
            <div className="space-y-6">
              {/* BÚSQUEDA DE PACIENTE */}
              <div className="relative overflow-hidden rounded-[28px] border border-white/80 bg-gradient-to-br from-white via-[#F8FCFD] to-[#EAF5FA]/90 shadow-xl shadow-[#3484A5]/10">
                <div className="px-6 py-6 border-b border-[#D8EEF4]/80 flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-100 to-teal-100 flex items-center justify-center shadow-sm shrink-0">
                    <Stethoscope size={21} className="text-emerald-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-slate-900">Búsqueda de Paciente</h3>
                    <p className="text-sm font-medium text-slate-500">Aperturar expediente clínico para registrar vacunas o procedimientos</p>
                  </div>
                </div>
                
                <div className="px-6 py-6 flex flex-col gap-5 max-w-3xl">
                  <AnimalSearchSelect
                    onSelect={(animal) =>
                      setSelectedPatient(
                        animal as AnimalPatient | null
                      )
                    }
                  />

                  {selectedPatient && (
                    <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 rounded-2xl px-5 py-4 shadow-sm shadow-emerald-500/5">
                      <div className="w-12 h-12 rounded-2xl bg-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
                        <PawPrint size={22} />
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="text-base font-black text-emerald-900 truncate">
                          {selectedPatient.name}
                        </p>

                        <p className="text-sm text-emerald-600 font-bold mt-0.5">
                          {selectedPatient.municipal_code && (
                            <span className="font-mono bg-emerald-100 px-2 py-0.5 rounded-md text-[11px] font-black mr-2">
                              {selectedPatient.municipal_code}
                            </span>
                          )}
                          {selectedPatient.species?.name}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row gap-3 pt-2">
                    <button
                      className="flex-1 bg-gradient-to-r from-[#1D8EAA] via-[#17738A] to-[#0E5368] text-white font-black py-3.5 px-5 rounded-2xl shadow-lg shadow-[#3484A5]/25 hover:-translate-y-0.5 hover:shadow-xl transition disabled:opacity-40 disabled:cursor-not-allowed text-sm flex items-center justify-center gap-2"
                      disabled={!selectedPatient?.id}
                      onClick={() => {
                        if (selectedPatient?.id) {
                          navigate(
                            `/admin/animals/${selectedPatient.id}`
                          );
                        }
                      }}
                    >
                      <BookOpen size={18} />
                      Abrir Expediente Médico
                    </button>

                    <button
                      className="flex-1 bg-white/90 border border-[#B7D6E3]/70 text-slate-700 hover:bg-[#EAF5FA] hover:border-[#3484A5]/30 font-black py-3.5 px-5 rounded-2xl shadow-sm transition text-sm flex items-center justify-center gap-2"
                      onClick={() => navigate('/admin/animals')}
                    >
                      <ClipboardList size={18} />
                      Ver Padrón Completo
                    </button>
                  </div>
                </div>
              </div>

              {/* ACCESO RÁPIDO VET (Para veterinarios sin rol admin) */}
              {isVet && !isAdmin && !isCoordinator && (
                <div className="relative overflow-hidden rounded-[28px] border border-white/80 bg-gradient-to-br from-white via-[#F8FCFD] to-[#EAF5FA]/90 p-6 shadow-xl shadow-[#3484A5]/10 mt-6">
                  <div className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-emerald-300/20" />
                  <div className="flex items-center gap-3 mb-5">
                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-100 to-teal-100 flex items-center justify-center shadow-sm">
                      <Stethoscope
                        size={21}
                        className="text-emerald-600"
                      />
                    </div>
                    <div>
                      <h3 className="text-base font-black text-slate-800">
                        Acceso Rápido Veterinario
                      </h3>
                      <p className="text-sm text-slate-500 font-medium">
                        Atajos para tu flujo de trabajo clínico
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <QuickAction
                      icon={ClipboardList}
                      title="Padrón Animal"
                      text="Ver todos los registros"
                      onClick={() => navigate('/admin/animals')}
                    />
                    <QuickAction
                      icon={CalendarClock}
                      title="Campañas"
                      text="Eventos de zoonosis"
                      onClick={() =>
                        navigate('/admin/campaigns')
                      }
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'catalogs_manage' && canAccess && (
            <div className="space-y-6">
              {/* GESTIÓN DE CATÁLOGOS - FORMULARIOS */}
              <div className="relative overflow-hidden rounded-[28px] border border-[#3484A5]/20 bg-gradient-to-br from-[#EAF5FA] via-white to-white shadow-xl shadow-[#3484A5]/10">
                <div className="px-6 py-6 border-b border-[#3484A5]/10 flex items-center gap-4 bg-gradient-to-r from-sky-50 to-white">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-sky-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-sky-500/30 shrink-0">
                    <Pill size={26} className="text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-slate-900">Configuración de Tratamientos Médicos</h3>
                    <p className="text-sm font-bold text-slate-500 mt-1">Añade al inventario nuevas vacunas o tipos de procedimientos clínicos que se utilizarán durante las consultas</p>
                  </div>
                </div>
                
                <div className="p-6">
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                    <VaccineCatalogDialog onSuccess={fetchCatalogs} />
                    <ProcedureCatalogDialog onSuccess={fetchCatalogs} />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'catalogs_registry' && canAccess && (
            <div className="space-y-6">
              {/* CATÁLOGOS REGISTRADOS - TABLAS */}
              <div className="relative overflow-hidden rounded-[28px] border border-white/80 bg-gradient-to-br from-white via-[#F8FCFD] to-[#EAF5FA]/90 shadow-xl shadow-[#3484A5]/10">
                <div className="px-6 py-6 border-b border-[#D8EEF4]/80 flex items-center gap-4 bg-white/50">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-100 to-fuchsia-100 flex items-center justify-center shadow-sm shrink-0 border border-violet-200">
                    <Activity size={26} className="text-violet-600" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-slate-900">Inventario Médico y Catálogo</h3>
                    <p className="text-sm font-medium text-slate-500 mt-1">Lista oficial de todas las vacunas y procedimientos disponibles en el sistema</p>
                  </div>
                </div>
                
                <div className="p-6">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <CatalogTable
                      title="Vacunas"
                      subtitle="Catalogo base"
                      icon={Syringe}
                      tone="emerald"
                      count={stats.vaccines.length}
                      emptyText="Sin vacunas registradas"
                      headers={['Nombre', 'Especie', 'Descripción']}
                      rows={stats.vaccines.map((vaccine) => [
                        vaccine.name,
                        vaccine.species?.name || 'Todas',
                        vaccine.description || '-',
                      ])}
                      renderActions={(_, rowIndex) => {
                        const vaccine = stats.vaccines[rowIndex];
                        return (
                          <div className="flex justify-end gap-1">
                            <button onClick={() => setEditVaccine(vaccine)} className="p-1.5 text-sky-500 hover:bg-sky-50 rounded-lg transition" title="Editar"><Edit2 size={16} /></button>
                            <button onClick={() => handleDeleteVaccine(vaccine.id!, vaccine.name)} className="p-1.5 text-rose-400 hover:bg-rose-50 rounded-lg transition" title="Eliminar"><Trash2 size={16} /></button>
                          </div>
                        );
                      }}
                    />

                    <CatalogTable
                      title="Procedimientos"
                      subtitle="Tipos"
                      icon={Activity}
                      tone="sky"
                      count={stats.procedures.length}
                      emptyText="Sin procedimientos registrados"
                      headers={['Nombre', 'Detalle Oblig.', 'Estado']}
                      rows={stats.procedures.map(
                        (procedure) => [
                          procedure.name,
                          procedure.requires_detail ? 'Sí' : 'No',
                          'Activo'
                        ]
                      )}
                      renderActions={(_, rowIndex) => {
                        const procedure = stats.procedures[rowIndex];
                        return (
                          <div className="flex justify-end gap-1">
                            <button onClick={() => setEditProcedure(procedure)} className="p-1.5 text-sky-500 hover:bg-sky-50 rounded-lg transition" title="Editar"><Edit2 size={16} /></button>
                            <button onClick={() => handleDeleteProcedure(procedure.id!, procedure.name)} className="p-1.5 text-rose-400 hover:bg-rose-50 rounded-lg transition" title="Eliminar"><Trash2 size={16} /></button>
                          </div>
                        );
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <Modal isOpen={!!editVaccine} onClose={() => setEditVaccine(null)} title="Editar Vacuna" size="md">
        {editVaccine && (
          <VaccineCatalogDialog 
            editItem={editVaccine} 
            onSuccess={() => { setEditVaccine(null); fetchCatalogs(); }} 
            onCancel={() => setEditVaccine(null)} 
          />
        )}
      </Modal>

      <Modal isOpen={!!editProcedure} onClose={() => setEditProcedure(null)} title="Editar Procedimiento" size="md">
        {editProcedure && (
          <ProcedureCatalogDialog 
            editItem={editProcedure} 
            onSuccess={() => { setEditProcedure(null); fetchCatalogs(); }} 
            onCancel={() => setEditProcedure(null)} 
          />
        )}
      </Modal>
    </div>
  );
}

function KpiCard({
  icon: Icon,
  tone,
  label,
  value,
  sub,
  alert: isAlert,
}: {
  icon: LucideIcon;
  tone: 'emerald' | 'sky' | 'violet' | 'amber';
  label: string;
  value: number | string;
  sub: string;
  alert?: boolean;
}) {
  const toneClasses = {
    emerald: 'bg-gradient-to-br from-emerald-100 to-teal-50 text-emerald-600 border-emerald-100 shadow-emerald-200/40',
    sky: 'bg-gradient-to-br from-sky-100 to-cyan-50 text-sky-600 border-sky-100 shadow-sky-200/40',
    violet: 'bg-gradient-to-br from-violet-100 to-fuchsia-50 text-violet-600 border-violet-100 shadow-violet-200/40',
    amber: 'bg-gradient-to-br from-amber-100 to-orange-50 text-amber-600 border-amber-100 shadow-amber-200/40',
  };

  return (
    <div className="group relative overflow-hidden rounded-[24px] border border-white/80 bg-gradient-to-br from-white via-[#F9FCFD] to-[#E7F5F8] p-5 shadow-xl shadow-[#3484A5]/10 transition-all hover:-translate-y-1 hover:shadow-2xl hover:shadow-[#3484A5]/15">
      <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gradient-to-br from-[#27C6B8]/18 to-[#3484A5]/8" />
      {isAlert && (
        <span className="absolute top-4 right-4 flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500" />
        </span>
      )}

      <div
        className={`relative z-10 w-11 h-11 rounded-2xl border flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform ${toneClasses[tone]}`}
      >
        <Icon size={21} />
      </div>

      <div className="relative z-10 mt-4 flex items-end justify-between gap-3">
        <div>
          <p className="text-3xl font-black text-slate-900 tracking-tight leading-none mb-2">
            {value}
          </p>
          <p className="text-[11px] font-black text-[#6C8296] uppercase tracking-wider">
            {label}
          </p>
        </div>
        <span className="text-[11px] font-semibold text-[#6C8296]/80 text-right">
          {sub}
        </span>
      </div>
    </div>
  );
}


function CatalogTable({
  title,
  subtitle,
  icon: Icon,
  tone,
  count,
  headers,
  rows,
  emptyText,
  renderActions,
}: {
  title: string;
  subtitle: string;
  icon: LucideIcon;
  tone: 'emerald' | 'sky';
  count: number;
  headers: React.ReactNode[];
  rows: React.ReactNode[][];
  emptyText: string;
  renderActions?: (row: React.ReactNode[], rowIndex: number) => React.ReactNode;
}) {
  const toneClass =
    tone === 'emerald'
      ? 'text-emerald-600 bg-gradient-to-br from-emerald-100 to-teal-50'
      : 'text-sky-600 bg-gradient-to-br from-sky-100 to-cyan-50';

  return (
    <div>
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="flex items-center gap-2">
          <span
            className={`w-8 h-8 rounded-xl flex items-center justify-center ${toneClass}`}
          >
            <Icon size={15} />
          </span>
          <span className="text-xs font-black text-slate-700 uppercase tracking-wider">
            {title} ({count})
          </span>
        </div>
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
          {subtitle}
        </span>
      </div>

      <div className="border border-[#D8EEF4] rounded-2xl overflow-hidden bg-white/90 shadow-sm">
        <div className="max-h-[380px] overflow-auto custom-scrollbar">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-[#EAF5FA]/90 border-b border-[#D8EEF4] text-[#6C8296] font-black uppercase text-[10px] tracking-wider sticky top-0 z-10 backdrop-blur-sm">
              <tr>
                {headers.map((header, index) => (
                  <th
                    key={index}
                    className="px-4 py-3 whitespace-nowrap"
                  >
                    {header}
                  </th>
                ))}
                {renderActions && <th className="px-4 py-3 w-16"></th>}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {rows.map((row, rowIndex) => (
                <tr
                  key={rowIndex}
                  className="hover:bg-[#EAF5FA]/70 transition-colors"
                >
                  {row.map((cell, cellIndex) => (
                    <td
                      key={cellIndex}
                      className={`px-4 py-3 align-middle ${
                        cellIndex === 0
                          ? 'font-black text-slate-800'
                          : 'font-medium text-slate-500'
                      }`}
                    >
                      <div className="break-words line-clamp-3 leading-snug">
                        {cell}
                      </div>
                    </td>
                  ))}
                  {renderActions && (
                    <td className="px-4 py-3 align-middle w-16">
                      {renderActions(row, rowIndex)}
                    </td>
                  )}
                </tr>
              ))}

              {rows.length === 0 && (
                <tr>
                  <td
                    colSpan={headers.length}
                    className="px-4 py-10 text-center"
                  >
                    <Icon
                      size={24}
                      className="text-[#B7D6E3] mx-auto mb-2"
                    />
                    <p className="text-slate-400 font-black text-[10px] uppercase tracking-wider">
                      {emptyText}
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function QuickAction({
  icon: Icon,
  title,
  text,
  onClick,
}: {
  icon: LucideIcon;
  title: string;
  text: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-3 bg-white/90 hover:bg-[#EAF5FA] border border-[#D8EEF4] rounded-2xl p-4 transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#3484A5]/10 group text-left"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#EAF5FA] to-white text-[#3484A5] shadow-sm">
        <Icon
          size={19}
          className="group-hover:scale-105 transition-transform"
        />
      </span>
      <div>
        <p className="text-sm font-black text-slate-800">
          {title}
        </p>
        <p className="text-xs text-slate-500 font-medium">
          {text}
        </p>
      </div>
    </button>
  );
}

