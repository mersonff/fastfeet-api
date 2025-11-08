import { ValueObject } from '@/core/entities/value-object'

interface CoordinatesProps {
  latitude: number
  longitude: number
}

export class Coordinates extends ValueObject<CoordinatesProps> {
  get latitude() {
    return this.props.latitude
  }

  get longitude() {
    return this.props.longitude
  }

  /**
   * Calculate distance between two coordinates using Haversine formula
   * @param coordinates Another Coordinates object
   * @returns Distance in kilometers
   */
  distanceTo(coordinates: Coordinates): number {
    const R = 6371 // Earth's radius in kilometers
    const dLat = this.toRad(coordinates.latitude - this.latitude)
    const dLon = this.toRad(coordinates.longitude - this.longitude)

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(this.latitude)) *
        Math.cos(this.toRad(coordinates.latitude)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2)

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    const distance = R * c

    return distance
  }

  private toRad(degrees: number): number {
    return (degrees * Math.PI) / 180
  }

  static create(latitude: number, longitude: number): Coordinates {
    return new Coordinates({ latitude, longitude })
  }
}
