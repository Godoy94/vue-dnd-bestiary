import { vi } from "vitest";
import type { MonstroDetalhe } from "../types/monstro";

export function jsonResponse(body: unknown, status = 200): Response {
  return { ok: status >= 200 && status < 300, status, json: async () => body } as unknown as Response;
}

function monstro(
  index: string,
  name: string,
  type: string,
  cr: number,
  xp: number,
  ac: number,
  hp: number,
  extra: Partial<MonstroDetalhe> = {},
): MonstroDetalhe {
  return {
    index,
    name,
    size: "Medium",
    type,
    alignment: "neutral",
    armor_class: [{ type: "natural", value: ac }],
    hit_points: hp,
    hit_dice: "2d8",
    speed: { walk: "30 ft." },
    strength: 10,
    dexterity: 14,
    constitution: 10,
    intelligence: 8,
    wisdom: 8,
    charisma: 8,
    damage_vulnerabilities: [],
    damage_resistances: [],
    damage_immunities: [],
    condition_immunities: [],
    senses: { darkvision: "60 ft.", passive_perception: 9 },
    languages: "Common",
    challenge_rating: cr,
    xp,
    special_abilities: [],
    actions: [{ name: "Ataque", desc: "Um ataque simples." }],
    image: `/api/images/monsters/${index}.png`,
    ...extra,
  };
}

export const MONSTROS: MonstroDetalhe[] = [
  monstro("aboleth", "Aboleth", "aberration", 10, 5900, 17, 135, { size: "Large", alignment: "lawful evil" }),
  monstro("acolyte", "Acolyte", "humanoid", 0.25, 50, 10, 9),
  monstro("adult-black-dragon", "Adult Black Dragon", "dragon", 14, 11500, 19, 195, {
    size: "Huge",
    alignment: "chaotic evil",
    speed: { walk: "40 ft.", fly: "80 ft.", swim: "40 ft." },
    strength: 23,
    damage_immunities: ["acid"],
    special_abilities: [{ name: "Amphibious", desc: "The dragon can breathe air and water." }],
    legendary_actions: [{ name: "Detect", desc: "The dragon makes a Wisdom (Perception) check." }],
    actions: [
      { name: "Multiattack", desc: "The dragon can use its Frightful Presence." },
      { name: "Bite", desc: "Melee Weapon Attack: +11 to hit." },
    ],
  }),
  monstro("bandit", "Bandit", "humanoid", 0.125, 25, 12, 11, { alignment: "any non-good alignment" }),
  monstro("goblin", "Goblin", "humanoid", 0.25, 50, 15, 7, { size: "Small", alignment: "neutral evil" }),
  monstro("kobold", "Kobold", "humanoid", 0.125, 25, 12, 5, { size: "Small" }),
  monstro("ogre", "Ogre", "giant", 2, 450, 11, 59, { size: "Large" }),
  monstro("owlbear", "Owlbear", "monstrosity", 3, 700, 13, 59, { size: "Large", alignment: "unaligned" }),
  monstro("tarrasque", "Tarrasque", "monstrosity", 30, 155000, 25, 676, { size: "Gargantuan", alignment: "unaligned" }),
  monstro("wolf", "Wolf", "beast", 0.25, 50, 13, 11),
  monstro("young-red-dragon", "Young Red Dragon", "dragon", 10, 5900, 18, 178, { size: "Large" }),
  monstro("zombie", "Zombie", "undead", 0.25, 50, 8, 22, { alignment: "neutral evil" }),
  monstro("ancient-red-dragon", "Ancient Red Dragon", "dragon", 24, 62000, 22, 546, { size: "Gargantuan" }),
  monstro("skeleton", "Skeleton", "undead", 0.25, 50, 13, 13),
];

export const LISTA = MONSTROS.map((m) => ({ index: m.index, name: m.name, url: `/api/2014/monsters/${m.index}` })).sort((a, b) =>
  a.name.localeCompare(b.name),
);

export function mockDndFetch(options: { falharLista?: boolean; statusLista?: number; falharFicha?: string } = {}) {
  return vi.fn(async (input: string | URL | Request) => {
    const url = String(input);
    if (url.endsWith("/api/2014/monsters")) {
      if (options.falharLista) throw new TypeError("offline");
      if (options.statusLista) return jsonResponse({}, options.statusLista);
      return jsonResponse({ count: LISTA.length, results: LISTA });
    }
    const m = /\/api\/2014\/monsters\/([^/?]+)$/.exec(url);
    if (m) {
      const index = decodeURIComponent(m[1]);
      if (options.falharFicha === index) return jsonResponse({}, 500);
      const encontrado = MONSTROS.find((x) => x.index === index);
      return encontrado ? jsonResponse(encontrado) : jsonResponse({ error: "Not found" }, 404);
    }
    return jsonResponse({}, 404);
  });
}
