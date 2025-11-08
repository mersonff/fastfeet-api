import { ValueObject } from '@/core/entities/value-object'

interface CPFProps {
  value: string
}

export class CPF extends ValueObject<CPFProps> {
  get value() {
    return this.props.value
  }

  private static validate(cpf: string): boolean {
    // Remove caracteres não numéricos
    cpf = cpf.replace(/[^\d]/g, '')

    // Verifica se tem 11 dígitos
    if (cpf.length !== 11) {
      return false
    }

    // Verifica se todos os dígitos são iguais
    if (/^(\d)\1{10}$/.test(cpf)) {
      return false
    }

    // Validação do primeiro dígito verificador
    let sum = 0
    for (let i = 0; i < 9; i++) {
      sum += parseInt(cpf.charAt(i)) * (10 - i)
    }
    let digit = 11 - (sum % 11)
    if (digit >= 10) digit = 0
    if (digit !== parseInt(cpf.charAt(9))) {
      return false
    }

    // Validação do segundo dígito verificador
    sum = 0
    for (let i = 0; i < 10; i++) {
      sum += parseInt(cpf.charAt(i)) * (11 - i)
    }
    digit = 11 - (sum % 11)
    if (digit >= 10) digit = 0
    if (digit !== parseInt(cpf.charAt(10))) {
      return false
    }

    return true
  }

  static create(value: string): CPF | null {
    if (!this.validate(value)) {
      return null
    }

    // Normaliza o CPF removendo caracteres não numéricos
    const normalizedValue = value.replace(/[^\d]/g, '')

    return new CPF({ value: normalizedValue })
  }

  toString() {
    const cpf = this.value
    return `${cpf.slice(0, 3)}.${cpf.slice(3, 6)}.${cpf.slice(6, 9)}-${cpf.slice(9)}`
  }
}
