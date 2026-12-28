import { z } from "zod";

export const problemDetailsSchema = z.strictObject({
  type: z.string().min(1),
  title: z.string().min(1),
  status: z.int().min(400).max(599),
  detail: z.string().optional(),
});

const validationIssueSchema = z.strictObject({
  pointer: z.string().min(1),
  code: z.string().min(1),
  detail: z.string().min(1),
});

export const validationProblemSchema = problemDetailsSchema.extend({
  type: z.literal("/problems/validation-error"),
  status: z.literal(422),
  errors: z.array(validationIssueSchema).min(1),
});

export type ProblemDetails = z.infer<typeof problemDetailsSchema>;

export type ValidationProblem = z.infer<typeof validationProblemSchema>;
