export type BodyType = 'car' | 'suv'
export type VehicleStatus = 'available' | 'sold'
export type Condition = 'brand_new' | 'foreign_used' | 'nigerian_used'

export interface Vehicle {
  id: string
  make: string
  model: string
  year: number
  /** Whole naira. null = Price on Request. */
  price: number | null
  body_type: BodyType
  condition: Condition
  mileage: number | null
  transmission: string | null
  fuel: string | null
  colour: string | null
  description: string | null
  /** Sold vehicles stay visible with a SOLD label. */
  status: VehicleStatus
  is_featured: boolean
  created_at: string
}

export interface VehicleImage {
  id: string
  vehicle_id: string
  path: string
  position: number
}
