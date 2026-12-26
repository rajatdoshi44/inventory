import { get, post } from './axios'

export type UserRole = 'admin' | 'users'

export interface UserCreateRequest {
  user_name: string
  user_email: string
  user_password: string
  user_role: UserRole
  mobile_number?: string | null
  state?: string | null
  city?: string | null
  pincode?: string | null
  address?: string | null
  user_status?: string | null
}

export interface User extends Omit<UserCreateRequest, 'user_password'> {
  user_id: number
  user_created_at: string
  user_updated_at: string
}

export interface APIResponse<T> {
  data: T
  status: number
  msg: string
}

export function listUsers(offset: number, limit: number) {
  return get<APIResponse<User[]>>('/users/users', {
    params: { offset, limit },
  })
}

export function createUser(payload: UserCreateRequest) {
  return post<APIResponse<User>, UserCreateRequest>('/users/users', payload)
}
