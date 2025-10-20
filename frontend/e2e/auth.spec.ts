import { test, expect } from '@playwright/test';

test.describe('Authentication Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Clear any existing session
    await page.context().clearCookies();
  });

  test.describe('Login Flow', () => {
    test('should redirect to Keycloak login page when accessing protected route', async ({
      page,
    }) => {
      // Navigate to protected route (assumes map view requires auth)
      await page.goto('/');

      // Should be redirected to Keycloak login
      await expect(page).toHaveURL(/localhost:8080.*auth.*realms.*protected-lands/);

      // Verify Keycloak login form elements
      await expect(page.locator('#username')).toBeVisible();
      await expect(page.locator('#password')).toBeVisible();
      await expect(page.locator('#kc-login')).toBeVisible();
    });

    test('should successfully login with valid admin credentials', async ({ page }) => {
      await page.goto('/login');

      // Click login button to redirect to Keycloak
      await page.click('button:has-text("Login")');

      // Wait for Keycloak login page
      await expect(page).toHaveURL(/localhost:8080.*auth/);

      // Fill in credentials
      await page.fill('#username', 'admin@protectedlands.org');
      await page.fill('#password', 'Admin123!');
      await page.click('#kc-login');

      // Should be redirected back to app
      await expect(page).toHaveURL('/');

      // Verify authenticated state - should see map or user menu
      await expect(page.locator('[data-testid="user-menu"]')).toBeVisible();
    });

    test('should show error for invalid credentials', async ({ page }) => {
      await page.goto('/login');

      await page.click('button:has-text("Login")');
      await expect(page).toHaveURL(/localhost:8080.*auth/);

      await page.fill('#username', 'admin@protectedlands.org');
      await page.fill('#password', 'WrongPassword123!');
      await page.click('#kc-login');

      // Should see error message on Keycloak page
      await expect(page.locator('.alert-error, #input-error')).toBeVisible();
    });

    test('should persist login state after page refresh', async ({ page }) => {
      // Login first
      await page.goto('/login');
      await page.click('button:has-text("Login")');
      await expect(page).toHaveURL(/localhost:8080.*auth/);
      await page.fill('#username', 'admin@protectedlands.org');
      await page.fill('#password', 'Admin123!');
      await page.click('#kc-login');
      await expect(page).toHaveURL('/');

      // Refresh page
      await page.reload();

      // Should still be authenticated
      await expect(page.locator('[data-testid="user-menu"]')).toBeVisible();
    });

    test('should handle Keycloak callback with authorization code', async ({ page }) => {
      // Start login flow
      await page.goto('/login');
      await page.click('button:has-text("Login")');

      // Complete Keycloak login
      await page.fill('#username', 'viewer@protectedlands.org');
      await page.fill('#password', 'Viewer123!');
      await page.click('#kc-login');

      // Wait for callback redirect with code parameter
      await page.waitForURL(/code=/);

      // Should process code and redirect to home
      await expect(page).toHaveURL('/');
      await expect(page.locator('[data-testid="user-menu"]')).toBeVisible();
    });
  });

  test.describe('Logout Flow', () => {
    test.beforeEach(async ({ page }) => {
      // Login before each test
      await page.goto('/login');
      await page.click('button:has-text("Login")');
      await page.fill('#username', 'admin@protectedlands.org');
      await page.fill('#password', 'Admin123!');
      await page.click('#kc-login');
      await expect(page).toHaveURL('/');
    });

    test('should successfully logout', async ({ page }) => {
      // Click logout button
      await page.click('[data-testid="user-menu"]');
      await page.click('button:has-text("Logout")');

      // Should be redirected to login page
      await expect(page).toHaveURL('/login');

      // User menu should not be visible
      await expect(page.locator('[data-testid="user-menu"]')).not.toBeVisible();
    });

    test('should redirect to login when accessing protected route after logout', async ({
      page,
    }) => {
      // Logout
      await page.click('[data-testid="user-menu"]');
      await page.click('button:has-text("Logout")');

      // Try to access protected route
      await page.goto('/');

      // Should be redirected to login
      await expect(page).toHaveURL(/\/login|localhost:8080.*auth/);
    });

    test('should clear tokens after logout', async ({ page }) => {
      // Logout
      await page.click('[data-testid="user-menu"]');
      await page.click('button:has-text("Logout")');

      // Check localStorage/sessionStorage for tokens (should be cleared)
      const hasAccessToken = await page.evaluate(() => {
        return localStorage.getItem('kc-token') !== null;
      });

      expect(hasAccessToken).toBe(false);
    });
  });
});
