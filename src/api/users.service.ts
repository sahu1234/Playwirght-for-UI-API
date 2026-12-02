import { BaseApiClient, type TypedApiResponse } from '@api/base.api';
import {
  loginResponseSchema,
  registeredUserResponseSchema,
  userProfileSchema,
  type LoginResponse,
  type RegisteredUserResponse,
  type RegisterUserRequest,
  type UserProfile,
} from '@schemas/user.schema';

export class UsersService extends BaseApiClient {
  async register(
    payload: Partial<RegisterUserRequest>,
    validate = true,
  ): Promise<TypedApiResponse<RegisteredUserResponse>> {
    return this.post(
      '/users/register',
      { data: payload },
      validate ? registeredUserResponseSchema : undefined,
    );
  }

  async login(
    credentials: { email: string; password: string },
    validate = true,
  ): Promise<TypedApiResponse<LoginResponse>> {
    return this.post(
      '/users/login',
      { data: credentials },
      validate ? loginResponseSchema : undefined,
    );
  }

  async getMe(token?: string, validate = true): Promise<TypedApiResponse<UserProfile>> {
    return this.get('/users/me', { token }, validate ? userProfileSchema : undefined);
  }
}
