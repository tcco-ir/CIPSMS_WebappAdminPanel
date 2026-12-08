export interface TokenRequest {
  userName: string;
  password: string;
}

export interface TokenResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
}

export interface CurrentUser {
  id: string;
  userName: string;
  email?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  roles: string[];
  permissions: string[];
}

export interface ProblemDetails {
  title?: string;
  detail?: string;
  status?: number;
  error?: string;
  errors?: Record<string, string[]>;
}

export class ApiError extends Error {
  status: number;
  problem?: ProblemDetails;

  constructor(message: string, status: number, problem?: ProblemDetails) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.problem = problem;
  }
}
