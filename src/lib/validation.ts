import { z } from "zod";

export const registerSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, "Username minimal 3 karakter")
    .max(30, "Username maksimal 30 karakter"),
  email: z.string().trim().email("Format email tidak valid"),
  password: z
    .string()
    .min(8, "Password minimal 8 karakter")
    .regex(/[A-Z]/, "Password harus mengandung minimal 1 huruf besar")
    .regex(/[a-z]/, "Password harus mengandung minimal 1 huruf kecil")
    .regex(/[0-9]/, "Password harus mengandung minimal 1 angka")
    .regex(/[^a-zA-Z0-9]/, "Password harus mengandung minimal 1 karakter spesial"),
  firstName: z.string().trim().min(1, "Nama depan wajib diisi"),
  lastName: z.string().trim().min(1, "Nama belakang wajib diisi"),
  city: z.string().optional(),
  country: z.string().optional(),
});

export const loginSchema = z.object({
  identifier: z.string().trim().min(1, "Username atau email wajib diisi"),
  password: z.string().min(1, "Password wajib diisi"),
});

const sectionSchema = z.object({
  questionLabelStyle: z.enum(["number", "letter", "none"]).optional(),
  heading: z.string().optional(),
  contentText: z.string().optional(),
  imageUrl: z.string().optional(),
  imageFileId: z.string().optional(),
  audioText: z.string().optional(),
});

const quizSchema = z
  .object({
    pageNumber: z.number().int().positive().optional(),
    flowOrder: z.number().int().positive().optional(),
    question: z.string().optional(),
    questionImageUrl: z.string().optional(),
    questionImageFileId: z.string().optional(),
    answer: z.string().optional(),
  })
  .superRefine((value, ctx) => {
    const hasQuestion =
      Boolean(value.question?.trim()) || Boolean(value.questionImageUrl?.trim()) || Boolean(value.questionImageFileId?.trim());
    const hasAnswer = Boolean(value.answer?.trim());
    const hasAny = hasQuestion || hasAnswer;

    if (!hasAny) {
      return;
    }

    if (!hasQuestion) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Soal wajib diisi teks atau gambar",
        path: ["question"],
      });
    }

    if (!hasAnswer) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Jawaban wajib diisi",
        path: ["answer"],
      });
    }
  });

const audioSchema = z.object({
  pageNumber: z.number().int().positive().optional(),
  flowOrder: z.number().int().positive().optional(),
  title: z.string().optional(),
  scriptText: z.string().optional(),
  audioUrl: z.string().optional(),
  audioFileId: z.string().optional(),
});

const exerciseSchema = z
  .object({
    pageNumber: z.number().int().positive().optional(),
    flowOrder: z.number().int().positive().optional(),
    prompt: z.string().optional(),
    promptImageUrl: z.string().optional(),
    promptImageFileId: z.string().optional(),
    expectedAnswer: z.string().optional(),
    hint: z.string().optional(),
  })
  .superRefine((value, ctx) => {
    const hasPrompt =
      Boolean(value.prompt?.trim()) || Boolean(value.promptImageUrl?.trim()) || Boolean(value.promptImageFileId?.trim());
    const hasExpectedAnswer = Boolean(value.expectedAnswer?.trim());
    const hasAny = hasPrompt || hasExpectedAnswer || Boolean(value.hint?.trim());

    if (!hasAny) {
      return;
    }

    if (!hasPrompt) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Latihan wajib diisi teks atau gambar",
        path: ["prompt"],
      });
    }

    if (!hasExpectedAnswer) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Jawaban benar wajib diisi",
        path: ["expectedAnswer"],
      });
    }
  });

