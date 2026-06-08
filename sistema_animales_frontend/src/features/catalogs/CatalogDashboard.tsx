import { useState, useEffect } from 'react';
import { Tabs } from '../../shared/components/Tabs';
import { catalogService } from './services';
import type { Species, Breed } from './types';
import Modal from '../../shared/components/Modal';
import { Plus, Edit, Database, PawPrint, Megaphone, Trash2 } from 'lucide-react';
import type { CampaignType } from './types';
import PasswordConfirmModal from '../../shared/components/PasswordConfirmModal';
import { useAuth } from '../../context/AuthContext';
import PageHeaderCard from '../../shared/components/PageHeaderCard';

function SpeciesManager() {
  const [species, setSpecies] = useState<Species[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSpecies, setEditingSpecies] = useState<Species | null>(null);
  const [formData, setFormData] = useState({ name: '' });
  const { hasRole } = useAuth();
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [speciesToDelete, setSpeciesToDelete] = useState<Species | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadSpecies = async () => {
    try {
      const res = await catalogService.getSpecies();
      setSpecies(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (password: string) => {
    if (!speciesToDelete) return;
    setDeleting(true);
    try {
      await catalogService.deleteSpecies(speciesToDelete.id, password);
      setDeleteModalOpen(false);
      setSpeciesToDelete(null);
      loadSpecies();
    } catch (e: any) {
      alert(e.response?.data?.message || 'Error eliminando la especie.');
    } finally {
      setDeleting(false);
    }
  };

  useEffect(() => {
    loadSpecies();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingSpecies) {
        await catalogService.updateSpecies(editingSpecies.id, formData);
      } else {
        await catalogService.createSpecies(formData);
      }
      setModalOpen(false);
      loadSpecies();
    } catch (error) {
      console.error(error);
      alert('Error guardando la especie. Verifica que el nombre no esté duplicado.');
    }
  };

  const openModal = (s?: Species) => {
    if (s) {
      setEditingSpecies(s);
      setFormData({ name: s.name });
    } else {
      setEditingSpecies(null);
      setFormData({ name: '' });
    }
    setModalOpen(true);
  };

  if (loading) return <div className="p-8 text-center text-slate-500">Cargando especies...</div>;

  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold text-slate-800">Especies</h3>
        {(hasRole('ADMIN') || hasRole('COORDINATOR')) && (
          <button onClick={() => openModal()} className="bg-[var(--moss-dark)] text-white px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-[var(--moss-light)] transition">
            <Plus size={16} /> Nueva Especie
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {species.map(s => (
          <div key={s.id} className="p-4 border border-slate-200 rounded-2xl flex justify-between items-center bg-slate-50">
            <span className="font-semibold text-slate-700">{s.name}</span>
            <div className="flex gap-2 shrink-0">
              {(hasRole('ADMIN') || hasRole('COORDINATOR')) && (
                <button onClick={() => openModal(s)} className="text-slate-400 hover:text-[var(--moss-dark)] transition">
                  <Edit size={16} />
                </button>
              )}
              {hasRole('ADMIN') && (
                <button 
                  onClick={() => { setSpeciesToDelete(s); setDeleteModalOpen(true); }} 
                  className="text-slate-400 hover:text-red-500 transition"
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingSpecies ? "Editar Especie" : "Nueva Especie"}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Nombre de la Especie</label>
              <input 
                autoFocus
                required
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-[var(--moss-dark)]"
                value={formData.name}
                onChange={e => setFormData({ name: e.target.value })}
                placeholder="Ej: Aves"
              />
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-slate-500 hover:bg-slate-100 rounded-xl transition">Cancelar</button>
              <button type="submit" className="px-6 py-2 bg-[var(--moss-dark)] text-white rounded-xl hover:bg-[var(--moss-light)] transition">Guardar</button>
            </div>
          </form>
        </Modal>
      )}

      <PasswordConfirmModal
        isOpen={deleteModalOpen}
        onClose={() => { setDeleteModalOpen(false); setSpeciesToDelete(null); }}
        onConfirm={handleDelete}
        isLoading={deleting}
        title="Eliminar Especie"
        description={`¿Estás seguro que deseas eliminar la especie "${speciesToDelete?.name}"? Esta acción no se puede deshacer.`}
      />
    </div>
  );
}

function BreedsManager() {
  const [species, setSpecies] = useState<Species[]>([]);
  const [selectedSpeciesId, setSelectedSpeciesId] = useState<number | ''>('');
  const [breeds, setBreeds] = useState<Breed[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBreed, setEditingBreed] = useState<Breed | null>(null);
  const [formData, setFormData] = useState({ name: '', species_id: 0 });
  const { hasRole } = useAuth();
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [breedToDelete, setBreedToDelete] = useState<Breed | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    catalogService.getSpecies().then(res => {
      setSpecies(res.data);
      if (res.data.length > 0) {
        setSelectedSpeciesId(res.data[0].id);
      }
    });
  }, []);

  const loadBreeds = async (speciesId: number) => {
    setLoading(true);
    try {
      const res = await catalogService.getBreedsBySpecies(speciesId);
      setBreeds(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedSpeciesId) {
      loadBreeds(Number(selectedSpeciesId));
    } else {
      setBreeds([]);
    }
  }, [selectedSpeciesId]);

  const handleDelete = async (password: string) => {
    if (!breedToDelete) return;
    setDeleting(true);
    try {
      await catalogService.deleteBreed(breedToDelete.id, password);
      setDeleteModalOpen(false);
      setBreedToDelete(null);
      loadBreeds(Number(selectedSpeciesId));
    } catch (e: any) {
      alert(e.response?.data?.message || 'Error eliminando la raza.');
    } finally {
      setDeleting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingBreed) {
        await catalogService.updateBreed(editingBreed.id, { name: formData.name });
      } else {
        await catalogService.createBreed({ name: formData.name, species_id: Number(selectedSpeciesId) });
      }
      setModalOpen(false);
      loadBreeds(Number(selectedSpeciesId));
    } catch (error) {
      console.error(error);
      alert('Error guardando la raza.');
    }
  };

  const openModal = (b?: Breed) => {
    if (b) {
      setEditingBreed(b);
      setFormData({ name: b.name, species_id: b.species_id });
    } else {
      setEditingBreed(null);
      setFormData({ name: '', species_id: Number(selectedSpeciesId) });
    }
    setModalOpen(true);
  };

  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <h3 className="text-xl font-bold text-slate-800">Razas por Especie</h3>
        
        <div className="flex gap-4 w-full md:w-auto">
          <select 
            className="rounded-xl border border-slate-300 px-4 py-2 outline-none focus:ring-2 focus:ring-[var(--moss-dark)] flex-1 md:w-48 bg-white"
            value={selectedSpeciesId}
            onChange={e => setSelectedSpeciesId(Number(e.target.value))}
          >
            <option value="">Seleccione especie...</option>
            {species.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>

          {(hasRole('ADMIN') || hasRole('COORDINATOR')) && (
            <button 
              disabled={!selectedSpeciesId}
              onClick={() => openModal()} 
              className="bg-[var(--moss-dark)] text-white px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-[var(--moss-light)] transition disabled:opacity-50"
            >
              <Plus size={16} /> Nueva Raza
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-8 text-slate-500">Cargando razas...</div>
      ) : breeds.length === 0 ? (
        <div className="text-center py-8 text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-300">
          No hay razas registradas para esta especie.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {breeds.map(b => (
            <div key={b.id} className="p-4 border border-slate-200 rounded-2xl flex justify-between items-center bg-slate-50">
              <span className="font-medium text-slate-700 truncate mr-2" title={b.name}>{b.name}</span>
              <div className="flex gap-2 shrink-0">
                {(hasRole('ADMIN') || hasRole('COORDINATOR')) && (
                  <button onClick={() => openModal(b)} className="text-slate-400 hover:text-[var(--moss-dark)] transition">
                    <Edit size={16} />
                  </button>
                )}
                {hasRole('ADMIN') && (
                  <button 
                    onClick={() => { setBreedToDelete(b); setDeleteModalOpen(true); }} 
                    className="text-slate-400 hover:text-red-500 transition"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingBreed ? "Editar Raza" : "Nueva Raza"}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Nombre de la Raza</label>
              <input 
                autoFocus
                required
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-[var(--moss-dark)]"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                placeholder="Ej: Golden Retriever"
              />
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-slate-500 hover:bg-slate-100 rounded-xl transition">Cancelar</button>
              <button type="submit" className="px-6 py-2 bg-[var(--moss-dark)] text-white rounded-xl hover:bg-[var(--moss-light)] transition">Guardar</button>
            </div>
          </form>
        </Modal>
      )}

      <PasswordConfirmModal
        isOpen={deleteModalOpen}
        onClose={() => { setDeleteModalOpen(false); setBreedToDelete(null); }}
        onConfirm={handleDelete}
        isLoading={deleting}
        title="Eliminar Raza"
        description={`¿Estás seguro que deseas eliminar la raza "${breedToDelete?.name}"? Esta acción no se puede deshacer.`}
      />
    </div>
  );
}

function CampaignTypesManager() {
  const [types, setTypes] = useState<CampaignType[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', description: '' });
  const [editingType, setEditingType] = useState<CampaignType | null>(null);
  const { hasRole } = useAuth();
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [typeToDelete, setTypeToDelete] = useState<CampaignType | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadTypes = async () => {
    try {
      const res = await catalogService.getCampaignTypes();
      setTypes(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (password: string) => {
    if (!typeToDelete) return;
    setDeleting(true);
    try {
      await catalogService.deleteCampaignType(typeToDelete.id, password);
      setDeleteModalOpen(false);
      setTypeToDelete(null);
      loadTypes();
    } catch (e: any) {
      alert(e.response?.data?.message || 'Error eliminando tipo de campaña.');
    } finally {
      setDeleting(false);
    }
  };

  useEffect(() => {
    loadTypes();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingType) {
        await catalogService.updateCampaignType(editingType.id, formData);
      } else {
        await catalogService.createCampaignType(formData);
      }
      setModalOpen(false);
      setEditingType(null);
      setFormData({ name: '', description: '' });
      loadTypes();
    } catch (error) {
      console.error(error);
      alert('Error guardando el tipo de campaña. Verifica que el nombre no esté duplicado.');
    }
  };

  const openModal = (t?: CampaignType) => {
    if (t) {
      setEditingType(t);
      setFormData({ name: t.name, description: t.description || '' });
    } else {
      setEditingType(null);
      setFormData({ name: '', description: '' });
    }
    setModalOpen(true);
  };

  if (loading) return <div className="p-8 text-center text-slate-500">Cargando tipos de campaña...</div>;

  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold text-slate-800">Tipos de Campaña</h3>
        {(hasRole('ADMIN') || hasRole('COORDINATOR')) && (
          <button onClick={() => openModal()} className="bg-[var(--moss-dark)] text-white px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-[var(--moss-light)] transition">
            <Plus size={16} /> Nuevo Tipo
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {types.map(t => (
          <div key={t.id} className="p-4 border border-slate-200 rounded-2xl flex justify-between bg-slate-50">
            <div className="flex flex-col pr-2">
              <span className="font-semibold text-slate-700">{t.name}</span>
              {t.description && <span className="text-xs text-slate-500 mt-1">{t.description}</span>}
            </div>
            <div className="flex flex-col gap-2 shrink-0">
              {(hasRole('ADMIN') || hasRole('COORDINATOR')) && (
                <button onClick={() => openModal(t)} className="text-slate-400 hover:text-[var(--moss-dark)] transition">
                  <Edit size={16} />
                </button>
              )}
              {hasRole('ADMIN') && (
                <button 
                  onClick={() => { setTypeToDelete(t); setDeleteModalOpen(true); }} 
                  className="text-slate-400 hover:text-red-500 transition"
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingType ? "Editar Tipo" : "Nuevo Tipo"}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Nombre</label>
              <input 
                autoFocus
                required
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-[var(--moss-dark)]"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                placeholder="Ej: Esterilización Masiva"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Descripción</label>
              <textarea 
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-[var(--moss-dark)] resize-none"
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
                placeholder="Opcional..."
                rows={2}
              />
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-slate-500 hover:bg-slate-100 rounded-xl transition">Cancelar</button>
              <button type="submit" className="px-6 py-2 bg-[var(--moss-dark)] text-white rounded-xl hover:bg-[var(--moss-light)] transition">Guardar</button>
            </div>
          </form>
        </Modal>
      )}

      <PasswordConfirmModal
        isOpen={deleteModalOpen}
        onClose={() => { setDeleteModalOpen(false); setTypeToDelete(null); }}
        onConfirm={handleDelete}
        isLoading={deleting}
        title="Eliminar Tipo de Campaña"
        description={`¿Estás seguro que deseas eliminar el tipo "${typeToDelete?.name}"? Esta acción no se puede deshacer.`}
      />
    </div>
  );
}

export default function CatalogDashboard() {
  const tabs = [
    {
      label: <><Database size={18} /> Especies</>,
      content: <SpeciesManager />
    },
    {
      label: <><PawPrint size={18} /> Razas</>,
      content: <BreedsManager />
    },
    {
      label: <><Megaphone size={18} /> Tipos de Campaña</>,
      content: <CampaignTypesManager />
    }
  ];

  return (
    <div className="relative min-h-screen bg-transparent p-3 sm:p-5">
      {/* Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#3484A5]/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-sky-200/20 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto">
        <PageHeaderCard
          title="Catálogos y Tipos"
          subtitle="Gestiona las listas desplegables del sistema (especies, razas, tipos de campaña)."
          icon={Database}
        />
        <Tabs tabs={tabs} />
      </div>
    </div>
  );
}
