"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { RichTextEditor } from "@/components/RichTextEditor";

const MAX_IMAGE_SIZE_MB = 14;
const MAX_IMAGE_SIZE_BYTES = MAX_IMAGE_SIZE_MB * 1024 * 1024;

type SectionInput = {
  questionLabelStyle: "number" | "letter" | "none";
  heading: string;
  contentText: string;
  imageUrl: string;
  imageFileId: string;
  audioText: string;
};

type QuizInput = {
  pageNumber: string;
  flowOrder: string;
  question: string;
  questionImageUrl: string;
  questionImageFileId: string;
  answer: string;
};

type AudioInput = {
  pageNumber: string;
  flowOrder: string;
  title: string;
  scriptText: string;
  audioUrl: string;
  audioFileId: string;
};

type ExerciseInput = {
  pageNumber: string;
  flowOrder: string;
  prompt: string;
  promptImageUrl: string;
  promptImageFileId: string;
  expectedAnswer: string;
  hint: string;
};

type TextBlockInput = {
  pageNumber: string;
  blockOrder: string;
  content: string;
};

type TitleBlockInput = {
  pageNumber: string;
  flowOrder: string;
  content: string;
};

type ImageBlockInput = {
  pageNumber: string;
  flowOrder: string;
  imageUrl: string;
  imageFileId: string;
  revealImageUrl: string;
  revealImageFileId: string;
};

type TableBlockInput = {
  pageNumber: string;
  flowOrder: string;
  title: string;
  columnsText: string;
  rowsText: string;
  rawPaste: string;
  rawPasteSpreadsheet: string;
};

type RoleplayInput = {
  pageNumber: string;
  flowOrder: string;
  situationText: string;
  roleAInstruction: string;
  roleBInstruction: string;
};

type KenapaBlockInput = {
  pageNumber: string;
  flowOrder: string;
  revealText: string;
  revealImageUrl: string;
  revealImageFileId: string;
};

type ModuleInput = {
  title: string;
  titleJa: string;
  description: string;
  coverImage: string;
  coverImageFileId: string;
  heroColor: string;
  isPublished: boolean;
  sections: SectionInput[];
  titleBlocks: TitleBlockInput[];
  textBlocks: TextBlockInput[];
  imageBlocks: ImageBlockInput[];
  tableBlocks: TableBlockInput[];
  roleplays: RoleplayInput[];
  quizzes: QuizInput[];
  audios: AudioInput[];
  exercises: ExerciseInput[];
  kenapaBlocks: KenapaBlockInput[];
};

type ModuleFormProps = {
  mode: "create" | "edit";
  moduleId?: string;
  initialValue?: ModuleInput;
};

type PageFlowItem = {
  key: string;
  kind: "audio" | "title" | "text" | "quiz" | "exercise" | "image" | "kenapa" | "roleplay" | "table";
  index: number;
  order: number;
  label: string;
};

const emptySection: SectionInput = {
  questionLabelStyle: "number",
  heading: "",
  contentText: "",
  imageUrl: "",
  imageFileId: "",
  audioText: "",
};

const emptyQuiz: QuizInput = {
  pageNumber: "",
  flowOrder: "",
  question: "",
  questionImageUrl: "",
  questionImageFileId: "",
  answer: "",
};

const emptyAudio: AudioInput = {
  pageNumber: "",
  flowOrder: "",
  title: "",
  scriptText: "",
  audioUrl: "",
  audioFileId: "",
};

const emptyExercise: ExerciseInput = {
  pageNumber: "",
  flowOrder: "",
  prompt: "",
  promptImageUrl: "",
  promptImageFileId: "",
  expectedAnswer: "",
  hint: "",
};

const emptyTextBlock: TextBlockInput = {
  pageNumber: "",
  blockOrder: "",
  content: "",
};

const emptyTitleBlock: TitleBlockInput = {
  pageNumber: "",
  flowOrder: "",
  content: "",
};

const emptyImageBlock: ImageBlockInput = {
  pageNumber: "",
  flowOrder: "",
  imageUrl: "",
  imageFileId: "",
  revealImageUrl: "",
  revealImageFileId: "",
};

const emptyTableBlock: TableBlockInput = {
  pageNumber: "",
  flowOrder: "",
  title: "",
  columnsText: "No | Kata | Furigana | Arti",
  rowsText: "1 | きんしする | きんしする | Melarang",
  rawPaste: "",
  rawPasteSpreadsheet: "",
};

const emptyRoleplay: RoleplayInput = {
  pageNumber: "",
  flowOrder: "",
  situationText: "",
  roleAInstruction: "",
  roleBInstruction: "",
};

const emptyKenapaBlock: KenapaBlockInput = {
  pageNumber: "",
  flowOrder: "",
  revealText: "",
  revealImageUrl: "",
  revealImageFileId: "",
};

