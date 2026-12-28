import { z } from "zod";

const knowledgeIdSchema = z.uuidv4();

const knowledgeTitleSchema = z.string().trim().min(1).max(200);

const knowledgeBodySchema = z.string().max(50_000);

const knowledgeDateTimeSchema = z.iso.datetime();

export const createKnowledgeSchema = z.strictObject({
  title: knowledgeTitleSchema,
  body: knowledgeBodySchema,
});

export const updateKnowledgeSchema = createKnowledgeSchema
  .partial()
  .refine((value) => value.title !== undefined || value.body !== undefined, {
    error: "タイトルまたは本文を指定してください。",
  });

export const knowledgeResponseSchema = z.strictObject({
  id: knowledgeIdSchema,
  title: knowledgeTitleSchema,
  body: knowledgeBodySchema,
  createdAt: knowledgeDateTimeSchema,
  updatedAt: knowledgeDateTimeSchema,
});

export const knowledgeListItemSchema = knowledgeResponseSchema.omit({
  body: true,
});

const knowledgeCursorSchema = z.base64url().min(1);

export const knowledgeListResponseSchema = z.strictObject({
  items: z.array(knowledgeListItemSchema),
  nextCursor: knowledgeCursorSchema.nullable(),
});

const knowledgeLimitSchema = z
  .string()
  .regex(/^[0-9]+$/)
  .pipe(z.coerce.number<string>().int().min(1).max(100))
  .default(20);

export const knowledgeListQuerySchema = z.strictObject({
  limit: knowledgeLimitSchema,
  cursor: knowledgeCursorSchema.optional(),
});

export type CreateKnowledgeRequest = z.infer<typeof createKnowledgeSchema>;

export type UpdateKnowledgeRequest = z.infer<typeof updateKnowledgeSchema>;

export type KnowledgeResponse = z.infer<typeof knowledgeResponseSchema>;

export type KnowledgeListItem = z.infer<typeof knowledgeListItemSchema>;

export type KnowledgeListResponse = z.infer<typeof knowledgeListResponseSchema>;

export type KnowledgeListQueryInput = z.input<typeof knowledgeListQuerySchema>;

export type KnowledgeListQuery = z.output<typeof knowledgeListQuerySchema>;
