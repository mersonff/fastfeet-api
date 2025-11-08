import { UseCaseError } from '@/core/errors/errors/use-case-error'

export class InvalidCPFError extends Error implements UseCaseError {
  constructor() {
    super('Invalid CPF.')
  }
}
