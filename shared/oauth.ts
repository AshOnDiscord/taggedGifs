import { ok, err } from "neverthrow";
import type { Result } from "neverthrow";
import { z } from "zod";

export enum AuthErrorType {
  InvalidConfiguration,
  NetworkError,
  InvalidResponse,
  MissingAuthorizationCode,
  InvalidOAuthIssuer,
  TokenExchangeFailed,
  UserFetchFailed,
}

type AuthError = {
  status: number;
  error: AuthErrorType;
};

const snowflake = /^\d{17,20}$/;

const oauthDataSchema = z.object({
  code: z.string().trim().min(1),
  iss: z.literal("https://discord.com"),
});

const backendDataSchema = z.object({
  clientId: z.string().trim().regex(snowflake),
  clientSecret: z.string().trim().min(1),
  redirectUri: z.url(),
});

const tokenResponseSchema = z.object({
  access_token: z.string().trim().min(1),
});

const discordUserSchema = z.object({
  id: z.string().regex(snowflake),
  username: z.string().min(1).max(32),
  global_name: z.string().nullable(),
  avatar: z.string().nullable(),
});

type OAuthData = z.infer<typeof oauthDataSchema>;
type BackendData = z.infer<typeof backendDataSchema>;
export type DiscordUser = z.infer<typeof discordUserSchema>;
export type AuthResult = Result<DiscordUser, AuthError>;

const parseOAuthData = (oauthData: unknown): Result<OAuthData, AuthError> => {
  const parsed = oauthDataSchema.safeParse(oauthData);
  if (parsed.success) return ok(parsed.data);

  const invalidIssuer = parsed.error.issues.some((i) => i.path[0] === "iss");
  return err({
    status: 400,
    error: invalidIssuer
      ? AuthErrorType.InvalidOAuthIssuer
      : AuthErrorType.MissingAuthorizationCode,
  });
};

const parseBackendData = (
  backendData: unknown,
): Result<BackendData, AuthError> => {
  const parsed = backendDataSchema.safeParse(backendData);
  if (parsed.success) return ok(parsed.data);

  return err({
    status: 500,
    error: AuthErrorType.InvalidConfiguration,
  });
};

const fetchAndParse = async <T extends z.ZodType>(
  url: string,
  init: RequestInit,
  schema: T,
  failureError: AuthErrorType,
): Promise<Result<z.output<T>, AuthError>> => {
  let response: Response;
  try {
    response = await fetch(url, init);
  } catch (error) {
    return err({
      status: 502,
      error: AuthErrorType.NetworkError,
      message: (error as Error).message,
    });
  }

  if (!response.ok) {
    return err({
      status: 502,
      error: failureError,
    });
  }

  let json: unknown;
  try {
    json = await response.json();
  } catch (error) {
    return err({
      status: 502,
      error: AuthErrorType.InvalidResponse,
    });
  }

  const parsed = schema.safeParse(json);
  return parsed.success
    ? ok(parsed.data)
    : err({
        status: 502,
        error: failureError,
      });
};

const getToken = async (
  oauthCode: OAuthData["code"],
  backendData: BackendData,
): Promise<Result<string, AuthError>> => {
  const result = await fetchAndParse(
    "https://discord.com/api/oauth2/token",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        client_id: backendData.clientId,
        client_secret: backendData.clientSecret,
        grant_type: "authorization_code",
        code: oauthCode,
        redirect_uri: backendData.redirectUri,
      }),
    },
    tokenResponseSchema,
    AuthErrorType.TokenExchangeFailed,
  );

  return result.map((data) => data.access_token);
};

const getUser = async (
  accessToken: string,
): Promise<Result<DiscordUser, AuthError>> =>
  fetchAndParse(
    "https://discord.com/api/v10/users/@me",
    { headers: { Authorization: `Bearer ${accessToken}` } },
    discordUserSchema,
    AuthErrorType.UserFetchFailed,
  );

type OAuthInput = { code: string; iss: string };
type BackendInput = {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
};

export default async (
  oauthData: OAuthInput,
  backendData: BackendInput,
): Promise<AuthResult> => {
  const oauthParseResult = parseOAuthData(oauthData);
  if (oauthParseResult.isErr()) return err(oauthParseResult.error);
  const { code: oauthCode } = oauthParseResult.value;

  const backendParseResult = parseBackendData(backendData);
  if (backendParseResult.isErr()) return err(backendParseResult.error);

  const accessTokenResult = await getToken(oauthCode, backendParseResult.value);
  if (accessTokenResult.isErr()) return err(accessTokenResult.error);

  return getUser(accessTokenResult.value);
};
