
export type RoleEspace =
  | 'SCRUM_MASTER'
  | 'PRODUCT_OWNER'
  | 'MEMBRE';

export interface WorkspaceMember {
  utilisateurId: number;
  nom: string;
  prenom: string;
  email: string;
  initials: string;
  role: RoleEspace;
  rejointA: string | null;
  status: 'ACTIVE';
}

export interface InviteMemberRequest {
  email: string;
  role: 'PRODUCT_OWNER' | 'MEMBRE';
}

export interface ChangeMemberRoleRequest {
  role: 'PRODUCT_OWNER' | 'MEMBRE';
}

export interface TransferScrumMasterRequest {
  nouveauScrumMasterId: number;
}
