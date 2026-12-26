export interface MonstroResumo {
  index: string;
  name: string;
  url: string;
}

export interface ClasseArmadura {
  type: string;
  value: number;
}

export interface TracoApi {
  name: string;
  desc: string;
}

export interface MonstroDetalhe {
  index: string;
  name: string;
  size: string;
  type: string;
  subtype?: string;
  alignment: string;
  armor_class: ClasseArmadura[];
  hit_points: number;
  hit_dice: string;
  hit_points_roll?: string;
  speed: Record<string, string>;
  strength: number;
  dexterity: number;
  constitution: number;
  intelligence: number;
  wisdom: number;
  charisma: number;
  damage_vulnerabilities: string[];
  damage_resistances: string[];
  damage_immunities: string[];
  condition_immunities: { name: string }[];
  senses: Record<string, string | number>;
  languages: string;
  challenge_rating: number;
  proficiency_bonus?: number;
  xp: number;
  special_abilities?: TracoApi[];
  actions?: TracoApi[];
  legendary_actions?: TracoApi[];
  reactions?: TracoApi[];
  image?: string;
}

export interface MonstroEncontro {
  index: string;
  nome: string;
  nd: number;
  xp: number;
  quantidade: number;
}
