export interface ISpecies {
    id: number;
    name: string;
}

export interface IBreed {
    id: number;
    name: string;
    speciesId: number;
}
