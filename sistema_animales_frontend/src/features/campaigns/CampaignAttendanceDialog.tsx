import { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Search,
  Syringe,
  User,
  Users,
  Calendar,
  CheckCircle,
  PawPrint,
  ClipboardList,
  MapPin,
} from 'lucide-react';
import api from '../../api/axios';
import type { Campaign } from './types';

interface Props {
  campaign: Campaign;
  activeCampaigns?: Campaign[];
  onChangeCampaign?: (c: Campaign) => void;
  onClose: () => void;
  onVaccineApplied: () => void;
}

type AnimalResult = {
  id: number;
  name: string;
  photo_url?: string;
  cover_photo?: {
    url: string;
  };
  photos?: {
    url: string;
  }[];
  owner?: {
    first_name?: string;
    last_name?: string;
    dni?: string;
    identity_document?: string;
  };
};

type Participant = {
  id: number;
  user_id?: number;
  animal_id?: number;
  attended?: boolean;
  animal?: {
    name?: string;
  };
  user?: {
    first_name?: string;
    last_name?: string;
    identity_document?: string;
    animals_count?: number;
  };
};

type ReportUser = {
  user_id: number;
  name: string;
  identity_document?: string;
  animals_registered: number;
  animals_attended: number;
};

type CampaignReport = {
  stats: {
    pre_registered_users: number;
    capacity?: number;
    pre_registered_attended: number;
    walk_in_users: number;
    total_animals_attended: number;
  };
  users_breakdown: ReportUser[];
};

type ApiError = {
  response?: {
    data?: {
      error?: string;
      message?: string;
    };
  };
};

const fieldClass =
  'w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm shadow-sm outline-none transition focus:border-[#3484A5] focus:ring-2 focus:ring-[#3484A5]/30';

function getAnimalPhoto(animal: AnimalResult) {
  return (
    animal.photo_url ||
    animal.cover_photo?.url ||
    animal.photos?.[0]?.url ||
    ''
  );
}

function StatCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: React.ReactNode;
  accent: string;
}) {
  return (
    <div className={`relative overflow-hidden rounded-2xl border p-4 text-center shadow-sm ${accent}`}>
      <p className="text-2xl font-black text-slate-800">
        {value}
      </p>

      <p className="mt-1 text-[10px] font-black uppercase tracking-wider text-slate-500">
        {label}
      </p>
    </div>
  );
}

