import type { LifeStatus, Role } from '../types';

export const roleLabel: Record<Role, string> = {
  protagonist: 'Protagonista',
  antagonist: 'Antagonista',
  racer: 'Competidor',
  supporting: 'Secundário',
  minor: 'Menor',
};

export const statusLabel: Record<LifeStatus, string> = {
  alive: 'Vivo ao fim da Parte 7',
  deceased: 'Morto na Parte 7',
  retired: 'Fora de combate',
  unknown: 'Destino desconhecido',
};
