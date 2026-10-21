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
  inviteurId: number;
  email: string;
  role: 'PRODUCT_OWNER' | 'MEMBRE';
}

export interface ChangeMemberRoleRequest {
  acteurId: number;
  role: 'PRODUCT_OWNER' | 'MEMBRE';
}

export interface RemoveMemberRequest {
  acteurId: number;
}

export interface LeaveWorkspaceRequest {
  utilisateurId: number;
}