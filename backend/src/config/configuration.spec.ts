import configuration from './configuration';

describe('Configuration', () => {
  it('should return configuration object', () => {
    const config = configuration();
    expect(config).toBeDefined();
    expect(config).toHaveProperty('port');
    expect(config).toHaveProperty('database');
    expect(config).toHaveProperty('keycloak');
  });

  it('should have port with default value', () => {
    const config = configuration();
    expect(config.port).toBeDefined();
  });

  it('should have database configuration', () => {
    const config = configuration();
    expect(config.database).toBeDefined();
    expect(config.database).toHaveProperty('url');
  });

  it('should have keycloak configuration', () => {
    const config = configuration();
    expect(config.keycloak).toBeDefined();
    expect(config.keycloak).toHaveProperty('url');
    expect(config.keycloak).toHaveProperty('realm');
    expect(config.keycloak).toHaveProperty('clientId');
    expect(config.keycloak).toHaveProperty('clientSecret');
  });
});
