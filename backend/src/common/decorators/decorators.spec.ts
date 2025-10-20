import { Reflector } from '@nestjs/core';
import { Public, IS_PUBLIC_KEY } from './public.decorator';
import { Roles, ROLES_KEY } from './roles.decorator';

describe('Decorators', () => {
  let reflector: Reflector;

  beforeEach(() => {
    reflector = new Reflector();
  });

  describe('Public', () => {
    it('should set IS_PUBLIC_KEY metadata', () => {
      class TestClass {
        @Public()
        testMethod(this: void): string {
          return 'test';
        }
      }

      const testMethod = TestClass.prototype.testMethod;
      const isPublic = reflector.get<boolean>(IS_PUBLIC_KEY, testMethod);
      expect(isPublic).toBe(true);
    });
  });

  describe('Roles', () => {
    it('should set roles metadata', () => {
      class TestClass {
        @Roles('admin', 'user')
        testMethod(this: void): string {
          return 'test';
        }
      }

      const testMethod = TestClass.prototype.testMethod;
      const roles = reflector.get<string[]>(ROLES_KEY, testMethod);
      expect(roles).toEqual(['admin', 'user']);
    });
  });
});
