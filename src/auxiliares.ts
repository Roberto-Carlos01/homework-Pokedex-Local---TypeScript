import { readFile, writeFile } from "node:fs/promises";
import type {
  PokemonRecord,
  PokemonResponse,
  TypeElement,
} from "./interfaces.ts";

//esta funcion es necesario que sea ASYCN ?
export async function toRecord(
  pokemonResponse: PokemonResponse,
): Promise<PokemonRecord> {
  const pokemon: PokemonRecord = {
    id: pokemonResponse.id,
    name: pokemonResponse.name,
    height: pokemonResponse.height,
    weight: pokemonResponse.weight,
    types: arrayTypesString(pokemonResponse.types),
    firstMove:
      pokemonResponse.moves[0]?.move.name || "No tiene movimientos registrados",
    sprite: pokemonResponse.sprites.front_default,
    savedAt: String(new Date()),
  };
  return pokemon;
}

export function arrayTypesString(types: TypeElement[]): string[] {
  return types.map((element) => element.type.name);
}

export async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  return res.json() as Promise<T>;
}

export async function catchPokemonAPI(nameOrId: string) {
  try {
    const pokemonRes: PokemonResponse = await getJson<PokemonResponse>(
      `https://pokeapi.co/api/v2/pokemon/${nameOrId}`,
    );
    const pokemonRecord: PokemonRecord = await toRecord(pokemonRes);
    return pokemonRecord;
  } catch (error) {
    console.error("Error de red o servidor inaccesible:", error);
  }
}

export async function catchPokemonJSON(
  nameOrId: string,
): Promise<PokemonRecord | undefined> {
  let pokemones: PokemonRecord[];
  try {
    let texto: string = await readFile("src/data/pokedex.json", "utf-8");
    pokemones = texto.trim() === "" ? [] : JSON.parse(texto);
  } catch (error) {
    pokemones = [];
    await writeFile("./data", JSON.stringify([], null, 2), "utf-8");
  }
  const pokemon: PokemonRecord | undefined = pokemones.find((pok) => {
    pok.id === parseInt(nameOrId);
  });
  return pokemon;
}

export function mostrarAyuda(): void {
  console.log(`
==================== POKEDEX CLI ====================

Comandos disponibles:

  catch <pokemon>    Captura un pokemon desde la API y lo guarda
  list               Muestra todos los pokemon guardados
  show <pokemon>     Muestra un pokemon en detalle
  type <tipo>        Filtra pokemon por tipo
  count              Muestra cuantos pokemon tienes

Ejemplos:

  npx tsx src/main.ts catch pikachu
  npx tsx src/main.ts list
  npx tsx src/main.ts show charmander
  npx tsx src/main.ts type fire
  npx tsx src/main.ts count

=====================================================
`);
}