export function ModuleForm({ mode, moduleId, initialValue }: ModuleFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingSectionIndex, setUploadingSectionIndex] = useState<number | null>(null);
  const [uploadingAudioIndex, setUploadingAudioIndex] = useState<number | null>(null);
  const [uploadingImageBlockIndex, setUploadingImageBlockIndex] = useState<number | null>(null);
  const [uploadingImageBlockRevealIndex, setUploadingImageBlockRevealIndex] = useState<number | null>(null);
  const [uploadingQuizImageIndex, setUploadingQuizImageIndex] = useState<number | null>(null);
  const [uploadingExerciseImageIndex, setUploadingExerciseImageIndex] = useState<number | null>(null);
  const [uploadingKenapaImageIndex, setUploadingKenapaImageIndex] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [uploadMessage, setUploadMessage] = useState("");
  const [expandedPages, setExpandedPages] = useState<number[]>([1]);
  const [draggingItemKey, setDraggingItemKey] = useState<string | null>(null);
  const [data, setData] = useState<ModuleInput>(
    initialValue || {
      title: "",
      titleJa: "",
      description: "",
      coverImage: "",
      coverImageFileId: "",
      heroColor: "#4C8EE2",
      isPublished: true,
      sections: [{ ...emptySection }],
      titleBlocks: [],
      textBlocks: [],
      imageBlocks: [],
      tableBlocks: [],
      roleplays: [],
      quizzes: [],
      audios: [],
      exercises: [],
      kenapaBlocks: [],
    },
  );

  const setField = (name: keyof ModuleInput, value: string | boolean) => {
    setData((prev) => ({ ...prev, [name]: value }));
  };

  const hasMeaningfulText = (value: string) =>
    value
      .replace(/<br\s*\/?>(\s*<br\s*\/?>)*/gi, "")
      .replace(/<[^>]*>/g, "")
      .replace(/&nbsp;/gi, " ")
      .trim().length > 0;

  const normalizeRichText = (value: string) =>
    value
      .replace(/<div><br\s*\/?><\/div>/gi, "<br />")
      .replace(/<\/?span\b[^>]*>/gi, "")
      .replace(/<div\b[^>]*>/gi, "")
      .replace(/<\/div>/gi, "<br />")
      .replace(/<p\b[^>]*>/gi, "")
      .replace(/<\/p>/gi, "<br />")
      .replace(/<br\s*\/?>/gi, "<br />")
      .replace(/\u00A0/g, " ")
      .replace(/(?:<br \/>){3,}/gi, "<br /><br />")
      .replace(/(?:<br \/>|\s|&nbsp;)+$/gi, "")
      .trim();

  const parseCopiedTableText = (rawValue: string) => {
    const source = rawValue
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    if (source.length < 2) {
      return null;
    }

    return {
      columnsText: source[0],
      rowsText: source.slice(1).join("\n"),
    };
  };

  const applyCopiedTableText = (
    tableIndex: number,
    rawValue: string,
    sourceLabel: "Canva" | "Excel/Spreadsheet",
    showMessage = true,
  ) => {
    const parsed = parseCopiedTableText(rawValue);
    if (!parsed) {
      if (showMessage) {
        setMessage(`Paste ${sourceLabel} minimal berisi 1 header dan 1 baris data.`);
      }
      return;
    }

    const tableBlocks = [...data.tableBlocks];
    tableBlocks[tableIndex].columnsText = parsed.columnsText;
    tableBlocks[tableIndex].rowsText = parsed.rowsText;
    setData((prev) => ({ ...prev, tableBlocks }));

    if (showMessage) {
      setUploadMessage(`Format tabel dari ${sourceLabel} berhasil diterapkan.`);
      setMessage("");
    }
  };

  const togglePageExpand = (pageNumber: number) => {
    setExpandedPages((prev) =>
      prev.includes(pageNumber) ? prev.filter((value) => value !== pageNumber) : [...prev, pageNumber],
    );
  };

  const removePage = (pageNumber: number) => {
    setData((prev) => ({
      ...prev,
      sections: prev.sections.filter((_, index) => index !== pageNumber - 1),
      titleBlocks: prev.titleBlocks
        .filter((titleBlock) => Number(titleBlock.pageNumber) !== pageNumber)
        .map((titleBlock) => ({
          ...titleBlock,
          pageNumber:
            Number(titleBlock.pageNumber) > pageNumber ? String(Number(titleBlock.pageNumber) - 1) : titleBlock.pageNumber,
        })),
      audios: prev.audios
        .filter((audio) => Number(audio.pageNumber) !== pageNumber)
        .map((audio) => ({
          ...audio,
          pageNumber:
            Number(audio.pageNumber) > pageNumber ? String(Number(audio.pageNumber) - 1) : audio.pageNumber,
        })),
      quizzes: prev.quizzes
        .filter((quiz) => Number(quiz.pageNumber) !== pageNumber)
        .map((quiz) => ({
          ...quiz,
          pageNumber: Number(quiz.pageNumber) > pageNumber ? String(Number(quiz.pageNumber) - 1) : quiz.pageNumber,
        })),
      exercises: prev.exercises
        .filter((exercise) => Number(exercise.pageNumber) !== pageNumber)
        .map((exercise) => ({
          ...exercise,
          pageNumber:
            Number(exercise.pageNumber) > pageNumber ? String(Number(exercise.pageNumber) - 1) : exercise.pageNumber,
        })),
      kenapaBlocks: prev.kenapaBlocks
        .filter((kenapaBlock) => Number(kenapaBlock.pageNumber) !== pageNumber)
        .map((kenapaBlock) => ({
          ...kenapaBlock,
          pageNumber:
            Number(kenapaBlock.pageNumber) > pageNumber
              ? String(Number(kenapaBlock.pageNumber) - 1)
              : kenapaBlock.pageNumber,
        })),
      imageBlocks: prev.imageBlocks
        .filter((imageBlock) => Number(imageBlock.pageNumber) !== pageNumber)
        .map((imageBlock) => ({
          ...imageBlock,
          pageNumber:
            Number(imageBlock.pageNumber) > pageNumber ? String(Number(imageBlock.pageNumber) - 1) : imageBlock.pageNumber,
        })),
      tableBlocks: prev.tableBlocks
        .filter((tableBlock) => Number(tableBlock.pageNumber) !== pageNumber)
        .map((tableBlock) => ({
          ...tableBlock,
          pageNumber:
            Number(tableBlock.pageNumber) > pageNumber ? String(Number(tableBlock.pageNumber) - 1) : tableBlock.pageNumber,
        })),
      roleplays: prev.roleplays
        .filter((roleplay) => Number(roleplay.pageNumber) !== pageNumber)
        .map((roleplay) => ({
          ...roleplay,
          pageNumber:
            Number(roleplay.pageNumber) > pageNumber ? String(Number(roleplay.pageNumber) - 1) : roleplay.pageNumber,
        })),
      textBlocks: prev.textBlocks
        .filter((textBlock) => Number(textBlock.pageNumber) !== pageNumber)
        .map((textBlock) => ({
          ...textBlock,
          pageNumber:
            Number(textBlock.pageNumber) > pageNumber ? String(Number(textBlock.pageNumber) - 1) : textBlock.pageNumber,
        })),
    }));

    setExpandedPages((prev) => {
      const adjusted = prev
        .filter((value) => value !== pageNumber)
        .map((value) => (value > pageNumber ? value - 1 : value));
      return adjusted.length > 0 ? adjusted : [1];
    });
  };

  const getNextFlowOrderForPage = (pageNumber: number) => {
    const orders = [
      ...data.audios.filter((audio) => Number(audio.pageNumber) === pageNumber).map((audio) => Number(audio.flowOrder) || 0),
      ...data.titleBlocks
        .filter((titleBlock) => Number(titleBlock.pageNumber) === pageNumber)
        .map((titleBlock) => Number(titleBlock.flowOrder) || 0),
      ...data.quizzes.filter((quiz) => Number(quiz.pageNumber) === pageNumber).map((quiz) => Number(quiz.flowOrder) || 0),
      ...data.exercises
        .filter((exercise) => Number(exercise.pageNumber) === pageNumber)
        .map((exercise) => Number(exercise.flowOrder) || 0),
      ...data.kenapaBlocks
        .filter((kenapaBlock) => Number(kenapaBlock.pageNumber) === pageNumber)
        .map((kenapaBlock) => Number(kenapaBlock.flowOrder) || 0),
      ...data.imageBlocks
        .filter((imageBlock) => Number(imageBlock.pageNumber) === pageNumber)
        .map((imageBlock) => Number(imageBlock.flowOrder) || 0),
      ...data.tableBlocks
        .filter((tableBlock) => Number(tableBlock.pageNumber) === pageNumber)
        .map((tableBlock) => Number(tableBlock.flowOrder) || 0),
      ...data.roleplays
        .filter((roleplay) => Number(roleplay.pageNumber) === pageNumber)
        .map((roleplay) => Number(roleplay.flowOrder) || 0),
      ...data.textBlocks
        .filter((textBlock) => Number(textBlock.pageNumber) === pageNumber)
        .map((textBlock) => Number(textBlock.blockOrder) || 0),
    ];
    return String(Math.max(0, ...orders) + 1);
  };

  const addAudioForPage = (pageNumber: number) => {
    setData((prev) => ({
      ...prev,
      audios: [
        ...prev.audios,
        {
          ...emptyAudio,
          pageNumber: String(pageNumber),
          flowOrder: getNextFlowOrderForPage(pageNumber),
        },
      ],
    }));
  };

  const addTextBlockForPage = (pageNumber: number) => {
    setData((prev) => ({
      ...prev,
      textBlocks: [
        ...prev.textBlocks,
        {
          ...emptyTextBlock,
          pageNumber: String(pageNumber),
          blockOrder: getNextFlowOrderForPage(pageNumber),
        },
      ],
    }));
  };

  const addTitleBlockForPage = (pageNumber: number) => {
    setData((prev) => ({
      ...prev,
      titleBlocks: [
        ...prev.titleBlocks,
        {
          ...emptyTitleBlock,
          pageNumber: String(pageNumber),
          flowOrder: getNextFlowOrderForPage(pageNumber),
        },
      ],
    }));
  };

  const addQuizForPage = (pageNumber: number) => {
    setData((prev) => ({
      ...prev,
      quizzes: [
        ...prev.quizzes,
        {
          ...emptyQuiz,
          pageNumber: String(pageNumber),
          flowOrder: getNextFlowOrderForPage(pageNumber),
        },
      ],
    }));
  };

  const addExerciseForPage = (pageNumber: number) => {
    setData((prev) => ({
      ...prev,
      exercises: [
        ...prev.exercises,
        {
          ...emptyExercise,
          pageNumber: String(pageNumber),
          flowOrder: getNextFlowOrderForPage(pageNumber),
        },
      ],
    }));
  };

  const addImageBlockForPage = (pageNumber: number) => {
    setData((prev) => ({
      ...prev,
      imageBlocks: [
        ...prev.imageBlocks,
        {
          ...emptyImageBlock,
          pageNumber: String(pageNumber),
          flowOrder: getNextFlowOrderForPage(pageNumber),
        },
      ],
    }));
  };

  const addTableBlockForPage = (pageNumber: number) => {
    setData((prev) => ({
      ...prev,
      tableBlocks: [
        ...prev.tableBlocks,
        {
          ...emptyTableBlock,
          pageNumber: String(pageNumber),
          flowOrder: getNextFlowOrderForPage(pageNumber),
        },
      ],
    }));
  };

  const addRoleplayForPage = (pageNumber: number) => {
    setData((prev) => ({
      ...prev,
      roleplays: [
        ...prev.roleplays,
        {
          ...emptyRoleplay,
          pageNumber: String(pageNumber),
          flowOrder: getNextFlowOrderForPage(pageNumber),
        },
      ],
    }));
  };

  const addKenapaBlockForPage = (pageNumber: number) => {
    setData((prev) => ({
      ...prev,
      kenapaBlocks: [
        ...prev.kenapaBlocks,
        {
          ...emptyKenapaBlock,
          pageNumber: String(pageNumber),
          flowOrder: getNextFlowOrderForPage(pageNumber),
        },
      ],
    }));
  };

  const reorderPageFlow = (pageNumber: number, targetKey: string, pageFlowItems: PageFlowItem[]) => {
    if (!draggingItemKey || draggingItemKey === targetKey) {
      return;
    }

    const draggedIndex = pageFlowItems.findIndex((item) => item.key === draggingItemKey);
    const targetIndex = pageFlowItems.findIndex((item) => item.key === targetKey);

    if (draggedIndex < 0 || targetIndex < 0) {
      setDraggingItemKey(null);
      return;
    }

    const reordered = [...pageFlowItems];
    const [draggedItem] = reordered.splice(draggedIndex, 1);
    reordered.splice(targetIndex, 0, draggedItem);

    setData((prev) => {
      const audios = [...prev.audios];
      const titleBlocks = [...prev.titleBlocks];
      const quizzes = [...prev.quizzes];
      const exercises = [...prev.exercises];
      const kenapaBlocks = [...prev.kenapaBlocks];
      const tableBlocks = [...prev.tableBlocks];
      const roleplays = [...prev.roleplays];
      const textBlocks = [...prev.textBlocks];
      const imageBlocks = [...prev.imageBlocks];

      reordered.forEach((item, index) => {
        const orderValue = String(index + 1);
        const pageValue = String(pageNumber);

        if (item.kind === "audio") {
          audios[item.index].flowOrder = orderValue;
          audios[item.index].pageNumber = pageValue;
          return;
        }
        if (item.kind === "quiz") {
          quizzes[item.index].flowOrder = orderValue;
          quizzes[item.index].pageNumber = pageValue;
          return;
        }
        if (item.kind === "title") {
          titleBlocks[item.index].flowOrder = orderValue;
          titleBlocks[item.index].pageNumber = pageValue;
          return;
        }
        if (item.kind === "exercise") {
          exercises[item.index].flowOrder = orderValue;
          exercises[item.index].pageNumber = pageValue;
          return;
        }

        if (item.kind === "kenapa") {
          kenapaBlocks[item.index].flowOrder = orderValue;
          kenapaBlocks[item.index].pageNumber = pageValue;
          return;
        }

        if (item.kind === "table") {
          tableBlocks[item.index].flowOrder = orderValue;
          tableBlocks[item.index].pageNumber = pageValue;
          return;
        }

        if (item.kind === "roleplay") {
          roleplays[item.index].flowOrder = orderValue;
          roleplays[item.index].pageNumber = pageValue;
          return;
        }

        if (item.kind === "image") {
          imageBlocks[item.index].flowOrder = orderValue;
          imageBlocks[item.index].pageNumber = pageValue;
          return;
        }

        textBlocks[item.index].blockOrder = orderValue;
        textBlocks[item.index].pageNumber = pageValue;
      });

      return {
        ...prev,
        audios,
        titleBlocks,
        quizzes,
        exercises,
        kenapaBlocks,
        tableBlocks,
        roleplays,
        textBlocks,
        imageBlocks,
      };
    });

    setDraggingItemKey(null);
  };

  const uploadSectionImage = async (sectionIndex: number, file: File) => {
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setMessage(`Ukuran gambar maksimal ${MAX_IMAGE_SIZE_MB}MB`);
      return;
    }

    setUploadingSectionIndex(sectionIndex);
    setMessage("");
    setUploadMessage("");

    try {
      const formData = new FormData();
      formData.set("file", file);

      const res = await fetch("/api/images", {
        method: "POST",
        body: formData,
      });

      let payload: { message?: string; image?: { id: string; url: string } } = {};
      try {
        payload = await res.json();
      } catch {
        payload = {};
      }

      if (!res.ok || !payload.image?.id || !payload.image?.url) {
        const errorText = payload.message || "Upload gambar gagal";
        setMessage(errorText);
        setUploadingSectionIndex(null);
        return;
      }

      setData((prev) => {
        const sections = [...prev.sections];
        sections[sectionIndex] = {
          ...sections[sectionIndex],
          imageFileId: payload.image!.id,
          imageUrl: payload.image!.url,
        };
        return { ...prev, sections };
      });

      setUploadMessage(`Upload gambar halaman ${sectionIndex + 1} berhasil.`);
      setUploadingSectionIndex(null);
    } catch {
      const errorText = "Terjadi kesalahan saat upload gambar";
      setMessage(errorText);
      setUploadingSectionIndex(null);
    }
  };

  const uploadCoverImage = async (file: File) => {
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setMessage(`Ukuran gambar maksimal ${MAX_IMAGE_SIZE_MB}MB`);
      return;
    }

    setUploadingCover(true);
    setMessage("");
    setUploadMessage("");

    try {
      const formData = new FormData();
      formData.set("file", file);

      const res = await fetch("/api/images", {
        method: "POST",
        body: formData,
      });

      let payload: { message?: string; image?: { id: string; url: string } } = {};
      try {
        payload = await res.json();
      } catch {
        payload = {};
      }

      if (!res.ok || !payload.image?.id || !payload.image?.url) {
        setMessage(payload.message || "Upload cover gagal");
        setUploadingCover(false);
        return;
      }

      setData((prev) => ({
        ...prev,
        coverImageFileId: payload.image!.id,
        coverImage: payload.image!.url,
      }));
      setUploadMessage("Unggah cover depan materi berhasil.");
      setUploadingCover(false);
    } catch {
      setMessage("Terjadi kesalahan saat upload cover");
      setUploadingCover(false);
    }
  };

  const uploadAudioFile = async (audioIndex: number, file: File) => {
    setUploadingAudioIndex(audioIndex);
    setMessage("");
    setUploadMessage("");

    try {
      const formData = new FormData();
      formData.set("file", file);

      const res = await fetch("/api/audios", {
        method: "POST",
        body: formData,
      });

      let payload: { message?: string; audio?: { id: string; url: string } } = {};
      try {
        payload = await res.json();
      } catch {
        payload = {};
      }

      if (!res.ok || !payload.audio?.id || !payload.audio?.url) {
        setMessage(payload.message || "Upload audio gagal");
        setUploadingAudioIndex(null);
        return;
      }

      setData((prev) => {
        const audios = [...prev.audios];
        audios[audioIndex] = {
          ...audios[audioIndex],
          audioFileId: payload.audio!.id,
          audioUrl: payload.audio!.url,
        };
        return { ...prev, audios };
      });

      setUploadMessage(`Upload audio ${audioIndex + 1} berhasil.`);
      setUploadingAudioIndex(null);
    } catch {
      setMessage("Terjadi kesalahan saat upload audio");
      setUploadingAudioIndex(null);
    }
  };

  const uploadImageBlockFile = async (imageBlockIndex: number, file: File) => {
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setMessage(`Ukuran gambar maksimal ${MAX_IMAGE_SIZE_MB}MB`);
      return;
    }

    setUploadingImageBlockIndex(imageBlockIndex);
    setMessage("");
    setUploadMessage("");

    try {
      const formData = new FormData();
      formData.set("file", file);

      const res = await fetch("/api/images", {
        method: "POST",
        body: formData,
      });

      let payload: { message?: string; image?: { id: string; url: string } } = {};
      try {
        payload = await res.json();
      } catch {
        payload = {};
      }

      if (!res.ok || !payload.image?.id || !payload.image?.url) {
        setMessage(payload.message || "Upload gambar gagal");
        setUploadingImageBlockIndex(null);
        return;
      }

      setData((prev) => {
        const imageBlocks = [...prev.imageBlocks];
        imageBlocks[imageBlockIndex] = {
          ...imageBlocks[imageBlockIndex],
          imageFileId: payload.image!.id,
          imageUrl: payload.image!.url,
        };
        return { ...prev, imageBlocks };
      });

      setUploadMessage(`Upload gambar item ${imageBlockIndex + 1} berhasil.`);
      setUploadingImageBlockIndex(null);
    } catch {
      setMessage("Terjadi kesalahan saat upload gambar");
      setUploadingImageBlockIndex(null);
    }
  };

  const uploadImageBlockRevealFile = async (imageBlockIndex: number, file: File) => {
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setMessage(`Ukuran gambar maksimal ${MAX_IMAGE_SIZE_MB}MB`);
      return;
    }

    setUploadingImageBlockRevealIndex(imageBlockIndex);
    setMessage("");
    setUploadMessage("");

    try {
      const formData = new FormData();
      formData.set("file", file);

      const res = await fetch("/api/images", {
        method: "POST",
        body: formData,
      });

      let payload: { message?: string; image?: { id: string; url: string } } = {};
      try {
        payload = await res.json();
      } catch {
        payload = {};
      }

      if (!res.ok || !payload.image?.id || !payload.image?.url) {
        setMessage(payload.message || "Upload gambar reveal gagal");
        setUploadingImageBlockRevealIndex(null);
        return;
      }

      setData((prev) => {
        const imageBlocks = [...prev.imageBlocks];
        imageBlocks[imageBlockIndex] = {
          ...imageBlocks[imageBlockIndex],
          revealImageFileId: payload.image!.id,
          revealImageUrl: payload.image!.url,
        };
        return { ...prev, imageBlocks };
      });

      setUploadMessage(`Upload gambar reveal item ${imageBlockIndex + 1} berhasil.`);
      setUploadingImageBlockRevealIndex(null);
    } catch {
      setMessage("Terjadi kesalahan saat upload gambar reveal");
      setUploadingImageBlockRevealIndex(null);
    }
  };

  const uploadQuizQuestionImage = async (quizIndex: number, file: File) => {
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setMessage(`Ukuran gambar maksimal ${MAX_IMAGE_SIZE_MB}MB`);
      return;
    }

    setUploadingQuizImageIndex(quizIndex);
    setMessage("");
    setUploadMessage("");

    try {
      const formData = new FormData();
      formData.set("file", file);

      const res = await fetch("/api/images", {
        method: "POST",
        body: formData,
      });

      let payload: { message?: string; image?: { id: string; url: string } } = {};
      try {
        payload = await res.json();
      } catch {
        payload = {};
      }

      if (!res.ok || !payload.image?.id || !payload.image?.url) {
        setMessage(payload.message || "Upload gambar soal gagal");
        setUploadingQuizImageIndex(null);
        return;
      }

      setData((prev) => {
        const quizzes = [...prev.quizzes];
        quizzes[quizIndex] = {
          ...quizzes[quizIndex],
          questionImageFileId: payload.image!.id,
          questionImageUrl: payload.image!.url,
        };
        return { ...prev, quizzes };
      });

      setUploadMessage(`Upload gambar soal ${quizIndex + 1} berhasil.`);
      setUploadingQuizImageIndex(null);
    } catch {
      setMessage("Terjadi kesalahan saat upload gambar soal");
      setUploadingQuizImageIndex(null);
    }
  };

  const uploadExercisePromptImage = async (exerciseIndex: number, file: File) => {
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setMessage(`Ukuran gambar maksimal ${MAX_IMAGE_SIZE_MB}MB`);
      return;
    }

    setUploadingExerciseImageIndex(exerciseIndex);
    setMessage("");
    setUploadMessage("");

    try {
      const formData = new FormData();
      formData.set("file", file);

      const res = await fetch("/api/images", {
        method: "POST",
        body: formData,
      });

      let payload: { message?: string; image?: { id: string; url: string } } = {};
      try {
        payload = await res.json();
      } catch {
        payload = {};
      }

      if (!res.ok || !payload.image?.id || !payload.image?.url) {
        setMessage(payload.message || "Upload gambar latihan gagal");
        setUploadingExerciseImageIndex(null);
        return;
      }

      setData((prev) => {
        const exercises = [...prev.exercises];
        exercises[exerciseIndex] = {
          ...exercises[exerciseIndex],
          promptImageFileId: payload.image!.id,
          promptImageUrl: payload.image!.url,
        };
        return { ...prev, exercises };
      });

      setUploadMessage(`Upload gambar latihan ${exerciseIndex + 1} berhasil.`);
      setUploadingExerciseImageIndex(null);
    } catch {
      setMessage("Terjadi kesalahan saat upload gambar latihan");
      setUploadingExerciseImageIndex(null);
    }
  };

  const uploadKenapaRevealImage = async (kenapaIndex: number, file: File) => {
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setMessage(`Ukuran gambar maksimal ${MAX_IMAGE_SIZE_MB}MB`);
      return;
    }

    setUploadingKenapaImageIndex(kenapaIndex);
    setMessage("");
    setUploadMessage("");

    try {
      const formData = new FormData();
      formData.set("file", file);

      const res = await fetch("/api/images", {
        method: "POST",
        body: formData,
      });

      let payload: { message?: string; image?: { id: string; url: string } } = {};
      try {
        payload = await res.json();
      } catch {
        payload = {};
      }

      if (!res.ok || !payload.image?.id || !payload.image?.url) {
        setMessage(payload.message || "Upload gambar Kenapa gagal");
        setUploadingKenapaImageIndex(null);
        return;
      }

      setData((prev) => {
        const kenapaBlocks = [...prev.kenapaBlocks];
        kenapaBlocks[kenapaIndex] = {
          ...kenapaBlocks[kenapaIndex],
          revealImageFileId: payload.image!.id,
          revealImageUrl: payload.image!.url,
        };
        return { ...prev, kenapaBlocks };
      });

      setUploadMessage(`Upload gambar Kenapa ${kenapaIndex + 1} berhasil.`);
      setUploadingKenapaImageIndex(null);
    } catch {
      setMessage("Terjadi kesalahan saat upload gambar Kenapa");
      setUploadingKenapaImageIndex(null);
    }
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    const quizzesToSubmit = data.quizzes.filter((quiz) =>
      hasMeaningfulText(quiz.question) ||
      Boolean(quiz.questionImageUrl.trim()) ||
      Boolean(quiz.questionImageFileId.trim()) ||
      hasMeaningfulText(quiz.answer),
    );
    const exercisesToSubmit = data.exercises.filter((exercise) =>
      hasMeaningfulText(exercise.prompt) ||
      Boolean(exercise.promptImageUrl.trim()) ||
      Boolean(exercise.promptImageFileId.trim()) ||
      hasMeaningfulText(exercise.expectedAnswer) ||
      hasMeaningfulText(exercise.hint),
    );
    const tableBlocksToSubmit = data.tableBlocks.filter((tableBlock) =>
      hasMeaningfulText(tableBlock.columnsText) || hasMeaningfulText(tableBlock.rowsText),
    );
    const roleplaysToSubmit = data.roleplays.filter((roleplay) =>
      hasMeaningfulText(roleplay.situationText) ||
      hasMeaningfulText(roleplay.roleAInstruction) ||
      hasMeaningfulText(roleplay.roleBInstruction),
    );

    const endpoint = mode === "create" ? "/api/modules" : `/api/modules/${moduleId}`;
    const method = mode === "create" ? "POST" : "PUT";

    const res = await fetch(endpoint, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...data,
        coverImageFileId: data.coverImageFileId || undefined,
        sections: data.sections.map((section) => ({
          questionLabelStyle: section.questionLabelStyle,
          heading: normalizeRichText(section.heading),
          contentText: normalizeRichText(section.contentText),
          imageUrl: section.imageUrl,
          imageFileId: section.imageFileId || undefined,
          audioText: normalizeRichText(section.audioText),
        })),
        titleBlocks: data.titleBlocks
          .filter((titleBlock) => hasMeaningfulText(titleBlock.content))
          .map((titleBlock, index) => ({
            pageNumber: Number(titleBlock.pageNumber),
            flowOrder: titleBlock.flowOrder ? Number(titleBlock.flowOrder) : index + 1,
            content: normalizeRichText(titleBlock.content),
          })),
        textBlocks: data.textBlocks.map((textBlock) => ({
          pageNumber: Number(textBlock.pageNumber),
          blockOrder: Number(textBlock.blockOrder),
          content: normalizeRichText(textBlock.content),
        })),
        imageBlocks: data.imageBlocks.map((imageBlock) => ({
          pageNumber: Number(imageBlock.pageNumber),
          flowOrder: Number(imageBlock.flowOrder),
          imageUrl: imageBlock.imageUrl,
          imageFileId: imageBlock.imageFileId || undefined,
          revealImageUrl: imageBlock.revealImageUrl,
          revealImageFileId: imageBlock.revealImageFileId || undefined,
        })),
        tableBlocks: tableBlocksToSubmit.map((tableBlock, index) => ({
          pageNumber: tableBlock.pageNumber ? Number(tableBlock.pageNumber) : 1,
          flowOrder: tableBlock.flowOrder ? Number(tableBlock.flowOrder) : index + 1,
          title: normalizeRichText(tableBlock.title),
          columnsText: normalizeRichText(tableBlock.columnsText),
          rowsText: normalizeRichText(tableBlock.rowsText),
        })),
        roleplays: roleplaysToSubmit.map((roleplay, index) => ({
          pageNumber: roleplay.pageNumber ? Number(roleplay.pageNumber) : 1,
          flowOrder: roleplay.flowOrder ? Number(roleplay.flowOrder) : index + 1,
          situationText: normalizeRichText(roleplay.situationText),
          roleAInstruction: normalizeRichText(roleplay.roleAInstruction),
          roleBInstruction: normalizeRichText(roleplay.roleBInstruction),
        })),
        quizzes: quizzesToSubmit.map((quiz, index) => ({
          pageNumber: quiz.pageNumber ? Number(quiz.pageNumber) : 1,
          flowOrder: quiz.flowOrder ? Number(quiz.flowOrder) : index + 1,
          question: normalizeRichText(quiz.question),
          questionImageUrl: quiz.questionImageUrl,
          questionImageFileId: quiz.questionImageFileId || undefined,
          answer: quiz.answer.trim(),
        })),
        audios: data.audios.map((audio, index) => ({
          pageNumber: audio.pageNumber ? Number(audio.pageNumber) : 1,
          flowOrder: audio.flowOrder ? Number(audio.flowOrder) : index + 1,
          title: normalizeRichText(audio.title),
          scriptText: normalizeRichText(audio.scriptText),
          audioUrl: audio.audioUrl,
          audioFileId: audio.audioFileId || undefined,
        })),
        exercises: exercisesToSubmit.map((exercise, index) => ({
          pageNumber: exercise.pageNumber ? Number(exercise.pageNumber) : 1,
          flowOrder: exercise.flowOrder ? Number(exercise.flowOrder) : index + 1,
          prompt: normalizeRichText(exercise.prompt),
          promptImageUrl: exercise.promptImageUrl,
          promptImageFileId: exercise.promptImageFileId || undefined,
          expectedAnswer: exercise.expectedAnswer.trim(),
          hint: normalizeRichText(exercise.hint),
        })),
        kenapaBlocks: data.kenapaBlocks.map((kenapaBlock, index) => ({
          pageNumber: kenapaBlock.pageNumber ? Number(kenapaBlock.pageNumber) : 1,
          flowOrder: kenapaBlock.flowOrder ? Number(kenapaBlock.flowOrder) : index + 1,
          revealText: normalizeRichText(kenapaBlock.revealText),
          revealImageUrl: kenapaBlock.revealImageUrl,
          revealImageFileId: kenapaBlock.revealImageFileId || undefined,
        })),
      }),
    });

    const payload = await res.json();
    if (!res.ok) {
      setMessage(payload.message || "Gagal menyimpan materi");
      setLoading(false);
      return;
    }

    router.push("/materi");
    router.refresh();
  };

  return (
    <form onSubmit={submit} className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <input
          value={data.title}
          onChange={(event) => setField("title", event.target.value)}
          placeholder="Judul (Topik 1)"
          className="input"
          required
        />
        <input
          value={data.titleJa}
          onChange={(event) => setField("titleJa", event.target.value)}
          placeholder="Judul Jepang (トピック1)"
          className="input"
          required
        />
        <input
          value={data.coverImage}
          onChange={(event) => {
            setField("coverImage", event.target.value);
            if (event.target.value) {
              setData((prev) => ({ ...prev, coverImageFileId: "" }));
            }
          }}
          placeholder="URL gambar cover"
          className="input"
        />
        <input
          value={data.heroColor}
          onChange={(event) => setField("heroColor", event.target.value)}
          placeholder="#4C8EE2"
          className="input"
        />
      </div>

      <textarea
        value={data.description}
        onChange={(event) => setField("description", event.target.value)}
        placeholder="Deskripsi materi"
        className="input min-h-24"
      />

      <section className="space-y-3 rounded-lg border border-[#A3C4EB] p-4">
        <h2 className="font-bold">Tampilan Depan Materi (Kartu)</h2>
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="input"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) {
              void uploadCoverImage(file);
            }
          }}
        />
        <button
          type="button"
          onClick={() => {
            setData((prev) => ({
              ...prev,
              coverImage: "",
              coverImageFileId: "",
            }));
            setUploadMessage("Cover materi dihapus. Kartu akan memakai gambar bawaan.");
          }}
          className="rounded bg-rose-600 px-3 py-1 text-xs font-semibold text-white"
        >
          Hapus Cover
        </button>
        {uploadingCover ? <p className="text-xs text-[#173B64]">Sedang mengunggah cover depan materi...</p> : null}
        {data.coverImageFileId ? (
          <p className="text-xs text-emerald-700">Cover tersimpan di database (ID: {data.coverImageFileId})</p>
        ) : (
          <p className="text-xs text-slate-600">Jika cover kosong, tampilan kartu memakai default seperti Topik 2.</p>
        )}
      </section>

      <label className="flex items-center gap-2 text-sm font-semibold text-[#173B64]">
        <input
          type="checkbox"
          checked={data.isPublished}
          onChange={(event) => setField("isPublished", event.target.checked)}
        />
        Publikasikan materi
      </label>

      <section className="space-y-3 rounded-lg border border-[#A3C4EB] p-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-bold">Builder Per Halaman</h2>
          <button
            type="button"
            onClick={() => {
              const nextPage = data.sections.length + 1;
              setData((prev) => ({
                ...prev,
                sections: [...prev.sections, { ...emptySection }],
              }));
              setExpandedPages((prev) => (prev.includes(nextPage) ? prev : [...prev, nextPage]));
            }}
            className="rounded bg-[#173B64] px-3 py-1 text-xs font-semibold text-white"
          >
            + Tambah Halaman
          </button>
        </div>
        <p className="text-xs text-slate-600">
          Format sederhana: tiap halaman bisa tambah Audio, Teks Penjelasan, Soal & Jawaban, Latihan, dan Gambar berkali-kali. Boleh kosong jika tidak diperlukan.
        </p>

        <div className="rounded border border-[#A3C4EB] bg-[#F6FAFF] p-2 text-xs text-[#173B64]">
          <p className="font-semibold">Format teks: gunakan tombol B/I/U di tiap field atau shortcut `Ctrl+B`, `Ctrl+I`, `Ctrl+U`.</p>
        </div>

        {data.sections.map((section, pageIndex) => {
          const pageNumber = pageIndex + 1;
          const pageAudios = data.audios
            .map((audio, index) => ({ audio, index }))
            .filter(({ audio }) => Number(audio.pageNumber) === pageNumber);
          const pageTexts = data.textBlocks
            .map((textBlock, index) => ({ textBlock, index }))
            .filter(({ textBlock }) => Number(textBlock.pageNumber) === pageNumber);
          const pageTitles = data.titleBlocks
            .map((titleBlock, index) => ({ titleBlock, index }))
            .filter(({ titleBlock }) => Number(titleBlock.pageNumber) === pageNumber);
          const pageQuizzes = data.quizzes
            .map((quiz, index) => ({ quiz, index }))
            .filter(({ quiz }) => Number(quiz.pageNumber) === pageNumber);
          const pageImageBlocks = data.imageBlocks
            .map((imageBlock, index) => ({ imageBlock, index }))
            .filter(({ imageBlock }) => Number(imageBlock.pageNumber) === pageNumber);
          const pageTableBlocks = data.tableBlocks
            .map((tableBlock, index) => ({ tableBlock, index }))
            .filter(({ tableBlock }) => Number(tableBlock.pageNumber) === pageNumber);
          const pageExercises = data.exercises
            .map((exercise, index) => ({ exercise, index }))
            .filter(({ exercise }) => Number(exercise.pageNumber) === pageNumber);
          const pageKenapaBlocks = data.kenapaBlocks
            .map((kenapaBlock, index) => ({ kenapaBlock, index }))
            .filter(({ kenapaBlock }) => Number(kenapaBlock.pageNumber) === pageNumber);
          const pageRoleplays = data.roleplays
            .map((roleplay, index) => ({ roleplay, index }))
            .filter(({ roleplay }) => Number(roleplay.pageNumber) === pageNumber);
          const pageFlowItems: PageFlowItem[] = [
            ...pageAudios.map(({ audio, index }) => ({
              key: `audio-${index}`,
              kind: "audio" as const,
              index,
              order: Number(audio.flowOrder) || 999,
              label: audio.title?.trim() ? `Audio: ${audio.title}` : "Audio Materi",
            })),
            ...pageTitles.map(({ titleBlock, index }) => ({
              key: `title-${index}`,
              kind: "title" as const,
              index,
              order: Number(titleBlock.flowOrder) || 999,
              label: "Judul Besar",
            })),
            ...pageTexts.map(({ textBlock, index }) => ({
              key: `text-${index}`,
              kind: "text" as const,
              index,
              order: Number(textBlock.blockOrder) || 999,
              label: "Teks Penjelasan",
            })),
            ...pageQuizzes.map(({ quiz, index }) => ({
              key: `quiz-${index}`,
              kind: "quiz" as const,
              index,
              order: Number(quiz.flowOrder) || 999,
              label: "Soal & Jawaban",
            })),
            ...pageImageBlocks.map(({ imageBlock, index }) => ({
              key: `image-${index}`,
              kind: "image" as const,
              index,
              order: Number(imageBlock.flowOrder) || 999,
              label: "Gambar",
            })),
            ...pageTableBlocks.map(({ tableBlock, index }) => ({
              key: `table-${index}`,
              kind: "table" as const,
              index,
              order: Number(tableBlock.flowOrder) || 999,
              label: "Tabel",
            })),
            ...pageKenapaBlocks.map(({ kenapaBlock, index }) => ({
              key: `kenapa-${index}`,
              kind: "kenapa" as const,
              index,
              order: Number(kenapaBlock.flowOrder) || 999,
              label: "Kenapa? (Klik untuk Jawaban)",
            })),
            ...pageRoleplays.map(({ roleplay, index }) => ({
              key: `roleplay-${index}`,
              kind: "roleplay" as const,
              index,
              order: Number(roleplay.flowOrder) || 999,
              label: "Roleplay A/B",
            })),
            ...pageExercises.map(({ exercise, index }) => ({
              key: `exercise-${index}`,
              kind: "exercise" as const,
              index,
              order: Number(exercise.flowOrder) || 999,
              label: "Latihan Interaktif",
            })),
          ].sort((a, b) => a.order - b.order);

          return (
            <div key={`page-builder-${pageNumber}`} className="space-y-3 rounded border border-black/10 bg-white p-4">
              <button
                type="button"
                onClick={() => togglePageExpand(pageNumber)}
                className="flex w-full items-center justify-between rounded border border-[#A3C4EB] bg-[#F6FAFF] px-3 py-2 text-left"
              >
                <span className="font-bold text-[#173B64]">Halaman {pageNumber}</span>
                <span className="text-sm text-[#173B64]">{expandedPages.includes(pageNumber) ? "Sembunyikan" : "Tampilkan"}</span>
              </button>

              {data.sections.length > 1 ? (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => removePage(pageNumber)}
                    className="rounded bg-rose-600 px-3 py-1 text-xs font-semibold text-white"
                  >
                    Hapus Halaman Ini
                  </button>
                </div>
              ) : null}

              {expandedPages.includes(pageNumber) ? (
                <>
                  {mode === "edit" ? (
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-semibold text-[#173B64]">Label soal halaman ini:</span>
                      <button
                        type="button"
                        onClick={() => {
                          const sections = [...data.sections];
                          sections[pageIndex].questionLabelStyle = "number";
                          setData((prev) => ({ ...prev, sections }));
                        }}
                        className={`rounded px-2 py-1 font-semibold ${
                          section.questionLabelStyle === "number"
                            ? "bg-[#173B64] text-white"
                            : "bg-[#F6FAFF] text-[#173B64]"
                        }`}
                      >
                        1.
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const sections = [...data.sections];
                          sections[pageIndex].questionLabelStyle = "letter";
                          setData((prev) => ({ ...prev, sections }));
                        }}
                        className={`rounded px-2 py-1 font-semibold ${
                          section.questionLabelStyle === "letter"
                            ? "bg-[#173B64] text-white"
                            : "bg-[#F6FAFF] text-[#173B64]"
                        }`}
                      >
                        a.
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const sections = [...data.sections];
                          sections[pageIndex].questionLabelStyle = "none";
                          setData((prev) => ({ ...prev, sections }));
                        }}
                        className={`rounded px-2 py-1 font-semibold ${
                          section.questionLabelStyle === "none"
                            ? "bg-[#173B64] text-white"
                            : "bg-[#F6FAFF] text-[#173B64]"
                        }`}
                      >
                        Tanpa label
                      </button>
                    </div>
                  ) : null}

                  <RichTextEditor
                    value={section.contentText}
                    onChange={(value) => {
                      const sections = [...data.sections];
                      sections[pageIndex].contentText = value;
                      setData((prev) => ({ ...prev, sections }));
                    }}
                    placeholder="Teks penjelasan utama (opsional)"
                    className="input min-h-20"
                  />

                  <input
                    value={section.imageUrl}
                    onChange={(event) => {
                      const sections = [...data.sections];
                      sections[pageIndex].imageUrl = event.target.value;
                      if (event.target.value) {
                        sections[pageIndex].imageFileId = "";
                      }
                      setData((prev) => ({ ...prev, sections }));
                    }}
                    placeholder="URL materi gambar"
                    className="input"
                  />

                  <div className="flex flex-wrap items-center gap-2">
                    <label
                      htmlFor={`page-image-upload-${pageNumber}`}
                      className="cursor-pointer rounded bg-[#173B64] px-3 py-1 text-xs font-semibold text-white"
                    >
                      + Gambar Utama
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        const sections = [...data.sections];
                        sections[pageIndex] = {
                          ...sections[pageIndex],
                          imageUrl: "",
                          imageFileId: "",
                        };
                        setData((prev) => ({ ...prev, sections }));
                      }}
                      className="rounded bg-rose-600 px-3 py-1 text-xs font-semibold text-white"
                    >
                      - Hapus Gambar Utama
                    </button>
                    {section.imageFileId || section.imageUrl ? (
                      <span className="text-xs text-emerald-700">Gambar utama halaman ini sudah terisi.</span>
                    ) : (
                      <span className="text-xs text-slate-600">Belum ada gambar utama untuk halaman ini.</span>
                    )}
                  </div>

                  <input
                    id={`page-image-upload-${pageNumber}`}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="input"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) {
                        void uploadSectionImage(pageIndex, file);
                      }
                    }}
                  />

                  {section.imageFileId || section.imageUrl ? (
                    <div className="rounded border border-[#A3C4EB] bg-white p-2">
                      <p className="mb-2 text-xs font-semibold text-[#173B64]">Thumbnail Gambar Halaman</p>
                      <Image
                        src={section.imageFileId ? `/api/images/${section.imageFileId}` : section.imageUrl}
                        alt={section.heading || `Thumbnail halaman ${pageNumber}`}
                        width={320}
                        height={180}
                        className="h-40 w-auto max-w-full rounded border border-black/10 object-contain"
                      />
                    </div>
                  ) : null}

                  <div className="flex flex-wrap gap-2 border-t border-black/10 pt-2">
                    <button type="button" onClick={() => addAudioForPage(pageNumber)} className="rounded bg-[#173B64] px-3 py-1 text-xs font-semibold text-white">
                      + Tambah Audio Materi
                    </button>
                    <button type="button" onClick={() => addTextBlockForPage(pageNumber)} className="rounded bg-[#4C8EE2] px-3 py-1 text-xs font-semibold text-white">
                      + Tambah Teks Penjelasan
                    </button>
                    <button type="button" onClick={() => addTitleBlockForPage(pageNumber)} className="rounded bg-[#173B64] px-3 py-1 text-xs font-semibold text-white">
                      + Tambah Judul
                    </button>
                    <button type="button" onClick={() => addQuizForPage(pageNumber)} className="rounded bg-[#173B64] px-3 py-1 text-xs font-semibold text-white">
                      + Tambah Soal & Jawaban
                    </button>
                    <button type="button" onClick={() => addExerciseForPage(pageNumber)} className="rounded bg-[#4C8EE2] px-3 py-1 text-xs font-semibold text-white">
                      + Tambah Latihan Interaktif
                    </button>
                    <button type="button" onClick={() => addImageBlockForPage(pageNumber)} className="rounded bg-[#173B64] px-3 py-1 text-xs font-semibold text-white">
                      + Tambah Gambar
                    </button>
                    <button type="button" onClick={() => addKenapaBlockForPage(pageNumber)} className="rounded bg-[#4C8EE2] px-3 py-1 text-xs font-semibold text-white">
                      + Tambah Blok Kenapa
                    </button>
                    <button type="button" onClick={() => addTableBlockForPage(pageNumber)} className="rounded bg-[#4C8EE2] px-3 py-1 text-xs font-semibold text-white">
                      + Tambah Tabel
                    </button>
                    <button type="button" onClick={() => addRoleplayForPage(pageNumber)} className="rounded bg-[#173B64] px-3 py-1 text-xs font-semibold text-white">
                      + Add Roleplay
                    </button>
                  </div>

                  <div className="space-y-2 rounded border border-dashed border-[#A3C4EB] bg-[#F6FAFF] p-3">
                    <p className="text-xs font-semibold text-[#173B64]">Urutan Konten Halaman (geser untuk mengurutkan)</p>
                    {pageFlowItems.length === 0 ? (
                      <p className="text-xs text-slate-600">Belum ada item konten di halaman ini.</p>
                    ) : (
                      pageFlowItems.map((item, orderIndex) => (
                        <button
                          key={item.key}
                          type="button"
                          draggable
                          onDragStart={() => setDraggingItemKey(item.key)}
                          onDragOver={(event) => event.preventDefault()}
                          onDrop={() => reorderPageFlow(pageNumber, item.key, pageFlowItems)}
                          className="flex w-full items-center justify-between rounded border border-black/10 bg-white px-3 py-2 text-left text-xs text-[#173B64]"
                        >
                          <span>{orderIndex + 1}. {item.label}</span>
                          <span className="text-slate-500">Geser</span>
                        </button>
                      ))
                    )}
                  </div>

                  {pageAudios.map(({ audio, index }) => (
                    <div key={`page-${pageNumber}-audio-${index}`} className="grid gap-2 rounded border border-[#A3C4EB] p-3">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold text-[#173B64]">Audio Materi</p>
                        <button
                          type="button"
                          onClick={() =>
                            setData((prev) => ({ ...prev, audios: prev.audios.filter((_, audioIndex) => audioIndex !== index) }))
                          }
                          className="rounded bg-rose-600 px-2 py-1 text-xs font-semibold text-white"
                        >
                          Hapus
                        </button>
                      </div>
                      <RichTextEditor
                        value={audio.title}
                        onChange={(value) => {
                          const audios = [...data.audios];
                          audios[index].title = value;
                          setData((prev) => ({ ...prev, audios }));
                        }}
                        placeholder="Judul audio"
                        className="input min-h-12"
                      />
                      <RichTextEditor
                        value={audio.scriptText}
                        onChange={(value) => {
                          const audios = [...data.audios];
                          audios[index].scriptText = value;
                          setData((prev) => ({ ...prev, audios }));
                        }}
                        placeholder="Naskah dialog (dipakai untuk tombol audio saat tanpa file)"
                        className="input min-h-20"
                      />
                      <input
                        value={audio.audioUrl}
                        onChange={(event) => {
                          const audios = [...data.audios];
                          audios[index].audioUrl = event.target.value;
                          if (event.target.value) {
                            audios[index].audioFileId = "";
                          }
                          setData((prev) => ({ ...prev, audios }));
                        }}
                        placeholder="URL file audio (opsional)"
                        className="input"
                      />
                      <input
                        type="file"
                        accept="audio/mpeg,audio/mp3,audio/wav,audio/ogg,audio/webm"
                        className="input"
                        onChange={(event) => {
                          const file = event.target.files?.[0];
                          if (file) {
                            void uploadAudioFile(index, file);
                          }
                        }}
                      />
                    </div>
                  ))}

                  {pageTitles.map(({ titleBlock, index }) => (
                    <div key={`page-${pageNumber}-title-${index}`} className="grid gap-2 rounded border border-[#A3C4EB] p-3">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold text-[#173B64]">Judul Besar</p>
                        <button
                          type="button"
                          onClick={() =>
                            setData((prev) => ({
                              ...prev,
                              titleBlocks: prev.titleBlocks.filter((_, titleIndex) => titleIndex !== index),
                            }))
                          }
                          className="rounded bg-rose-600 px-2 py-1 text-xs font-semibold text-white"
                        >
                          Hapus
                        </button>
                      </div>
                      <RichTextEditor
                        value={titleBlock.content}
                        onChange={(value) => {
                          const titleBlocks = [...data.titleBlocks];
                          titleBlocks[index].content = value;
                          setData((prev) => ({ ...prev, titleBlocks }));
                        }}
                        placeholder="Isi judul besar"
                        className="input min-h-16 text-xl font-black text-[#173B64]"
                      />
                    </div>
                  ))}

                  {pageTexts.map(({ textBlock, index }) => (
                    <div key={`page-${pageNumber}-text-${index}`} className="grid gap-2 rounded border border-[#A3C4EB] p-3">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold text-[#173B64]">Teks Penjelasan Tambahan</p>
                        <button
                          type="button"
                          onClick={() =>
                            setData((prev) => ({
                              ...prev,
                              textBlocks: prev.textBlocks.filter((_, textIndex) => textIndex !== index),
                            }))
                          }
                          className="rounded bg-rose-600 px-2 py-1 text-xs font-semibold text-white"
                        >
                          Hapus
                        </button>
                      </div>
                      <RichTextEditor
                        value={textBlock.content}
                        onChange={(value) => {
                          const textBlocks = [...data.textBlocks];
                          textBlocks[index].content = value;
                          setData((prev) => ({ ...prev, textBlocks }));
                        }}
                        placeholder="Isi teks penjelasan"
                        className="input min-h-20"
                      />
                    </div>
                  ))}

                  {pageQuizzes.map(({ quiz, index }) => (
                    <div key={`page-${pageNumber}-quiz-${index}`} className="grid gap-2 rounded border border-[#A3C4EB] p-3">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold text-[#173B64]">Soal & Jawaban</p>
                        <button
                          type="button"
                          onClick={() =>
                            setData((prev) => ({ ...prev, quizzes: prev.quizzes.filter((_, quizIndex) => quizIndex !== index) }))
                          }
                          className="rounded bg-rose-600 px-2 py-1 text-xs font-semibold text-white"
                        >
                          Hapus
                        </button>
                      </div>
                      <RichTextEditor
                        value={quiz.question}
                        onChange={(value) => {
                          const quizzes = [...data.quizzes];
                          quizzes[index].question = value;
                          setData((prev) => ({ ...prev, quizzes }));
                        }}
                        placeholder="Pertanyaan (opsional jika ada gambar)"
                        className="input min-h-12"
                      />
                      <input
                        value={quiz.questionImageUrl}
                        onChange={(event) => {
                          const quizzes = [...data.quizzes];
                          quizzes[index].questionImageUrl = event.target.value;
                          if (event.target.value) {
                            quizzes[index].questionImageFileId = "";
                          }
                          setData((prev) => ({ ...prev, quizzes }));
                        }}
                        placeholder="URL gambar untuk soal (opsional)"
                        className="input"
                      />
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          className="input"
                          onChange={(event) => {
                            const file = event.target.files?.[0];
                            if (file) {
                              void uploadQuizQuestionImage(index, file);
                            }
                          }}
                        />
                        {(quiz.questionImageFileId || quiz.questionImageUrl) ? (
                          <button
                            type="button"
                            onClick={() => {
                              const quizzes = [...data.quizzes];
                              quizzes[index].questionImageUrl = "";
                              quizzes[index].questionImageFileId = "";
                              setData((prev) => ({ ...prev, quizzes }));
                            }}
                            className="rounded bg-rose-600 px-3 py-1 text-xs font-semibold text-white"
                          >
                            - Hapus Gambar Soal
                          </button>
                        ) : null}
                      </div>
                      {(quiz.questionImageFileId || quiz.questionImageUrl) ? (
                        <Image
                          src={quiz.questionImageFileId ? `/api/images/${quiz.questionImageFileId}` : quiz.questionImageUrl}
                          alt="Gambar soal"
                          width={320}
                          height={180}
                          className="h-40 w-auto max-w-full rounded border border-black/10 object-contain"
                        />
                      ) : null}
                      <RichTextEditor
                        value={quiz.answer}
                        onChange={(value) => {
                          const quizzes = [...data.quizzes];
                          quizzes[index].answer = value;
                          setData((prev) => ({ ...prev, quizzes }));
                        }}
                        placeholder="Jawaban"
                        className="input min-h-12"
                      />
                    </div>
                  ))}

                  {pageExercises.map(({ exercise, index }) => (
                    <div key={`page-${pageNumber}-exercise-${index}`} className="grid gap-2 rounded border border-[#A3C4EB] p-3">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold text-[#173B64]">Latihan Interaktif</p>
                        <button
                          type="button"
                          onClick={() =>
                            setData((prev) => ({
                              ...prev,
                              exercises: prev.exercises.filter((_, exerciseIndex) => exerciseIndex !== index),
                            }))
                          }
                          className="rounded bg-rose-600 px-2 py-1 text-xs font-semibold text-white"
                        >
                          Hapus
                        </button>
                      </div>
                      <RichTextEditor
                        value={exercise.prompt}
                        onChange={(value) => {
                          const exercises = [...data.exercises];
                          exercises[index].prompt = value;
                          setData((prev) => ({ ...prev, exercises }));
                        }}
                        placeholder="Soal latihan (opsional jika ada gambar)"
                        className="input min-h-20"
                      />
                      <input
                        value={exercise.promptImageUrl}
                        onChange={(event) => {
                          const exercises = [...data.exercises];
                          exercises[index].promptImageUrl = event.target.value;
                          if (event.target.value) {
                            exercises[index].promptImageFileId = "";
                          }
                          setData((prev) => ({ ...prev, exercises }));
                        }}
                        placeholder="URL gambar untuk latihan (opsional)"
                        className="input"
                      />
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          className="input"
                          onChange={(event) => {
                            const file = event.target.files?.[0];
                            if (file) {
                              void uploadExercisePromptImage(index, file);
                            }
                          }}
                        />
                        {(exercise.promptImageFileId || exercise.promptImageUrl) ? (
                          <button
                            type="button"
                            onClick={() => {
                              const exercises = [...data.exercises];
                              exercises[index].promptImageUrl = "";
                              exercises[index].promptImageFileId = "";
                              setData((prev) => ({ ...prev, exercises }));
                            }}
                            className="rounded bg-rose-600 px-3 py-1 text-xs font-semibold text-white"
                          >
                            - Hapus Gambar Latihan
                          </button>
                        ) : null}
                      </div>
                      {(exercise.promptImageFileId || exercise.promptImageUrl) ? (
                        <Image
                          src={exercise.promptImageFileId ? `/api/images/${exercise.promptImageFileId}` : exercise.promptImageUrl}
                          alt="Gambar latihan"
                          width={320}
                          height={180}
                          className="h-40 w-auto max-w-full rounded border border-black/10 object-contain"
                        />
                      ) : null}
                      <RichTextEditor
                        value={exercise.expectedAnswer}
                        onChange={(value) => {
                          const exercises = [...data.exercises];
                          exercises[index].expectedAnswer = value;
                          setData((prev) => ({ ...prev, exercises }));
                        }}
                        placeholder="Jawaban benar"
                        className="input min-h-12"
                      />
                      <RichTextEditor
                        value={exercise.hint}
                        onChange={(value) => {
                          const exercises = [...data.exercises];
                          exercises[index].hint = value;
                          setData((prev) => ({ ...prev, exercises }));
                        }}
                        placeholder="Hint (opsional)"
                        className="input min-h-12"
                      />
                    </div>
                  ))}

                  {pageImageBlocks.map(({ imageBlock, index }) => (
                    <div key={`page-${pageNumber}-image-${index}`} className="grid gap-2 rounded border border-[#A3C4EB] p-3">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold text-[#173B64]">Dialog (Gambar awal & reveal)</p>
                        <button
                          type="button"
                          onClick={() =>
                            setData((prev) => ({
                              ...prev,
                              imageBlocks: prev.imageBlocks.filter((_, imageIndex) => imageIndex !== index),
                            }))
                          }
                          className="rounded bg-rose-600 px-2 py-1 text-xs font-semibold text-white"
                        >
                          Hapus
                        </button>
                      </div>
                      <input
                        value={imageBlock.imageUrl}
                        onChange={(event) => {
                          const imageBlocks = [...data.imageBlocks];
                          imageBlocks[index].imageUrl = event.target.value;
                          if (event.target.value) {
                            imageBlocks[index].imageFileId = "";
                          }
                          setData((prev) => ({ ...prev, imageBlocks }));
                        }}
                        placeholder="URL gambar flow"
                        className="input"
                      />
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="input"
                        onChange={(event) => {
                          const file = event.target.files?.[0];
                          if (file) {
                            void uploadImageBlockFile(index, file);
                          }
                        }}
                      />
                      {imageBlock.imageFileId || imageBlock.imageUrl ? (
                        <Image
                          src={imageBlock.imageFileId ? `/api/images/${imageBlock.imageFileId}` : imageBlock.imageUrl}
                          alt={`Gambar dialog awal halaman ${pageNumber}`}
                          width={320}
                          height={180}
                          className="h-40 w-auto max-w-full rounded border border-black/10 object-contain"
                        />
                      ) : null}

                      <hr className="border-dashed" />
                      <p className="text-xs font-semibold text-[#173B64]">Gambar Reveal (setelah diklik)</p>
                      <input
                        value={imageBlock.revealImageUrl}
                        onChange={(event) => {
                          const imageBlocks = [...data.imageBlocks];
                          imageBlocks[index].revealImageUrl = event.target.value;
                          if (event.target.value) {
                            imageBlocks[index].revealImageFileId = "";
                          }
                          setData((prev) => ({ ...prev, imageBlocks }));
                        }}
                        placeholder="URL gambar reveal"
                        className="input"
                      />
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="input"
                        onChange={(event) => {
                          const file = event.target.files?.[0];
                          if (file) {
                            void uploadImageBlockRevealFile(index, file);
                          }
                        }}
                      />
                      {(imageBlock.revealImageFileId || imageBlock.revealImageUrl) ? (
                        <div className="flex flex-wrap items-center gap-2">
                          <Image
                            src={imageBlock.revealImageFileId ? `/api/images/${imageBlock.revealImageFileId}` : imageBlock.revealImageUrl}
                            alt={`Gambar reveal dialog halaman ${pageNumber}`}
                            width={320}
                            height={180}
                            className="h-40 w-auto max-w-full rounded border border-black/10 object-contain"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const imageBlocks = [...data.imageBlocks];
                              imageBlocks[index].revealImageUrl = "";
                              imageBlocks[index].revealImageFileId = "";
                              setData((prev) => ({ ...prev, imageBlocks }));
                            }}
                            className="rounded bg-rose-600 px-3 py-1 text-xs font-semibold text-white"
                          >
                            - Hapus Gambar Reveal
                          </button>
                        </div>
                      ) : null}
                    </div>
                  ))}

                  {pageTableBlocks.map(({ tableBlock, index }) => (
                    <div key={`page-${pageNumber}-table-${index}`} className="grid gap-2 rounded border border-[#A3C4EB] p-3">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold text-[#173B64]">Tabel</p>
                        <button
                          type="button"
                          onClick={() =>
                            setData((prev) => ({
                              ...prev,
                              tableBlocks: prev.tableBlocks.filter((_, tableIndex) => tableIndex !== index),
                            }))
                          }
                          className="rounded bg-rose-600 px-2 py-1 text-xs font-semibold text-white"
                        >
                          Hapus
                        </button>
                      </div>

                      <RichTextEditor
                        value={tableBlock.title}
                        onChange={(value) => {
                          const tableBlocks = [...data.tableBlocks];
                          tableBlocks[index].title = value;
                          setData((prev) => ({ ...prev, tableBlocks }));
                        }}
                        placeholder="Judul tabel (opsional), contoh: Kosa Kata"
                        className="input min-h-12"
                      />

                      <textarea
                        value={tableBlock.rawPaste}
                        onChange={(event) => {
                          const tableBlocks = [...data.tableBlocks];
                          tableBlocks[index].rawPaste = event.target.value;
                          setData((prev) => ({ ...prev, tableBlocks }));
                        }}
                        onPaste={(event) => {
                          const pastedText = event.clipboardData.getData("text");
                          const currentValue = tableBlock.rawPaste;
                          const nextValue = [currentValue, pastedText].filter(Boolean).join("\n");
                          setTimeout(() => applyCopiedTableText(index, nextValue, "Canva", false), 0);
                        }}
                        placeholder={"Paste langsung dari Canva di sini (header + semua baris).\\nContoh:\\nNo\tKata\tFurigana\tArti\\n1\t進捗\tしんちょく\tKemajuan"}
                        className="input min-h-28"
                      />
                      <button
                        type="button"
                        onClick={() => applyCopiedTableText(index, tableBlock.rawPaste, "Canva")}
                        className="w-fit rounded bg-[#173B64] px-3 py-1 text-xs font-semibold text-white"
                      >
                        Gunakan Paste Canva
                      </button>

                      <textarea
                        value={tableBlock.rawPasteSpreadsheet}
                        onChange={(event) => {
                          const tableBlocks = [...data.tableBlocks];
                          tableBlocks[index].rawPasteSpreadsheet = event.target.value;
                          setData((prev) => ({ ...prev, tableBlocks }));
                        }}
                        onPaste={(event) => {
                          const pastedText = event.clipboardData.getData("text");
                          const currentValue = tableBlock.rawPasteSpreadsheet;
                          const nextValue = [currentValue, pastedText].filter(Boolean).join("\n");
                          setTimeout(() => applyCopiedTableText(index, nextValue, "Excel/Spreadsheet", false), 0);
                        }}
                        placeholder={"Paste dari Excel/Spreadsheet di sini (header + semua baris).\\nContoh:\\nNo\tKata\tFurigana\tArti\\n1\t進捗\tしんちょく\tKemajuan"}
                        className="input min-h-28"
                      />
                      <button
                        type="button"
                        onClick={() => applyCopiedTableText(index, tableBlock.rawPasteSpreadsheet, "Excel/Spreadsheet")}
                        className="w-fit rounded bg-[#4C8EE2] px-3 py-1 text-xs font-semibold text-white"
                      >
                        Gunakan Paste Excel/Spreadsheet
                      </button>

                      <textarea
                        value={tableBlock.columnsText}
                        onChange={(event) => {
                          const tableBlocks = [...data.tableBlocks];
                          tableBlocks[index].columnsText = event.target.value;
                          setData((prev) => ({ ...prev, tableBlocks }));
                        }}
                        placeholder="Header kolom: bisa pakai |, TAB, atau spasi. Contoh: No Kata Furigana Arti"
                        className="input min-h-14"
                      />

                      <textarea
                        value={tableBlock.rowsText}
                        onChange={(event) => {
                          const tableBlocks = [...data.tableBlocks];
                          tableBlocks[index].rowsText = event.target.value;
                          setData((prev) => ({ ...prev, tableBlocks }));
                        }}
                        placeholder={"Isi baris tabel. Satu baris per data. Kolom bisa dipisah |, TAB, atau spasi.\\nContoh:\\n1 進捗 しんちょく Kemajuan\\n2 現在 げんざい Sekarang/saat ini"}
                        className="input min-h-28"
                      />

                      <p className="text-xs text-slate-600">Tips: format copy-paste dari Canva biasanya langsung terbaca. Jika arti punya banyak kata, sistem akan gabungkan sisanya ke kolom terakhir.</p>
                    </div>
                  ))}

                  {pageKenapaBlocks.map(({ kenapaBlock, index }) => (
                    <div key={`page-${pageNumber}-kenapa-${index}`} className="grid gap-2 rounded border border-[#A3C4EB] p-3">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold text-[#173B64]">Kenapa? ※ klik untuk mengetahui jawaban!</p>
                        <button
                          type="button"
                          onClick={() =>
                            setData((prev) => ({
                              ...prev,
                              kenapaBlocks: prev.kenapaBlocks.filter((_, kenapaIndex) => kenapaIndex !== index),
                            }))
                          }
                          className="rounded bg-rose-600 px-2 py-1 text-xs font-semibold text-white"
                        >
                          Hapus
                        </button>
                      </div>
                      <RichTextEditor
                        value={kenapaBlock.revealText}
                        onChange={(value) => {
                          const kenapaBlocks = [...data.kenapaBlocks];
                          kenapaBlocks[index].revealText = value;
                          setData((prev) => ({ ...prev, kenapaBlocks }));
                        }}
                        placeholder="Teks jawaban yang akan ditampilkan setelah diklik"
                        className="input min-h-20"
                      />
                      <input
                        value={kenapaBlock.revealImageUrl}
                        onChange={(event) => {
                          const kenapaBlocks = [...data.kenapaBlocks];
                          kenapaBlocks[index].revealImageUrl = event.target.value;
                          if (event.target.value) {
                            kenapaBlocks[index].revealImageFileId = "";
                          }
                          setData((prev) => ({ ...prev, kenapaBlocks }));
                        }}
                        placeholder="URL gambar jawaban (opsional)"
                        className="input"
                      />
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          className="input"
                          onChange={(event) => {
                            const file = event.target.files?.[0];
                            if (file) {
                              void uploadKenapaRevealImage(index, file);
                            }
                          }}
                        />
                        {(kenapaBlock.revealImageFileId || kenapaBlock.revealImageUrl) ? (
                          <button
                            type="button"
                            onClick={() => {
                              const kenapaBlocks = [...data.kenapaBlocks];
                              kenapaBlocks[index].revealImageUrl = "";
                              kenapaBlocks[index].revealImageFileId = "";
                              setData((prev) => ({ ...prev, kenapaBlocks }));
                            }}
                            className="rounded bg-rose-600 px-3 py-1 text-xs font-semibold text-white"
                          >
                            - Hapus Gambar Jawaban
                          </button>
                        ) : null}
                      </div>
                      {(kenapaBlock.revealImageFileId || kenapaBlock.revealImageUrl) ? (
                        <Image
                          src={kenapaBlock.revealImageFileId ? `/api/images/${kenapaBlock.revealImageFileId}` : kenapaBlock.revealImageUrl}
                          alt="Gambar jawaban Kenapa"
                          width={320}
                          height={180}
                          className="h-40 w-auto max-w-full rounded border border-black/10 object-contain"
                        />
                      ) : null}
                    </div>
                  ))}

                  {pageRoleplays.map(({ roleplay, index }) => (
                    <div key={`page-${pageNumber}-roleplay-${index}`} className="grid gap-2 rounded border border-[#A3C4EB] bg-[#F6FAFF] p-3">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold text-[#173B64]">Roleplay A/B</p>
                        <button
                          type="button"
                          onClick={() =>
                            setData((prev) => ({
                              ...prev,
                              roleplays: prev.roleplays.filter((_, roleplayIndex) => roleplayIndex !== index),
                            }))
                          }
                          className="rounded bg-rose-600 px-2 py-1 text-xs font-semibold text-white"
                        >
                          Hapus
                        </button>
                      </div>

                      <RichTextEditor
                        value={roleplay.situationText}
                        onChange={(value) => {
                          const roleplays = [...data.roleplays];
                          roleplays[index].situationText = value;
                          setData((prev) => ({ ...prev, roleplays }));
                        }}
                        placeholder="Judul/situasi roleplay (opsional), contoh: Role Play 1"
                        className="input min-h-12"
                      />

                      <div className="rounded border border-[#A3C4EB]/60 bg-[#FFF7CC] p-2">
                        <p className="mb-1 text-xs font-black text-[#173B64]">Peran A</p>
                        <RichTextEditor
                          value={roleplay.roleAInstruction}
                          onChange={(value) => {
                            const roleplays = [...data.roleplays];
                            roleplays[index].roleAInstruction = value;
                            setData((prev) => ({ ...prev, roleplays }));
                          }}
                          placeholder="Instruksi untuk peran A"
                          className="input min-h-20"
                        />
                      </div>

                      <div className="rounded border border-[#A3C4EB]/60 bg-[#D8F4EE] p-2">
                        <p className="mb-1 text-xs font-black text-[#173B64]">Peran B</p>
                        <RichTextEditor
                          value={roleplay.roleBInstruction}
                          onChange={(value) => {
                            const roleplays = [...data.roleplays];
                            roleplays[index].roleBInstruction = value;
                            setData((prev) => ({ ...prev, roleplays }));
                          }}
                          placeholder="Instruksi untuk peran B"
                          className="input min-h-20"
                        />
                      </div>
                    </div>
                  ))}
                </>
              ) : null}
            </div>
          );
        })}
      </section>

      <button
        type="submit"
        disabled={
          loading ||
          uploadingSectionIndex !== null ||
          uploadingCover ||
          uploadingAudioIndex !== null ||
          uploadingImageBlockIndex !== null ||
          uploadingImageBlockRevealIndex !== null ||
          uploadingQuizImageIndex !== null ||
          uploadingExerciseImageIndex !== null ||
          uploadingKenapaImageIndex !== null
        }
        className="rounded bg-[#173B64] px-5 py-2 font-semibold text-white disabled:opacity-60"
      >
        {loading
          ? "Menyimpan..."
          : uploadingSectionIndex !== null ||
              uploadingCover ||
              uploadingAudioIndex !== null ||
              uploadingImageBlockIndex !== null ||
              uploadingImageBlockRevealIndex !== null ||
              uploadingQuizImageIndex !== null ||
              uploadingExerciseImageIndex !== null ||
              uploadingKenapaImageIndex !== null
            ? "Tunggu upload file selesai..."
            : mode === "create"
              ? "Simpan Materi"
              : "Ubah Materi"}
      </button>

      {message ? <p className="text-sm text-rose-600">{message}</p> : null}
      {uploadMessage ? <p className="text-sm text-emerald-700">{uploadMessage}</p> : null}
    </form>
  );
}