export default function CampaignAttendanceDialog({
  campaign,
  activeCampaigns,
  onChangeCampaign,
  onClose,
  onVaccineApplied,
}: Props) {
  const [searchTerm, setSearchTerm] =
    useState('');
  const [animals, setAnimals] = useState<
    AnimalResult[]
  >([]);
  const [participants, setParticipants] =
    useState<Participant[]>([]);
  const [report, setReport] =
    useState<CampaignReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [applying, setApplying] =
    useState<number | null>(null);

  const [searchUserTerm, setSearchUserTerm] = useState('');
  const [searchedUsers, setSearchedUsers] = useState<any[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  const [selectedAnimalForApplication, setSelectedAnimalForApplication] = useState<AnimalResult | null>(null);
  const [selectedProcedureIds, setSelectedProcedureIds] = useState<number[]>([]);
  const [selectedVaccineIds, setSelectedVaccineIds] = useState<number[]>([]);

  const isInProgress =
    campaign.status === 'IN_PROGRESS';
  const isFinished = campaign.status === 'FINISHED';
  const requiresAnimal = campaign.campaign_type ? campaign.campaign_type.requires_animal : true;
  const attentionLabel = (campaign.procedure_types && campaign.procedure_types.length > 0)
    ? 'procedimientos'
    : 'vacunas';

  const loadParticipants = useCallback(() => {
    if (isFinished) {
      api
        .get<CampaignReport>(
          `/reports/campaigns/${campaign.id}/detailed-report`
        )
        .then((res) => setReport(res.data))
        .catch(console.error);
      return;
    }

    api
      .get<Participant[]>(
        `/campaigns/${campaign.id}/participants`
      )
      .then((res) => setParticipants(res.data))
      .catch(console.error);
  }, [campaign.id, isFinished]);

  useEffect(() => {
    loadParticipants();
  }, [loadParticipants]);

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (!searchUserTerm.trim()) {
        setSearchedUsers([]);
        return;
      }
      setLoadingUsers(true);
      try {
        const res = await api.get('/users', {
          params: { search: searchUserTerm, role: 'CITIZEN' }
        });
        setSearchedUsers(Array.isArray(res.data) ? res.data : res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingUsers(false);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [searchUserTerm]);

  const hasUserAttended = (userId: number) => {
    return participants.some(p => p.user_id === userId && p.attended);
  };

  const markUserAttendance = async (userId: number, attended: boolean) => {
    if (applying) return;
    setApplying(userId);

    try {
      // First, ensure the user is registered as a participant (walk-in logic)
      let participant = participants.find(p => p.user_id === userId);
      
      if (!participant) {
        // Register walk-in
        const res = await api.post(`/campaigns/${campaign.id}/register-participant`, {
          user_id: userId,
          animal_id: null
        });
        participant = res.data;
      }

      // Mark attendance
      await api.patch(`/campaigns/${campaign.id}/participants/attendance`, {
        participant_id: participant!.id,
        attended: attended
      });

      loadParticipants();
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.message || 'Error al marcar asistencia.');
    } finally {
      setApplying(null);
    }
  };

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (!searchTerm.trim()) {
        setAnimals([]);
        return;
      }
      setLoading(true);
      try {
        const res = await api.get<AnimalResult[] | { data: AnimalResult[] }>('/animals', {
          params: { search: searchTerm },
        });
        setAnimals(Array.isArray(res.data) ? res.data : res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const handleOpenApplicationModal = (animal: AnimalResult) => {
    setSelectedAnimalForApplication(animal);
    setSelectedProcedureIds(campaign.procedure_types?.map(p => p.id) || []);
    setSelectedVaccineIds(campaign.vaccine_catalogs?.map(v => v.id) || []);
  };

  const applyVaccine = async () => {
    if (!selectedAnimalForApplication) return;
    setApplying(selectedAnimalForApplication.id);

    try {
      const response = await api.post<{
        message?: string;
      }>(
        `/campaigns/${campaign.id}/apply-vaccine`,
        {
          animal_id: selectedAnimalForApplication.id,
          procedure_ids: selectedProcedureIds,
          vaccine_ids: selectedVaccineIds,
        }
      );

      alert(
        response.data.message ||
          'Atencion registrada correctamente. Se actualizo el historial clinico.'
      );
      loadParticipants();
      onVaccineApplied();
      setSelectedAnimalForApplication(null);
    } catch (err) {
      const apiError = err as ApiError;
      alert(
        apiError.response?.data?.error ||
          apiError.response?.data?.message ||
          'Error al aplicar atencion.'
      );
    } finally {
      setApplying(null);
    }
  };

  const hasBeenVaccinated = (animalId: number) =>
    participants.some(
      (participant) =>
        participant.animal_id === animalId &&
        participant.attended
    );

  const attendedParticipants = participants.filter(
    (participant) => participant.attended
  );

  return createPortal(
    <div className="fixed inset-0 z-[10050] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white rounded-[32px] shadow-2xl w-full max-w-5xl h-[88vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-300">
        <div className="relative overflow-hidden bg-gradient-to-br from-[#3484A5] via-[#2C7290] to-[#21586E] text-white p-6">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/20 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full blur-2xl -translate-x-1/2 translate-y-1/2" />
          </div>

          <div className="relative flex items-center justify-between gap-5">
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-14 h-14 bg-white/15 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/20 shadow-lg shrink-0">
                {isInProgress ? (
                  <Syringe size={26} />
                ) : (
                  <ClipboardList size={26} />
                )}
              </div>

              <div className="min-w-0">
                <p className="text-xs font-black uppercase tracking-[0.22em] text-white/70">
                  {isInProgress
                    ? 'Sala activa'
                    : isFinished
                      ? 'Reporte final'
                      : 'Participantes'}
                </p>

                <h2 className="mt-1 text-xl sm:text-2xl font-black tracking-tight truncate">
                  {isInProgress
                    ? 'Sala de Atencion Veterinaria'
                    : isFinished
                      ? 'Reporte de Participación'
                      : 'Lista de Inscritos'}
                </h2>

                {activeCampaigns && activeCampaigns.length > 1 && isInProgress ? (
                  <select
                    className="mt-1 bg-white/10 text-white border border-white/30 rounded-lg px-2 py-1 text-sm font-medium outline-none focus:bg-[#3484A5] transition-colors max-w-full"
                    value={campaign.id}
                    onChange={(e) => {
                      const selected = activeCampaigns.find(c => c.id === Number(e.target.value));
                      if (selected && onChangeCampaign) {
                        onChangeCampaign(selected);
                      }
                    }}
                  >
                    {activeCampaigns.map(c => (
                      <option key={c.id} value={c.id} className="text-slate-800">
                        {c.title}
                      </option>
                    ))}
                  </select>
                ) : (
                  <p className="text-sm text-white/80 font-medium truncate mt-1">
                    {campaign.title}
                  </p>
                )}
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2.5 hover:bg-white/10 rounded-2xl transition-colors shrink-0"
            >
              <X size={24} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-hidden flex flex-col bg-transparent">
          {isInProgress && requiresAnimal ? (
            <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
              <div className="flex-1 flex flex-col border-r border-white/60 min-w-0">
                <div className="p-5 border-b border-white/60 bg-white/80 backdrop-blur-xl">
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div>
                      <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">
                        Buscar Paciente
                      </h3>
                      <p className="text-xs text-slate-500 font-medium mt-1">
                        DNI del dueno o nombre de la mascota.
                      </p>
                    </div>

                    <div className="hidden sm:flex items-center gap-2 text-xs font-bold text-[#3484A5] bg-[#3484A5]/10 px-3 py-2 rounded-xl">
                      <Calendar size={14} />
                      En progreso
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                      <Search
                        size={17}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) =>
                          setSearchTerm(e.target.value)
                        }
                        className={`${fieldClass} pl-11`}
                        placeholder="DNI o nombre de mascota..."
                      />
                      {loading && (
                        <div className="absolute right-4 top-1/2 -translate-y-1/2">
                          <div className="w-4 h-4 border-2 border-[#3484A5] border-t-transparent rounded-full animate-spin" />
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-5">
                  {animals.length > 0 ? (
                    <div className="space-y-3">
                      {animals.map((animal) => {
                        const vaccinated =
                          hasBeenVaccinated(animal.id);
                        const photoUrl =
                          getAnimalPhoto(animal);

                        return (
                          <div
                            key={animal.id}
                            className="bg-white/85 backdrop-blur-xl border border-white/70 p-4 rounded-2xl shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-12 h-12 rounded-2xl bg-[#3484A5]/10 flex items-center justify-center shrink-0 border border-[#3484A5]/10 overflow-hidden">
                                {photoUrl ? (
                                  <img
                                    src={photoUrl}
                                    className="w-full h-full object-cover"
                                    alt={animal.name}
                                  />
                                ) : (
                                  <PawPrint
                                    size={20}
                                    className="text-[#3484A5]"
                                  />
                                )}
                              </div>

                              <div className="min-w-0">
                                <h4 className="font-black text-slate-800 text-sm truncate">
                                  {animal.name}
                                </h4>
                                <p className="text-xs text-slate-500 truncate flex items-center gap-1 mt-1">
                                  <User size={12} />
                                  {animal.owner?.first_name}{' '}
                                  {animal.owner?.last_name}
                                  {animal.owner?.identity_document ||
                                  animal.owner?.dni
                                    ? ` · DNI: ${
                                        animal.owner
                                          ?.identity_document ||
                                        animal.owner?.dni
                                      }`
                                    : ''}
                                </p>
                              </div>
                            </div>

                            <div className="shrink-0">
                              {vaccinated ? (
                                <span className="inline-flex items-center gap-2 px-3 py-2 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-xl text-xs font-black">
                                  <CheckCircle size={15} />
                                  Atendido
                                </span>
                              ) : (
                                <button
                                  onClick={() =>
                                    handleOpenApplicationModal(animal)
                                  }
                                  disabled={
                                    applying === animal.id
                                  }
                                  className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-black transition-all shadow-sm disabled:opacity-50"
                                >
                                  {applying === animal.id
                                    ? 'Aplicando...'
                                    : (campaign.procedure_types && campaign.procedure_types.length > 0)
                                      ? 'Aplicar Procedimientos'
                                      : 'Aplicar Vacunas'}
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="h-full min-h-[320px] flex flex-col items-center justify-center text-center px-4">
                      <div className="w-16 h-16 bg-white border border-slate-200 rounded-2xl flex items-center justify-center mb-4 shadow-sm">
                        <Search
                          className="text-[#3484A5]"
                          size={24}
                        />
                      </div>
                      <h4 className="font-black text-slate-700 mb-1">
                        Busque un paciente
                      </h4>
                      <p className="text-sm text-slate-500 max-w-xs mx-auto">
                        Ingrese el DNI del propietario o el nombre de la mascota para comenzar la atencion.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : isInProgress && !requiresAnimal ? (
            <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
              <div className="flex-1 flex flex-col border-r border-white/60 min-w-0">
                <div className="p-5 border-b border-white/60 bg-white/80 backdrop-blur-xl">
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div>
                      <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">
                        Buscar Ciudadano
                      </h3>
                      <p className="text-xs text-slate-500 font-medium mt-1">
                        DNI o nombre para registrar asistencia presencial.
                      </p>
                    </div>

                    <div className="hidden sm:flex items-center gap-2 text-xs font-bold text-[#3484A5] bg-[#3484A5]/10 px-3 py-2 rounded-xl">
                      <Calendar size={14} />
                      Asistencia General
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                      <Search
                        size={17}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        type="text"
                        value={searchUserTerm}
                        onChange={(e) =>
                          setSearchUserTerm(e.target.value)
                        }
                        className={`${fieldClass} pl-11`}
                        placeholder="Buscar ciudadano por DNI o nombre..."
                      />
                      {loadingUsers && (
                        <div className="absolute right-4 top-1/2 -translate-y-1/2">
                          <div className="w-4 h-4 border-2 border-[#3484A5] border-t-transparent rounded-full animate-spin" />
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-5">
                  {(() => {
                    const displayUsers = searchUserTerm.trim() 
                      ? searchedUsers 
                      : participants.map(p => ({ ...p.user, id: p.user_id }));
                      
                    return displayUsers.length > 0 ? (
                    <div className="space-y-3">
                      {displayUsers.map((u) => {
                        const attended = hasUserAttended(u.id);

                        return (
                          <div
                            key={u.id}
                            className="bg-white/85 backdrop-blur-xl border border-white/70 p-4 rounded-2xl shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center shrink-0 border border-slate-200 overflow-hidden text-slate-400">
                                <User size={20} />
                              </div>

                              <div className="min-w-0">
                                <h4 className="font-black text-slate-800 text-sm truncate">
                                  {u.first_name} {u.last_name}
                                </h4>
                                <p className="text-xs text-slate-500 truncate mt-1">
                                  {u.identity_document ? `DNI: ${u.identity_document}` : 'Sin DNI'}
                                </p>
                              </div>
                            </div>

                            <div className="shrink-0">
                              {attended ? (
                                <span className="inline-flex items-center gap-2 px-3 py-2 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-xl text-xs font-black">
                                  <CheckCircle size={15} />
                                  Presente
                                </span>
                              ) : (
                                <button
                                  onClick={() => markUserAttendance(u.id, true)}
                                  disabled={applying === u.id}
                                  className="px-4 py-2.5 bg-[#3484A5] hover:bg-[#2C7290] text-white rounded-xl text-xs font-black transition-all shadow-sm shadow-[#3484A5]/20 disabled:opacity-50 flex items-center gap-2"
                                >
                                  {applying === u.id ? 'Marcando...' : (
                                    <>
                                      <CheckCircle size={15} />
                                      Marcar Asistencia
                                    </>
                                  )}
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="h-full min-h-[320px] flex flex-col items-center justify-center text-center px-4">
                      <div className="w-16 h-16 bg-white border border-slate-200 rounded-2xl flex items-center justify-center mb-4 shadow-sm">
                        <Users className="text-slate-300" size={24} />
                      </div>
                      <h4 className="font-black text-slate-700 mb-1">
                        {searchUserTerm.trim() ? 'No se encontraron ciudadanos' : 'Aún no hay pre-inscritos'}
                      </h4>
                      <p className="text-sm text-slate-500 max-w-sm mx-auto">
                        {searchUserTerm.trim() 
                          ? 'Intenta buscar con otro DNI o nombre.' 
                          : 'No hay ciudadanos registrados en esta campaña. Usa el buscador para registrar asistencia presencial (walk-ins).'}
                      </p>
                    </div>
                  ); })()}
                </div>
              </div>

              <div className="w-full md:w-[360px] bg-white/85 backdrop-blur-xl flex flex-col">
                <div className="p-5 border-b border-slate-100 bg-white/80 flex justify-between items-center">
                  <h3 className="font-black text-slate-800 text-sm flex items-center gap-2">
                    <CheckCircle
                      size={17}
                      className="text-emerald-500"
                    />
                    Atendidos Hoy
                  </h3>

                  <span className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-black text-slate-600 shadow-sm">
                    {attendedParticipants.length}
                  </span>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-2">
                  {attendedParticipants.length > 0 ? (
                    attendedParticipants.map(
                      (participant) => (
                        <div
                          key={participant.id}
                          className="p-3 bg-slate-50 border border-slate-100 rounded-2xl flex items-center gap-3"
                        >
                          <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                            <Syringe size={15} />
                          </div>

                          <div className="min-w-0">
                            <h4 className="font-bold text-slate-700 text-xs truncate">
                              {participant.animal?.name ||
                                'Mascota'}
                            </h4>
                            <p className="text-[11px] text-slate-400 truncate">
                              {participant.user?.first_name}{' '}
                              {participant.user?.last_name}
                            </p>
                          </div>
                        </div>
                      )
                    )
                  ) : (
                    <p className="text-xs text-center text-slate-400 py-8 font-medium">
                      Aun no hay atenciones registradas.
                    </p>
                  )}
                </div>
              </div>
            </div>
          ) : isFinished && report ? (
            <div className="flex-1 p-5 sm:p-6 overflow-y-auto">
              <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h3 className="text-lg font-black text-slate-800">
                    Reporte Final de Participación
                  </h3>
                  <p className="text-sm text-slate-500 font-medium">
                    Resumen de inscritos, asistentes y mascotas atendidas.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
                <StatCard
                  label="Pre-Inscritos"
                  value={
                    <>
                      {report.stats.pre_registered_users}
                      {report.stats.capacity ? (
                        <span className="text-sm font-bold text-slate-400 ml-1">
                          / {report.stats.capacity}
                        </span>
                      ) : null}
                    </>
                  }
                  accent="bg-white border-slate-200"
                />
                <StatCard
                  label="Asistencias"
                  value={`${report.stats.pre_registered_attended}/${report.stats.pre_registered_users}`}
                  accent="bg-emerald-50 border-emerald-200"
                />
                <StatCard
                  label="Presencial"
                  value={report.stats.walk_in_users}
                  accent="bg-white border-slate-200"
                />
                <StatCard
                  label="Usuarios"
                  value={
                    report.stats.pre_registered_attended +
                    report.stats.walk_in_users
                  }
                  accent="bg-sky-50 border-sky-200"
                />
                <StatCard
                  label="Mascotas"
                  value={
                    report.stats.total_animals_attended
                  }
                  accent="bg-[#3484A5]/10 border-[#3484A5]/20"
                />
              </div>

              {report.users_breakdown.length > 0 ? (
                <div className="bg-white/85 backdrop-blur-xl border border-white/70 rounded-3xl shadow-sm overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-600">
                      <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-black uppercase text-[10px] tracking-widest">
                        <tr>
                          <th className="px-4 py-3 w-12 text-center">
                            N
                          </th>
                          <th className="px-4 py-3">
                            Ciudadano
                          </th>
                          <th className="px-4 py-3">
                            DNI
                          </th>
                          <th className="px-4 py-3 text-center">
                            Registradas
                          </th>
                          <th className="px-4 py-3 text-center">
                            Atendidas
                          </th>
                          <th className="px-4 py-3 text-right">
                            Estado
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {report.users_breakdown.map(
                          (item, index) => {
                            const hasAttended =
                              item.animals_attended > 0;

                            return (
                              <tr
                                key={item.user_id}
                                className="hover:bg-[#3484A5]/5 transition-colors"
                              >
                                <td className="px-4 py-3 text-center text-slate-400 font-bold text-xs">
                                  {index + 1}
                                </td>
                                <td className="px-4 py-3">
                                  <span className="font-black text-slate-800 uppercase text-xs">
                                    {item.name}
                                  </span>
                                </td>
                                <td className="px-4 py-3 font-medium text-slate-600 text-xs">
                                  {item.identity_document ||
                                    '-'}
                                </td>
                                <td className="px-4 py-3 text-center font-bold text-slate-600">
                                  {item.animals_registered}
                                </td>
                                <td className="px-4 py-3 text-center font-black text-[#3484A5]">
                                  {item.animals_attended}
                                </td>
                                <td className="px-4 py-3 text-right">
                                  {hasAttended ? (
                                    <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-600 px-2.5 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider">
                                      <CheckCircle size={12} />
                                      Asistio
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-500 px-2.5 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider">
                                      Ausente
                                    </span>
                                  )}
                                </td>
                              </tr>
                            );
                          }
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-64 text-slate-500">
                  <div className="w-16 h-16 bg-white border border-slate-200 rounded-2xl flex items-center justify-center mb-4 shadow-sm">
                    <User
                      className="text-slate-300"
                      size={24}
                    />
                  </div>
                  <p className="font-medium">
                    No hubo participación en esta campaña.
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="flex-1 p-5 sm:p-6 overflow-y-auto">
              <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h3 className="text-lg font-black text-slate-800">
                    Personas Pre-Inscritas
                  </h3>
                  <p className="text-sm text-slate-500 font-medium">
                    {participants.length} participantes registrados para esta campaña.
                  </p>
                </div>
              </div>

              {participants.length > 0 ? (
                <div className="bg-white/85 backdrop-blur-xl border border-white/70 rounded-3xl shadow-sm overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-600">
                      <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-black uppercase text-[10px] tracking-widest">
                        <tr>
                          <th className="px-4 py-3 w-12 text-center">
                            N
                          </th>
                          <th className="px-4 py-3">
                            Participante
                          </th>
                          <th className="px-4 py-3 text-center">
                            DNI
                          </th>
                          <th className="px-4 py-3 text-center">
                            Mascotas
                          </th>
                          <th className="px-4 py-3">
                            Asignación
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {participants.map(
                          (participant, index) => (
                            <tr
                              key={participant.id}
                              className="hover:bg-[#3484A5]/5 transition-colors"
                            >
                              <td className="px-4 py-3 text-center text-slate-400 font-bold text-xs">
                                {index + 1}
                              </td>
                              <td className="px-4 py-3">
                                <span className="font-black text-slate-800 uppercase text-xs">
                                  {participant.user?.first_name}{' '}
                                  {participant.user?.last_name}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-center font-medium text-slate-600 text-xs">
                                {participant.user?.identity_document || '-'}
                              </td>
                              <td className="px-4 py-3 text-center font-bold text-[#3484A5]">
                                {participant.user?.animals_count !== undefined
                                  ? participant.user.animals_count
                                  : '-'}
                              </td>
                              <td className="px-4 py-3">
                                {participant.animal ? (
                                  <span className="inline-flex items-center gap-1.5 bg-[#3484A5]/10 text-[#3484A5] px-2.5 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider">
                                    <PawPrint size={12} />
                                    {participant.animal.name}
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1.5 bg-slate-100 text-slate-500 px-2.5 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider">
                                    <MapPin size={12} />
                                    Asistencia general
                                  </span>
                                )}
                              </td>
                            </tr>
                          )
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-64 text-slate-500">
                  <div className="w-16 h-16 bg-white border border-slate-200 rounded-2xl flex items-center justify-center mb-4 shadow-sm">
                    <User
                      className="text-slate-300"
                      size={24}
                    />
                  </div>
                  <p className="font-medium">
                    Aun no hay personas inscritas.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {selectedAnimalForApplication && (
        <div className="fixed inset-0 z-[10060] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-[24px] shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-300">
            <div className="p-6 border-b border-slate-100">
              <h3 className="text-xl font-black text-slate-800">
                Registrar Atención
              </h3>
              <p className="text-sm text-slate-500 mt-1">
                Paciente: <span className="font-bold text-slate-700">{selectedAnimalForApplication.name}</span>
              </p>
            </div>
            
            <div className="p-6 bg-slate-50/50 max-h-[50vh] overflow-y-auto">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                Seleccione lo que aplicará
              </p>
              
              {campaign.procedure_types && campaign.procedure_types.length > 0 && (
                <div className="space-y-2 mb-4">
                  <h4 className="text-sm font-black text-slate-700 flex items-center gap-2">
                    <Syringe size={16} className="text-[#3484A5]" />
                    Procedimientos
                  </h4>
                  {campaign.procedure_types.map((proc) => (
                    <label key={proc.id} className="flex items-center gap-3 p-3 bg-white border border-slate-200 rounded-xl cursor-pointer hover:border-[#3484A5] transition-colors">
                      <input 
                        type="checkbox"
                        checked={selectedProcedureIds.includes(proc.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedProcedureIds([...selectedProcedureIds, proc.id]);
                          } else {
                            setSelectedProcedureIds(selectedProcedureIds.filter(id => id !== proc.id));
                          }
                        }}
                        className="w-5 h-5 rounded border-slate-300 text-[#3484A5] focus:ring-[#3484A5]"
                      />
                      <span className="text-sm font-medium text-slate-700">{proc.name}</span>
                    </label>
                  ))}
                </div>
              )}

              {campaign.vaccine_catalogs && campaign.vaccine_catalogs.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-sm font-black text-slate-700 flex items-center gap-2">
                    <Syringe size={16} className="text-[#3484A5]" />
                    Vacunas
                  </h4>
                  {campaign.vaccine_catalogs.map((vacc) => (
                    <label key={vacc.id} className="flex items-center gap-3 p-3 bg-white border border-slate-200 rounded-xl cursor-pointer hover:border-[#3484A5] transition-colors">
                      <input 
                        type="checkbox"
                        checked={selectedVaccineIds.includes(vacc.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedVaccineIds([...selectedVaccineIds, vacc.id]);
                          } else {
                            setSelectedVaccineIds(selectedVaccineIds.filter(id => id !== vacc.id));
                          }
                        }}
                        className="w-5 h-5 rounded border-slate-300 text-[#3484A5] focus:ring-[#3484A5]"
                      />
                      <span className="text-sm font-medium text-slate-700">{vacc.name}</span>
                    </label>
                  ))}
                </div>
              )}
              
              {(!campaign.procedure_types?.length && !campaign.vaccine_catalogs?.length) && (
                <p className="text-sm text-slate-500 italic">Esta campaña no tiene procedimientos ni vacunas configurados. Solo se registrará la asistencia.</p>
              )}
            </div>

            <div className="p-6 border-t border-slate-100 flex justify-end gap-3 bg-white">
              <button
                onClick={() => setSelectedAnimalForApplication(null)}
                className="px-5 py-2.5 rounded-xl text-slate-600 font-bold text-sm hover:bg-slate-100 transition-colors"
                disabled={applying !== null}
              >
                Cancelar
              </button>
              <button
                onClick={applyVaccine}
                disabled={applying !== null}
                className="px-5 py-2.5 rounded-xl bg-[#3484A5] text-white font-bold text-sm hover:bg-[#2C7290] transition-colors shadow-lg shadow-[#3484A5]/20 disabled:opacity-50"
              >
                {applying !== null ? 'Aplicando...' : 'Confirmar y Aplicar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>,
    document.body
  );
}

