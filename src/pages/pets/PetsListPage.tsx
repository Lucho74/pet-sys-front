import { useEffect, useState } from 'react';
import { PawPrint, Plus } from 'lucide-react';
import { toast } from 'react-toastify';
import { DEFAULT_QUERY, EMPTY_PAGINATION, type Pagination } from '../../services/IPaginated';
import type { PetQuery } from '../../services/pets/IPet';
import type { IBreed, ISpecies } from '../../services/species/ISpecies';
import { ScreenShell } from '../../components/layout/ScreenShell';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { CREATE_BUTTON_CLASSES, CREATE_BAR_CLASSES } from '../../components/common/listStyles';
import { ListState } from '../../components/common/ListState';
import { PetTable } from '../../components/pets/PetTable';
import { handleGetPetsPage, handleReactivatePet, handleSuspendPet } from '../../services/pets/petService';
import { handleGetAllSpecies, handleGetBreedsBySpecies } from '../../services/species/speciesService';
import { toPet, type Pet } from '../../components/pets/petTypes';
import { errorMessage } from '../../utils/errors';

const CREATE_TO = '/pets/new';
const CREATE_LABEL = 'Nueva mascota';

export function PetsListPage() {
  const [pets, setPets] = useState<Pet[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState<PetQuery>(DEFAULT_QUERY);
  const [pagination, setPagination] = useState<Pagination>(EMPTY_PAGINATION);
  const [species, setSpecies] = useState<ISpecies[] | null>(null);
  const [loaded, setLoaded] = useState<{ speciesId: number; breeds: IBreed[] } | null>(null);
  const breeds = loaded && loaded.speciesId === query.speciesId ? loaded.breeds : null;

  useEffect(() => {
    let active = true;
    handleGetAllSpecies()
      .then((response) => active && setSpecies(response.toSorted((a, b) => a.name.localeCompare(b.name))))
      .catch(() => {
        if (!active) return;
        setSpecies([]);
        toast.error('No se pudieron cargar las especies.');
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const speciesId = query.speciesId;
    if (!speciesId) return;
    let active = true;
    handleGetBreedsBySpecies(speciesId)
      .then((response) => active && setLoaded({ speciesId, breeds: response.toSorted((a, b) => a.name.localeCompare(b.name)) }))
      .catch(() => {
        if (!active) return;
        setLoaded({ speciesId, breeds: [] });
        toast.error('No se pudieron cargar las razas.');
      });
    return () => {
      active = false;
    };
  }, [query.speciesId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      handleGetPetsPage(query)
        .then((response) => {
          const lastPage = Math.max(response.totalPages, 1);
          if (query.pageIndex > lastPage) {
            setQuery({ ...query, pageIndex: lastPage });
            return;
          }

          setPagination(response);
          setPets(response.items.map(toPet));
        })
        .catch(() => {
          setError('No se pudo cargar la lista de mascotas. Intenta nuevamente.');
          toast.error('No se pudo cargar la lista de mascotas.');
        })
        .finally(() => setIsLoading(false));
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const changeSuspension = async (id: number, isSuspended: boolean) => {
    try {
      if (isSuspended) await handleSuspendPet(id);
      else await handleReactivatePet(id);

      setPets((current) => current.map((pet) => pet.id === id ? { ...pet, isSuspended } : pet));
      setQuery((current) => current.includeSuspended ? current : { ...current });
      toast.success(isSuspended ? 'Mascota suspendida correctamente.' : 'Mascota reactivada correctamente.');
    } catch (error) {
      toast.error(errorMessage(error, isSuspended ? 'No se pudo suspender la mascota.' : 'No se pudo reactivar la mascota.'));
    }
  };

  const visiblePets = query.includeSuspended ? pets : pets.filter((pet) => !pet.isSuspended);

  return (
    <ScreenShell
      title="Mascotas"
      icon={PawPrint}
      homeTo="/"
      action={
        <Button asChild size="lg" className={CREATE_BUTTON_CLASSES}>
          <Link to={CREATE_TO}>
            <Plus /> {CREATE_LABEL}
          </Link>
        </Button>
      }
    >
      <div className="flex-1 overflow-auto px-4 pb-[100px] pt-4 lg:px-10 lg:pb-12 lg:pt-8">
        {!isLoading && !error ? (
          <PetTable
            pets={visiblePets}
            species={species}
            breeds={breeds}
            query={query}
            onQueryChange={setQuery}
            onSuspend={(id) => changeSuspension(id, true)}
            onReactivate={(id) => changeSuspension(id, false)}
            pagination={pagination}
          />
        ) : (
          <ListState
            isLoading={isLoading}
            error={error}
            isEmpty={false}
            loadingLabel="Cargando mascotas..."
            emptyLabel=""
          />
        )}
      </div>

      <div className="absolute inset-x-4 bottom-7 lg:hidden">
        <Button asChild size="lg" className={CREATE_BAR_CLASSES}>
          <Link to={CREATE_TO}>
            <Plus /> {CREATE_LABEL}
          </Link>
        </Button>
      </div>
    </ScreenShell>
  );
}
