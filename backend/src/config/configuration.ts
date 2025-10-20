export default (): {
  port: number;
  database: { url: string | undefined };
  keycloak: {
    url: string;
    realm: string;
    clientId: string;
    clientSecret: string;
  };
  jwt: { secret: string; expiresIn: string };
} => {
  const portStr = process.env.PORT ?? '3000';

  const port: number = Number(portStr);

  return {
    port,
    database: {
      url: process.env.DATABASE_URL,
    },
    keycloak: {
      url: process.env.KEYCLOAK_URL ?? 'http://localhost:8080',
      realm: process.env.KEYCLOAK_REALM ?? 'protected-lands',
      clientId: process.env.KEYCLOAK_CLIENT_ID ?? 'protected-lands-api',
      clientSecret: process.env.KEYCLOAK_CLIENT_SECRET ?? '',
    },
    jwt: {
      secret: process.env.JWT_SECRET ?? 'dev-secret-key',
      expiresIn: process.env.JWT_EXPIRATION ?? '3600',
    },
  };
};
