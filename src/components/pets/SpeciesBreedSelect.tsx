import { useEffect, useId, useState } from 'react';
import { handleGetAllSpecies, handleGetBreedsBySpecies } from '../../services/species/speciesService';
import type { IBreed, ISpecies } from '../../services/species/ISpecies';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Spinner } from '@/components/ui/spinner';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface SpeciesBreedSelectProps {
  speciesId: string;
  breedId: string;
  onSpeciesChange: (speciesId: string) => void;
  onBreedChange: (breedId: string) => void;
  speciesError?: string;
  breedError?: string;
  disabled?: boolean;
}

export function SpeciesBreedSelect({
  speciesId,
  breedId,
  onSpeciesChange,
  onBreedChange,
  speciesError,
  breedError,
  disabled = false,
}: SpeciesBreedSelectProps) {
  const speciesFieldId = useId();
  const breedFieldId = useId();
  const [species, setSpecies] = useState<ISpecies[] | null>(null);
  const [speciesFailed, setSpeciesFailed] = useState(false);
  const [loaded, setLoaded] = useState<{ speciesId: string; breeds: IBreed[] | null } | null>(null);
  const current = loaded?.speciesId === speciesId ? loaded : null;
  const isLoadingSpecies = !species && !speciesFailed;
  const isLoadingBreeds = Boolean(speciesId) && !current;
  const speciesMessage = speciesError || (speciesFailed ? 'No se pudieron cargar las especies.' : '');
  const breedMessage = breedError || (current && !current.breeds ? 'No se pudieron cargar las razas.' : '');

  useEffect(() => {
    let active = true;
    handleGetAllSpecies()
      .then((response) => active && setSpecies(response.toSorted((a, b) => a.name.localeCompare(b.name))))
      .catch(() => active && setSpeciesFailed(true));
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!speciesId) return;
    let active = true;
    handleGetBreedsBySpecies(Number(speciesId))
      .then((response) => active && setLoaded({ speciesId, breeds: response.toSorted((a, b) => a.name.localeCompare(b.name)) }))
      .catch(() => active && setLoaded({ speciesId, breeds: null }));
    return () => {
      active = false;
    };
  }, [speciesId]);

  return (
    <>
      <Field data-invalid={Boolean(speciesMessage)}>
        <FieldLabel htmlFor={speciesFieldId}>Especie</FieldLabel>
        <Select value={speciesId} onValueChange={onSpeciesChange} disabled={disabled || isLoadingSpecies}>
          <SelectTrigger id={speciesFieldId} size="form" className="bg-white" aria-invalid={Boolean(speciesMessage)}>
            {isLoadingSpecies ? (
              <span className="flex items-center gap-2">
                <Spinner /> Cargando especies...
              </span>
            ) : (
              <SelectValue placeholder="Elegí una especie" />
            )}
          </SelectTrigger>
          <SelectContent>
            {species?.map((item) => (
              <SelectItem key={item.id} value={String(item.id)}>
                {item.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {speciesMessage && <FieldError>{speciesMessage}</FieldError>}
      </Field>

      <Field data-invalid={Boolean(breedMessage)}>
        <FieldLabel htmlFor={breedFieldId}>Raza</FieldLabel>
        <Select value={breedId} onValueChange={onBreedChange} disabled={disabled || !current?.breeds}>
          <SelectTrigger id={breedFieldId} size="form" className="bg-white" aria-invalid={Boolean(breedMessage)}>
            {isLoadingBreeds ? (
              <span className="flex items-center gap-2">
                <Spinner /> Cargando razas...
              </span>
            ) : (
              <SelectValue placeholder={speciesId ? 'Elegí una raza' : 'Primero elegí la especie'} />
            )}
          </SelectTrigger>
          <SelectContent>
            {current?.breeds?.map((item) => (
              <SelectItem key={item.id} value={String(item.id)}>
                {item.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {breedMessage && <FieldError>{breedMessage}</FieldError>}
      </Field>
    </>
  );
}
