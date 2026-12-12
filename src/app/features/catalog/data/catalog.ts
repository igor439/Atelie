export const categories = ['bonecos', 'flores', 'caixas'] as const;
export type Category = (typeof categories)[number];

export const categoryLabel: Record<Category, string> = {
  bonecos: 'Bonecos',
  flores: 'Flores',
  caixas: 'Caixas'
};

/** Same placeholder the Z-pattern studio ships until a real number exists. */
export const WHATSAPP_NUMBER = '5500000000000';

export const INSTAGRAM_URL = 'https://www.instagram.com/elikamimos_atelier/';

export function orderLink(item?: string): string {
  const text = item
    ? `Olá! Gostaria de encomendar: ${item}`
    : 'Olá! Gostaria de fazer uma encomenda.';
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

export interface Piece {
  name: string;
  description: string;
  image: string;
}

/** Cutouts in src/assets/images (filenames kept as dropped in the folder). */
export const dollImages = {
  cinderela: 'assets/images/Design%20sem%20nome%20(11)%201.png',
  bela: 'assets/images/Design%20sem%20nome%20(10)%201.png',
  rapunzel: 'assets/images/Design%20sem%20nome%20(14)%202.png'
};

export const pieces: Piece[] = [
  {
    name: 'Cinderela',
    description: 'Vestido azul em feltro e tiara delicada.',
    image: dollImages.cinderela
  },
  {
    name: 'Bela',
    description: 'Vestido amarelo e rosa vermelha bordada.',
    image: dollImages.bela
  },
  {
    name: 'Rapunzel',
    description: 'Trança longa com flores aplicadas à mão.',
    image: dollImages.rapunzel
  }
];
