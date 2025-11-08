import { SetMetadata } from '@nestjs/common'
import { UserRole } from '@/domain/fastfeet/enterprise/entities/user'

export const ROLES_KEY = 'roles'
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles)
