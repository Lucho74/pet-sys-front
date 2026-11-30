import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import type { IBreed, ISpecies } from '../../services/species/ISpecies';
import { handleAddBreed, handleDeleteBreed, handleGetBreedsBySpecies, handleUpdateBreed } from '../../services/species/speciesService';
import { CatalogTable } from './CatalogTable';

export function BreedPanel({ species }: { species: ISpecies }) {
  const [breeds, setBreeds] = useState<IBreed[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    handleGetBreedsBySpecies(species.id)
      .then((items) => active && setBreeds(items))
      .catch(() => active && setError('No se pudieron cargar las razas.'));
    return () => {
      active = false;
    };
  }, [species.id]);

  const handleCreate = async (name: string) => {
    const created = await handleAddBreed(name, species.id);
    setBreeds((current) => current && [...current, created]);
    toast.success('Raza creada.');
  };

  const handleRename = async (id: number, name: string) => {
    const updated = await handleUpdateBreed(id, name);
    setBreeds((current) => current && current.map((item) => (item.id === id ? updated : item)));
    toast.success('Raza renombrada.');
  };

  const handleDelete = async (id: number) => {
    await handleDeleteBreed(id);
    setBreeds((current) => current && current.filter((item) => item.id !== id));
    toast.success('Raza borrada.');
  };

  return (
    <CatalogTable
      title={`Razas de ${species.name}`}
      itemLabel="raza"
      deleteWarning="No se puede si está asignada a una mascota o si es la última raza de la especie."
      items={breeds}
      error={error}
      onCreate={handleCreate}
      onRename={handleRename}
      onDelete={handleDelete}
    />
  );
}
