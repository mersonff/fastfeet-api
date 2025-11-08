import { ValueObject } from '@/core/entities/value-object'
import { Coordinates } from './coordinates'

interface AddressProps {
  street: string
  number: string
  complement?: string
  neighborhood: string
  city: string
  state: string
  zipCode: string
  coordinates: Coordinates
}

export class Address extends ValueObject<AddressProps> {
  get street() {
    return this.props.street
  }

  get number() {
    return this.props.number
  }

  get complement() {
    return this.props.complement
  }

  get neighborhood() {
    return this.props.neighborhood
  }

  get city() {
    return this.props.city
  }

  get state() {
    return this.props.state
  }

  get zipCode() {
    return this.props.zipCode
  }

  get coordinates() {
    return this.props.coordinates
  }

  static create(props: AddressProps): Address {
    return new Address(props)
  }

  toString() {
    let address = `${this.street}, ${this.number}`
    if (this.complement) {
      address += `, ${this.complement}`
    }
    address += ` - ${this.neighborhood}, ${this.city}/${this.state} - ${this.zipCode}`
    return address
  }
}