const kenapaSchema = z
  .object({
    pageNumber: z.number().int().positive().optional(),
    flowOrder: z.number().int().positive().optional(),
    revealText: z.string().optional(),
    revealImageUrl: z.string().optional(),
    revealImageFileId: z.string().optional(),
  })
  .refine(
    (value) => Boolean(value.revealText?.trim()) || Boolean(value.revealImageUrl?.trim()) || Boolean(value.revealImageFileId?.trim()),
    { message: "Kenapa wajib diisi teks jawaban atau gambar" },
  );

const roleplaySchema = z
  .object({
    pageNumber: z.number().int().positive().optional(),
    flowOrder: z.number().int().positive().optional(),
    situationText: z.string().optional(),
    roleAInstruction: z.string().optional(),
    roleBInstruction: z.string().optional(),
  })
  .superRefine((value, ctx) => {
    const hasSituation = Boolean(value.situationText?.trim());
    const hasA = Boolean(value.roleAInstruction?.trim());
    const hasB = Boolean(value.roleBInstruction?.trim());
    const hasAny = hasSituation || hasA || hasB;

    if (!hasAny) {
      return;
    }

    if (!hasA) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Peran A wajib diisi",
        path: ["roleAInstruction"],
      });
    }

    if (!hasB) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Peran B wajib diisi",
        path: ["roleBInstruction"],
      });
    }
  });

const imageBlockSchema = z.object({
  pageNumber: z.number().int().positive(),
  flowOrder: z.number().int().positive(),
  imageUrl: z.string().optional(),
  imageFileId: z.string().optional(),
  revealImageUrl: z.string().optional(),
  revealImageFileId: z.string().optional(),
}).refine(
  (value) => Boolean(value.imageUrl?.trim()) || Boolean(value.imageFileId?.trim()),
  { message: "Gambar dialog wajib diisi (pilih file atau URL)" },
);

const tableBlockSchema = z
  .object({
    pageNumber: z.number().int().positive().optional(),
    flowOrder: z.number().int().positive().optional(),
    title: z.string().optional(),
    columnsText: z.string().optional(),
    rowsText: z.string().optional(),
  })
  .superRefine((value, ctx) => {
    const hasColumns = Boolean(value.columnsText?.trim());
    const hasRows = Boolean(value.rowsText?.trim());
    const hasAny = hasColumns || hasRows || Boolean(value.title?.trim());

    if (!hasAny) {
      return;
    }

    if (!hasColumns) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Header tabel wajib diisi",
        path: ["columnsText"],
      });
    }

    if (!hasRows) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Baris tabel wajib diisi",
        path: ["rowsText"],
      });
    }
  });

const textBlockSchema = z.object({
  pageNumber: z.number().int().positive(),
  blockOrder: z.number().int().positive(),
  content: z.string().trim().min(1, "Teks materi tambahan wajib diisi"),
});

const titleBlockSchema = z.object({
  pageNumber: z.number().int().positive(),
  flowOrder: z.number().int().positive(),
  content: z.string().trim().min(1, "Judul wajib diisi"),
});

export const moduleSchema = z.object({
  title: z.string().trim().min(1, "Judul materi wajib diisi"),
  titleJa: z.string().trim().min(1, "Judul Jepang wajib diisi"),
  description: z.string().optional(),
  coverImage: z.string().optional(),
  coverImageFileId: z.string().optional(),
  heroColor: z.string().default("#3B82F6"),
  questionLabelStyle: z.enum(["number", "letter", "none"]).default("letter"),
  isPublished: z.boolean().default(true),
  sections: z.array(sectionSchema).default([]),
  titleBlocks: z.array(titleBlockSchema).default([]),
  textBlocks: z.array(textBlockSchema).default([]),
  imageBlocks: z.array(imageBlockSchema).default([]),
  tableBlocks: z.array(tableBlockSchema).default([]),
  roleplays: z.array(roleplaySchema).default([]),
  quizzes: z.array(quizSchema).default([]),
  audios: z.array(audioSchema).default([]),
  exercises: z.array(exerciseSchema).default([]),
  kenapaBlocks: z.array(kenapaSchema).default([]),
});
