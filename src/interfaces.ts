export interface PokemonResponse {
  id: number;
  name: string;
  height: number;
  weight: number;
  types: TypeElement[];
  moves: MoveElement[];
  sprites: Sprites;
}
// INTERFACE PARA GUARDAR POKEMONES EN EL JSON
export interface PokemonRecord {
  id: number;
  name: string;
  height: number;
  weight: number;
  types: string[]; // ojo: aqui ya NO es un arreglo de objetos, es de strings
  firstMove: string;
  sprite: string;
  savedAt: string; // fecha en que lo guardaste
}

// INTERFACE PARA EL SPRITE , usamos solo el front default porque lo unico que se requiere para esta app

export interface Sprites {
  front_default: string;
}

// INTERFACES DE TYPE

export interface TypeElement {
  slot: number;
  type: TypeType;
}

export interface TypeType {
  name: string;
  url: string;
}

// INTERFACES DE MOVES

export interface MoveElement {
  move: MoveLearnMethodClass;
  version_group_details: VersionGroupDetail[];
}

export interface MoveLearnMethodClass {
  name: string;
  url: string;
}

export interface VersionGroupDetail {
  level_learned_at: number;
  move_learn_method: MoveLearnMethodClass;
  order: null;
  version_group: MoveLearnMethodClass;
}
