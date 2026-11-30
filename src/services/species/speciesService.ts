import type { IBreed, ISpecies } from "./ISpecies";
import { apiFetch } from "../apiClient";
import { DEFAULT_QUERY, toQueryString, type IPaginatedResponse, type PageQuery } from "../IPaginated";

const SPECIES_PAGE_SIZE = 50;

export const handleGetSpeciesPage = async (query: PageQuery): Promise<IPaginatedResponse<ISpecies>> => {
    const response = await apiFetch(`/Species?${toQueryString(query)}`);

    return response.json();
};

export const handleGetAllSpecies = async (): Promise<ISpecies[]> => {
    const species: ISpecies[] = [];

    for (let pageIndex = 1; ; pageIndex++) {
        const page = await handleGetSpeciesPage({ ...DEFAULT_QUERY, pageIndex, pageSize: SPECIES_PAGE_SIZE });
        species.push(...page.items);
        if (!page.hasNextPage) return species;
    }
};

export const handleAddSpecies = async (name: string): Promise<ISpecies> => {
    const response = await apiFetch('/Species', {
        method: 'POST',
        body: JSON.stringify({ name })
    });

    return response.json();
};

export const handleUpdateSpecies = async (id: number, name: string): Promise<ISpecies> => {
    const response = await apiFetch(`/Species/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ name })
    });

    return response.json();
};

export const handleDeleteSpecies = async (id: number): Promise<void> => {
    await apiFetch(`/Species/${id}`, { method: 'DELETE' });
};

export const handleGetBreedsBySpecies = async (speciesId: number): Promise<IBreed[]> => {
    const response = await apiFetch(`/Breed/species/${speciesId}`);

    return response.json();
};

export const handleAddBreed = async (name: string, speciesId: number): Promise<IBreed> => {
    const response = await apiFetch('/Breed', {
        method: 'POST',
        body: JSON.stringify({ name, speciesId })
    });

    return response.json();
};

export const handleUpdateBreed = async (id: number, name: string): Promise<IBreed> => {
    const response = await apiFetch(`/Breed/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ name })
    });

    return response.json();
};

export const handleDeleteBreed = async (id: number): Promise<void> => {
    await apiFetch(`/Breed/${id}`, { method: 'DELETE' });
};
