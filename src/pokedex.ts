import { mkdir, readFile, writeFile } from "node:fs/promises";
import {
  catchPokemonAPI,
  catchPokemonJSON,
  getJson,
  toRecord,
} from "./auxiliares.ts";
import type {
  PokemonRecord,
  PokemonResponse,
  TypeElement,
} from "./interfaces.ts";

export class Pokedex {
  private readonly filePath: string;
  constructor(filePath: string) {
    this.filePath = filePath;
  }

  // trae de la API y lo guarda en el archivo
  async catchPokemon(nameOrId: string): Promise<PokemonRecord | undefined> {
    //ATRAPAR UN POKEMON DESDE EL JSON , si es que el pokemon no existe en el JSON , puede retornar undifined
    let pokemon: PokemonRecord | undefined = await catchPokemonJSON(nameOrId);
    if (!pokemon) {
      // ATRAPAR UN POKEMON DESDE LA API si es que hay acceso a internet y ese pokemon no esta en el JSON
      pokemon = await this.catchPokemonAPI(nameOrId);
    }
    if (!pokemon) {
      console.log(`El Pokemon : ${nameOrId} No existe`);
    }
    return pokemon;
  }

  // lee el archivo completo
  async readAll1(): Promise<PokemonRecord[]> {
    const texto: string = await readFile("src/data/pokedex.json", "utf-8");
    const pokemones: PokemonRecord[] = JSON.parse(texto);
    console.log("================== FILE POKEDEX.JSON =====================");
    return pokemones;
  }

  // busca uno por nombre en el archivo. undefined si no esta
  async findByName(name: string): Promise<PokemonRecord | undefined> {
    const texto: string = await readFile("src/data/pokedex.json", "utf-8");
    const pokemones: PokemonRecord[] = JSON.parse(texto);
    const pokemon: PokemonRecord | undefined = pokemones.find((pok) => {
      return pok.name === name;
    });
    return pokemon;
  }
  async show(pokemon: PokemonRecord) {
    console.log("==================================");
    console.log(`📖 Pokédex #${pokemon.id}`);
    console.log(`Nombre: ${pokemon.name}`);
    console.log(`Altura: ${pokemon.height}`);
    console.log(`Peso: ${pokemon.weight}`);
    console.log(`Tipos: ${pokemon.types.join(", ")}`);
    console.log(`Primer ataque: ${pokemon.firstMove}`);
    console.log(`Sprite: ${pokemon.sprite}`);
    console.log(`Guardado: ${pokemon.savedAt}`);
    console.log("==================================");
  }

  // cuantos llevas guardados
  async count(): Promise<number> {
    const texto: string = await readFile("src/data/pokedex.json", "utf-8");
    const pokemones: PokemonRecord[] = JSON.parse(texto);
    return pokemones.length;
  }

  // todos los que sean de un tipo dado (ej: 'fire')
  async filterByType(type: string): Promise<PokemonRecord[]> {
    const texto = await readFile("src/data/pokedex.json", "utf-8");
    const pokemones: PokemonRecord[] = JSON.parse(texto);
    return pokemones.filter((pok) => pok.types.includes(type));
  }

  // metodo privado de apoyo: escribe el arreglo completo al disco
  private async save(records: PokemonRecord[]): Promise<void> {
    await writeFile(
      "src/data/pokedex.json",
      JSON.stringify(records, null, 2),
      "utf-8",
    );
  }

  async getJson<T>(url: string): Promise<T> {
    const res = await fetch(url);
    return res.json() as Promise<T>;
  }

  async catchPokemonAPI(nameOrId: string): Promise<PokemonRecord | undefined> {
    const pokemon: PokemonResponse = await this.getJson<PokemonResponse>(
      `https://pokeapi.co/api/v2/pokemon/${nameOrId}`,
    );
    const pokemonR: PokemonRecord = this.toRecord(pokemon);
    //Validamos la carpeta
    await mkdir("src/data", { recursive: true });
    //Validamos el archivo
    let pokemones: PokemonRecord[];
    try {
      let texto: string = await readFile("src/data/pokedex.json", "utf-8");
      pokemones = texto.trim() === "" ? [] : JSON.parse(texto);
    } catch (error) {
      pokemones = [];
      //creamos el archiv
      await writeFile("./data", JSON.stringify([], null, 2), "utf-8");
    }

    //validamos que no exista el pokemon que queeremos ingresar
    const pokemonRepetido = pokemones.find(
      (pokemon) => pokemonR.id == pokemon.id,
    );
    if (pokemonRepetido) {
      console.log(`El pokemon : ${pokemonRepetido.name} existe en la data`);
      return pokemonR;
    }
    pokemones.push(pokemonR);

    await this.save(pokemones);
    return pokemonR;
  }
  private toRecord(pokemonResponse: PokemonResponse): PokemonRecord {
    const pokemon: PokemonRecord = {
      id: pokemonResponse.id,
      name: pokemonResponse.name,
      height: pokemonResponse.height,
      weight: pokemonResponse.weight,
      types: this.arrayTypesString(pokemonResponse.types),
      firstMove:
        pokemonResponse.moves[0]?.move.name ||
        "No tiene movimientos registrados",
      sprite: pokemonResponse.sprites.front_default,
      savedAt: String(new Date()),
    };
    return pokemon;
  }
  private arrayTypesString(types: TypeElement[]): string[] {
    return types.map((element) => element.type.name);
  }
}
