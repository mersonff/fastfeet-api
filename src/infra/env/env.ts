import { z } from 'zod'

export const envSchema = z.object({
  DATABASE_URL: z.string().url(),
  JWT_PRIVATE_KEY: z.string(),
  JWT_PUBLIC_KEY: z.string(),
  PORT: z.coerce.number().optional().default(3333),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  MAX_FILE_SIZE: z.coerce.number().optional().default(5242880), // 5MB
  UPLOAD_DESTINATION: z.string().default('./uploads'),
})

export type Env = z.infer<typeof envSchema>
