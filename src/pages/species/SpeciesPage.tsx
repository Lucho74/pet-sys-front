import { useEffect, useState } from 'react';
import { Tags } from 'lucide-react';
import { toast } from 'react-toastify';
import { ScreenShell } from '../../components/layout/ScreenShell';
import { BreedPanel } from '../../components/species/BreedPanel';
import { CatalogTable } from '../../components/species/CatalogTable';
import type { ISpecies } from '../../services/species/ISpecies';
import { handleAddSpecies, handleDeleteSpecies, handleGetAllSpecies, handleUpdateSpecies } from '../../services/species/speciesService';

export function SpeciesPage() {
  const [species, setSpecies] = useState<ISpecies[] | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [error, setError] = useState('');
  const selected = species?.find((item) => item.id === selectedId);

  useEffect(() => {
    let active = true;
    handleGetAllSpecies()
      .then((items) => active && setSpecies(items))
      .catch(() => active && setError('No se pudieron cargar las especies.'));
    return () => {
      active = false;
    };
  }, []);

  const handleCreate = async (name: string) => {
    const created = await handleAddSpecies(name);
    setSpecies((current) => current && [...current, created]);
    setSelectedId(created.id);
    toast.success('Especie creada con la raza "No especificada".');
  };

  const handleRename = async (id: number, name: string) => {
    const updated = await handleUpdateSpecies(id, name);
    setSpecies((current) => current && current.map((item) => (item.id === id ? updated : item)));
    toast.success('Especie renombrada.');
  };

  const handleDelete = async (id: number) => {
    await handleDeleteSpecies(id);
    setSpecies((current) => current && current.filter((item) => item.id !== id));
    toast.success('Especie borrada.');
  };

  return (
    <ScreenShell title="Especies y razas" icon={Tags} homeTo="/" reserveActionSpace>
      <div className="flex-1 overflow-auto px-4 pb-[100px] pt-4 lg:px-10 lg:pb-12 lg:pt-8">
        <div className="grid gap-8 lg:grid-cols-2">
          <CatalogTable
            title="Especies"
            itemLabel="especie"
            deleteWarning="También se borran sus razas. No se puede si alguna está asignada a una mascota."
            items={species}
            error={error}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onCreate={handleCreate}
            onRename={handleRename}
            onDelete={handleDelete}
          />

          {selected ? (
            <BreedPanel key={selected.id} species={selected} />
          ) : (
            <p className="self-center text-center text-[14px] text-[#526D82]">Elegí una especie para ver sus razas.</p>
          )}
        </div>
      </div>
    </ScreenShell>
  );
}
