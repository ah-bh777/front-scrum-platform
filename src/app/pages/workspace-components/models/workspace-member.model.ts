export interface WorkspaceMember {
  utilisateurId: number;
  nom: string;
  prenom: string;
  email: string;
  initials: string;
  role: 'SCRUM_MASTER' | 'PRODUCT_OWNER' | 'MEMBRE' | 'OBSERVATEUR';
  rejointA: string;
  status: 'ACTIVE' | 'INACTIVE';
}