
/**
 * Workspace visible to the authenticated user.
 *
 * GET /api/espaces/users/{utilisateurId}
 */
export interface Workspace {
  espaceId: number;
  nom: string;
  nomEquipe: string | null;
  capacite: number;
  estActive: boolean;

  // Role within this workspace
  role: string;

  // Workspace creation date
  creeA?: string;

  // Kept for compatibility with existing frontend usage
  rejointA?: string;
}

/**
 * Payload sent to create a new workspace.
 *
 * POST /api/espaces
 */
export interface CreateWorkspaceRequest {
  utilisateurId: number;
  nom: string;
  nomEquipe: string | null;
  capacite: number;
}

/**
 * Response returned after successful creation.
 *
 * HTTP 201 Created
 */
export interface CreateWorkspaceResponse {
  espaceId: number;
  nom: string;
  nomEquipe: string | null;
  capacite: number;
  estActive: boolean;

  createurId: number;
  role: string;
}

/**
 * Structured backend error response.
 */
export interface WorkspaceApiError {
  timestamp?: string;
  status: number;
  error: string;
  message: string;
}
