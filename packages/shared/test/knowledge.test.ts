import { describe, expect, it } from "vitest";
import {
  createKnowledgeSchema,
  knowledgeListQuerySchema,
  knowledgeListResponseSchema,
  knowledgeResponseSchema,
  updateKnowledgeSchema,
} from "../src/knowledge";

describe("createKnowledgeSchema", () => {
  it("タイトルの前後の空白を除去する", () => {
    const input = {
      title: "  TypeScript入門  ",
      body: "",
    };

    const result = createKnowledgeSchema.parse(input);

    expect(result.title).toBe("TypeScript入門");
  });

  it.each([
    { length: 0, expected: false },
    { length: 1, expected: true },
    { length: 200, expected: true },
    { length: 201, expected: false },
  ])(
    "タイトルが $length 文字の場合、検証結果は $expected",
    ({ length, expected }) => {
      const input = {
        title: "あ".repeat(length),
        body: "",
      };

      const result = createKnowledgeSchema.safeParse(input);

      expect(result.success).toBe(expected);
    },
  );

  it("空白だけのタイトルを拒否する", () => {
    const input = { title: "   ", body: "" };
    expect(createKnowledgeSchema.safeParse(input).success).toBe(false);
  });

  it("絵文字200個のタイトルを受け付ける", () => {
    const input = { title: "🍎".repeat(200), body: "" };
    expect(createKnowledgeSchema.parse(input)).toEqual(input);
  });

  it.each([
    { length: 50_000, expected: true },
    { length: 50_001, expected: false },
  ])(
    "本文が $length 文字の場合、検証結果は $expected",
    ({ length, expected }) => {
      const input = { title: "記事", body: "🍎".repeat(length) };
      expect(createKnowledgeSchema.safeParse(input).success).toBe(expected);
    },
  );

  it("Markdownのインデントと末尾の改行を保持する", () => {
    const body = "    const value = 1;\n";
    expect(createKnowledgeSchema.parse({ title: "記事", body }).body).toBe(
      body,
    );
  });

  it("作成時に所有者を指定できない", () => {
    const input = { title: "記事", body: "", ownerId: "other" };
    expect(createKnowledgeSchema.safeParse(input).success).toBe(false);
  });
});

describe("updateKnowledgeSchema", () => {
  it("更新項目が指定されていない場合は拒否する", () => {
    const input = {};

    const result = updateKnowledgeSchema.safeParse(input);

    expect(result.success).toBe(false);
  });

  it.each([
    { title: "新タイトル" },
    { body: "新しい本文" },
    { body: "" },
    { title: "新タイトル", body: "新しい本文" },
  ])("指定した更新項目だけを返す: %j", (input) => {
    expect(updateKnowledgeSchema.parse(input)).toEqual(input);
  });

  it.each([
    { title: null },
    { body: null },
    { title: " ", body: "本文" },
    { body: "本文", ownerId: "other" },
  ])("不正な項目を含む更新を拒否する: %j", (input) => {
    expect(updateKnowledgeSchema.safeParse(input).success).toBe(false);
  });
});

describe("knowledgeListQuerySchema", () => {
  it("取得件数の既定値は20件", () => {
    expect(knowledgeListQuerySchema.parse({})).toEqual({ limit: 20 });
  });

  it.each([1, 50, 100])("取得件数を数値の %i に変換する", (limit) => {
    expect(knowledgeListQuerySchema.parse({ limit: String(limit) }).limit).toBe(
      limit,
    );
  });

  it.each(["0", "101", "", "1.5", "1e2", "0x10"])(
    "不正な取得件数 %j を拒否する",
    (limit) => {
      expect(knowledgeListQuerySchema.safeParse({ limit }).success).toBe(false);
    },
  );

  it.each(["", "a+b/"])("不正なカーソル %j を拒否する", (cursor) => {
    expect(knowledgeListQuerySchema.safeParse({ cursor }).success).toBe(false);
  });
});

describe("記事のレスポンス", () => {
  const item = {
    id: "550e8400-e29b-41d4-a716-446655440000",
    title: "記事",
    createdAt: "2026-12-28T00:00:00Z",
    updatedAt: "2026-12-28T00:00:00Z",
  };
  const article = { ...item, body: "本文" };

  it("詳細には本文が必要で、所有者IDは含めない", () => {
    expect(knowledgeResponseSchema.parse(article)).toEqual(article);
    expect(knowledgeResponseSchema.safeParse(item).success).toBe(false);
    const leaked = { ...article, ownerId: "other" };
    expect(knowledgeResponseSchema.safeParse(leaked).success).toBe(false);
  });

  it.each([{ items: [] }, { items: [item] }])(
    "最終ページを受け付ける: %j",
    ({ items }) => {
      const response = { items, nextCursor: null };
      expect(knowledgeListResponseSchema.parse(response)).toEqual(response);
    },
  );

  it.each([{ body: "本文" }, { ownerId: "other" }])(
    "一覧への混入を拒否する: %j",
    (extra) => {
      const response = { items: [{ ...item, ...extra }], nextCursor: null };
      expect(knowledgeListResponseSchema.safeParse(response).success).toBe(
        false,
      );
    },
  );

  it("最終ページでもnextCursorの省略を拒否する", () => {
    expect(knowledgeListResponseSchema.safeParse({ items: [] }).success).toBe(
      false,
    );
  });
});
