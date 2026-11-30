import type { IBreed, ISpecies } from "./ISpecies";
import { apiFetch } from "../apiClient";
import { DEFAULT_QUERY, toQueryString, type IPaginatedResponse, type PageQuery } from "../IPaginated";

const SPECIES_PAGE_SIZE = 50;
const CACHE_MS = 5 * 60_000;

const cache = new Map<string, { savedAt: number; request: Promise<unknown> }>();

const cached = <T>(key: string, fetchData: () => Promise<T>): Promise<T> => {
    const saved = cache.get(key);
    if (saved && Date.now() - saved.savedAt < CACHE_MS) return saved.request as Promise<T>;

    const request = fetchData().catch((error) => {
        const isStillCached = cache.get(key)?.request === request;
        if (isStillCached) cache.delete(key);
        throw error;
    });
    cache.set(key, { savedAt: Date.now(), request });
    return request;
};

export const handleGetSpeciesPage = async (query: PageQuery): Promise<IPaginatedResponse<ISpecies>> => {
    const response = await apiFetch(`/Species?${toQueryString(query)}`);

    return response.json();
};

export const handleGetAllSpecies = (): Promise<ISpecies[]> => cached('species', async () => {
    const species: ISpecies[] = [];

    for (let pageIndex = 1; ; pageIndex++) {
        const page = await handleGetSpeciesPage({ ...DEFAULT_QUERY, pageIndex, pageSize: SPECIES_PAGE_SIZE });
        species.push(...page.items);
        if (!page.hasNextPage) return species;
    }
});

export const handleAddSpecies = async (name: string): Promise<ISpecies> => {
    const response = await apiFetch('/Species', {
        method: 'POST',
        body: JSON.stringify({ name })
    });

    cache.clear();
    return response.json();
};

export const handleUpdateSpecies = async (id: number, name: string): Promise<ISpecies> => {
    const response = await apiFetch(`/Species/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ name })
    });

    cache.clear();
    return response.json();
};

export const handleDeleteSpecies = async (id: number): Promise<void> => {
    await apiFetch(`/Species/${id}`, { method: 'DELETE' });
    cache.clear();
};

export const handleGetBreedsBySpecies = (speciesId: number): Promise<IBreed[]> => cached(`breeds:${speciesId}`, async () => {
    const response = await apiFetch(`/Breed/species/${speciesId}`);

    return response.json();
});

export const handleAddBreed = async (name: string, speciesId: number): Promise<IBreed> => {
    const response = await apiFetch('/Breed', {
        method: 'POST',
        body: JSON.stringify({ name, speciesId })
    });

    cache.clear();
    return response.json();
};

export const handleUpdateBreed = async (id: number, name: string): Promise<IBreed> => {
    const response = await apiFetch(`/Breed/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ name })
    });

    cache.clear();
    return response.json();
};

export const handleDeleteBreed = async (id: number): Promise<void> => {
    await apiFetch(`/Breed/${id}`, { method: 'DELETE' });
    cache.clear();
};
