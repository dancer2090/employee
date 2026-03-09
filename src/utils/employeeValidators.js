import { z } from 'zod'

const EmployeeSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email(),
  position: z.string(),
  department: z.string(),
  status: z.string().optional(),
  workload: z.string().optional(),
  projects: z
    .array(
      z.object({
        name: z.string(),
        pm: z.array(z.string()).optional(),
        dm: z.array(z.string()).optional(),
      })
    )
    .default([]),
})

const EmployeeProjectRefSchema = z.object({
  id: z.string(),
  name: z.string(),
})

const ProjectWithEmployeesSchema = z.object({
  id: z.string(),
  name: z.string(),
  dm: z.string().optional(),
  employees: z.array(EmployeeProjectRefSchema).default([]),
})

const EmployeeJsonEditSchema = z.object({
  employee: EmployeeSchema,
  projects: z.array(ProjectWithEmployeesSchema),
})

export function validateEmployeeJsonForEdit(data) {
  try {
    return EmployeeJsonEditSchema.parse(data)
  } catch (e) {
    if (e instanceof z.ZodError) {
      const message = e.errors.map((err) => `${err.path.join('.')}: ${err.message}`).join('; ')
      throw new Error(message)
    }
    throw e
  }
}

