"use client";

import { useState, ChangeEvent, FormEvent, ReactNode, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  BookOpen,
  User,
  DollarSign,
  FileText,
  Layers,
} from "lucide-react";
import { FieldError } from "@/components/ui/status-dialog";
import { useErrorDialog } from "@/components/providers/GlobalErrorProvider";
import {
  extractErrorDetails,
  extractErrorMessage,
  isValidHttpUrl,
  parseApiResponse,
  validateImageFile,
} from "@/app/lib/errorHandler";

/* ============================
   TYPES
============================ */

type CourseLevel = "Beginner" | "Intermediate" | "Advanced";
type CourseStatus = "Draft" | "Published" | "Completed" | "Upcoming" | "Ongoing";

interface CourseForm {
  title: string;
  category: string;
  level: CourseLevel;
  price: string;
  discountPrice: string;
  duration: string;
  language: string;
  shortDescription: string;
  description: string;
  learnings: string;
  requirements: string;
  instructorName: string;
  instructorRole: string;
  instructorBio: string;
  instructorLinkedIn: string;
  instructorPortfolio: string;
  syllabusLink: string;
  previewVideoLink: string;
  resourceLink: string;
  status: CourseStatus;
}

type CourseFieldKey = keyof CourseForm | "thumbnail" | "instructorImage";
type CourseErrors = Partial<Record<CourseFieldKey, string>>;

function validateCourseForm(
  form: CourseForm,
  thumbnail: File | null,
  instructorImage: File | null
): CourseErrors {
  const errors: CourseErrors = {};

  if (!form.title.trim()) {
    errors.title = "Course title is required.";
  } else if (form.title.trim().length < 3) {
    errors.title = "Course title must be at least 3 characters.";
  }

  const thumbError = validateImageFile(thumbnail, {
    required: true,
    maxSizeMB: 5,
    label: "Course thumbnail",
  });
  if (thumbError) errors.thumbnail = thumbError;

  const instructorImgError = validateImageFile(instructorImage, {
    required: false,
    maxSizeMB: 5,
    label: "Instructor image",
  });
  if (instructorImgError) errors.instructorImage = instructorImgError;

  const hasPrice = form.price.trim() !== "";
  const hasDiscount = form.discountPrice.trim() !== "";
  const parsedPrice = hasPrice ? Number(form.price) : null;
  const parsedDiscount = hasDiscount ? Number(form.discountPrice) : null;

  if (hasPrice && (Number.isNaN(parsedPrice) || (parsedPrice ?? 0) < 0)) {
    errors.price = "Enter a valid non-negative price.";
  }

  if (hasDiscount && (Number.isNaN(parsedDiscount) || (parsedDiscount ?? 0) < 0)) {
    errors.discountPrice = "Enter a valid non-negative discount price.";
  } else if (
    parsedPrice !== null &&
    parsedDiscount !== null &&
    !Number.isNaN(parsedPrice) &&
    !Number.isNaN(parsedDiscount) &&
    parsedDiscount > parsedPrice
  ) {
    errors.discountPrice = "Discount price cannot be greater than price.";
  }

  const urlFields: Array<[keyof CourseForm, string]> = [
    ["syllabusLink", "Syllabus link"],
    ["previewVideoLink", "Preview video link"],
    ["resourceLink", "Resource link"],
    ["instructorLinkedIn", "LinkedIn URL"],
    ["instructorPortfolio", "Portfolio URL"],
  ];

  for (const [key, label] of urlFields) {
    if (!isValidHttpUrl(form[key])) {
      errors[key] = `${label} must be a valid http:// or https:// URL.`;
    }
  }

  return errors;
}

export default function CreateCoursePage() {
  const router = useRouter();
  const { showError, showSuccess } = useErrorDialog();
  const [loading, setLoading] = useState<boolean>(false);

  const [form, setForm] = useState<CourseForm>({
    title: "",
    category: "",
    level: "Beginner",
    price: "",
    discountPrice: "",
    duration: "",
    language: "English",
    shortDescription: "",
    description: "",
    learnings: "",
    requirements: "",
    instructorName: "",
    instructorRole: "",
    instructorBio: "",
    instructorLinkedIn: "",
    instructorPortfolio: "",
    syllabusLink: "",
    previewVideoLink: "",
    resourceLink: "",
    status: "Draft",
  });

  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [instructorImage, setInstructorImage] = useState<File | null>(null);
  const [touched, setTouched] = useState<Partial<Record<CourseFieldKey, boolean>>>({});
  const [errors, setErrors] = useState<CourseErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  /* ============================
     HANDLERS
  ============================ */

  const revalidate = (
    nextForm: CourseForm,
    nextThumb: File | null,
    nextInstImg: File | null,
    fieldsToUpdate: CourseFieldKey[]
  ) => {
    const allErrors = validateCourseForm(nextForm, nextThumb, nextInstImg);
    setErrors((prev) => {
      const next = { ...prev };
      for (const field of fieldsToUpdate) {
        next[field] = allErrors[field];
      }
      return next;
    });
  };

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const field = e.target.name as keyof CourseForm;
    const nextForm = { ...form, [field]: e.target.value };
    setForm(nextForm);
    setFormError(null);

    const fieldsToCheck: CourseFieldKey[] =
      field === "price" || field === "discountPrice"
        ? ["price", "discountPrice"]
        : [field];

    if (touched[field] || e.target.value.trim().length > 0) {
      revalidate(nextForm, thumbnail, instructorImage, fieldsToCheck);
    }
  };

  const handleBlur = (field: CourseFieldKey) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    revalidate(form, thumbnail, instructorImage, [field]);
  };

  const retryRef = useRef<() => void>(() => {});

  const submitCourse = async () => {
    if (!thumbnail) return;
    try {
      setLoading(true);
      setFormError(null);

      const formData = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        formData.append(key, value);
      });
      formData.append("thumbnail", thumbnail);
      if (instructorImage) {
        formData.append("instructorImage", instructorImage);
      }

      const res = await fetch("/api/course", {
        method: "POST",
        body: formData,
      });

      await parseApiResponse(res, "Failed to create course.");

      showSuccess({
        title: "Course Created",
        message: `"${form.title}" has been created successfully.`,
        confirmLabel: "Go to Dashboard",
        onConfirm: () => {
          router.push("/dashboard");
        },
      });
    } catch (error: unknown) {
      const message = extractErrorMessage(error, "Something went wrong.");
      setFormError(message);
      showError({
        title: "Course Creation Failed",
        message,
        details: extractErrorDetails(error),
        onRetry: () => retryRef.current(),
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    retryRef.current = () => {
      void submitCourse();
    };
  });

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const validationErrors = validateCourseForm(
      form,
      thumbnail,
      instructorImage
    );
    const allTouched: Partial<Record<CourseFieldKey, boolean>> = {
      title: true,
      thumbnail: true,
      instructorImage: true,
      price: true,
      discountPrice: true,
      syllabusLink: true,
      previewVideoLink: true,
      resourceLink: true,
      instructorLinkedIn: true,
      instructorPortfolio: true,
    };
    setTouched((prev) => ({ ...prev, ...allTouched }));
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      const firstError = Object.values(validationErrors).find(Boolean);
      setFormError("Please resolve the highlighted validation errors before saving.");
      showError({
        title: "Validation Error",
        message: firstError ?? "Please check the form fields and try again.",
      });
      return;
    }

    await submitCourse();
  };

  /* ============================
     UI
  ============================ */

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 to-orange-50 p-4 sm:p-6 md:p-8">
      <div className="max-w-6xl mx-auto bg-white rounded-3xl shadow-xl p-4 sm:p-6 md:p-10">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-orange-600 mb-6 md:mb-10">
          Create New Course
        </h1>

        <form
          onSubmit={handleSubmit}
          className="space-y-8 md:space-y-12"
          noValidate
        >
          <Section title="Basic Information" icon={<BookOpen size={20} />}>
            <Input
              label="Course Title *"
              name="title"
              value={form.title}
              onChange={handleChange}
              onBlur={() => handleBlur("title")}
              error={touched.title ? errors.title : undefined}
              required
            />
            <Input
              label="Category"
              name="category"
              value={form.category}
              onChange={handleChange}
            />
            <Select
              label="Level"
              name="level"
              value={form.level}
              onChange={handleChange}
              options={["Beginner", "Intermediate", "Advanced"]}
            />
            <Input
              type="file"
              accept="image/*"
              label="Thumbnail *"
              error={touched.thumbnail ? errors.thumbnail : undefined}
              onFileChange={(file) => {
                setThumbnail(file);
                setTouched((prev) => ({ ...prev, thumbnail: true }));
                setFormError(null);
                revalidate(form, file, instructorImage, ["thumbnail"]);
              }}
            />
          </Section>

          <Section title="Pricing & Details" icon={<DollarSign size={20} />}>
            <Input
              label="Price ($)"
              name="price"
              type="number"
              value={form.price}
              onChange={handleChange}
              onBlur={() => handleBlur("price")}
              error={touched.price ? errors.price : undefined}
            />
            <Input
              label="Discount Price ($)"
              name="discountPrice"
              type="number"
              value={form.discountPrice}
              onChange={handleChange}
              onBlur={() => handleBlur("discountPrice")}
              error={touched.discountPrice ? errors.discountPrice : undefined}
            />
            <Input
              label="Duration"
              name="duration"
              value={form.duration}
              onChange={handleChange}
            />
            <Select
              label="Language"
              name="language"
              value={form.language}
              onChange={handleChange}
              options={["English", "Tamil", "Hindi"]}
            />
          </Section>

          <Section title="Course Content" icon={<FileText size={20} />}>
            <Textarea
              label="Short Description"
              name="shortDescription"
              value={form.shortDescription}
              onChange={handleChange}
            />
            <Textarea
              label="Full Description"
              name="description"
              value={form.description}
              onChange={handleChange}
            />
            <Textarea
              label="What You Will Learn"
              name="learnings"
              value={form.learnings}
              onChange={handleChange}
            />
            <Textarea
              label="Requirements"
              name="requirements"
              value={form.requirements}
              onChange={handleChange}
            />
          </Section>

          <Section title="Course Syllabus & Resources" icon={<Layers size={20} />}>
            <Input
              label="Syllabus Link"
              name="syllabusLink"
              value={form.syllabusLink}
              onChange={handleChange}
              onBlur={() => handleBlur("syllabusLink")}
              error={touched.syllabusLink ? errors.syllabusLink : undefined}
            />
            <Input
              label="Preview Video Link"
              name="previewVideoLink"
              value={form.previewVideoLink}
              onChange={handleChange}
              onBlur={() => handleBlur("previewVideoLink")}
              error={touched.previewVideoLink ? errors.previewVideoLink : undefined}
            />
            <Input
              label="Resource Link"
              name="resourceLink"
              value={form.resourceLink}
              onChange={handleChange}
              onBlur={() => handleBlur("resourceLink")}
              error={touched.resourceLink ? errors.resourceLink : undefined}
            />
          </Section>

          <Section title="Instructor Details" icon={<User size={20} />}>
            <Input
              label="Instructor Name"
              name="instructorName"
              value={form.instructorName}
              onChange={handleChange}
            />
            <Input
              label="Instructor Role"
              name="instructorRole"
              value={form.instructorRole}
              onChange={handleChange}
            />
            <Textarea
              label="Instructor Bio"
              name="instructorBio"
              value={form.instructorBio}
              onChange={handleChange}
            />
            <Input
              label="LinkedIn"
              name="instructorLinkedIn"
              value={form.instructorLinkedIn}
              onChange={handleChange}
              onBlur={() => handleBlur("instructorLinkedIn")}
              error={
                touched.instructorLinkedIn
                  ? errors.instructorLinkedIn
                  : undefined
              }
            />
            <Input
              label="Portfolio"
              name="instructorPortfolio"
              value={form.instructorPortfolio}
              onChange={handleChange}
              onBlur={() => handleBlur("instructorPortfolio")}
              error={
                touched.instructorPortfolio
                  ? errors.instructorPortfolio
                  : undefined
              }
            />
            <Input
              type="file"
              accept="image/*"
              label="Instructor Image"
              error={touched.instructorImage ? errors.instructorImage : undefined}
              onFileChange={(file) => {
                setInstructorImage(file);
                setTouched((prev) => ({ ...prev, instructorImage: true }));
                revalidate(form, thumbnail, file, ["instructorImage"]);
              }}
            />
            <Select
              label="Status"
              name="status"
              value={form.status}
              onChange={handleChange}
              options={["Draft", "Published", "Completed", "Upcoming", "Ongoing"]}
            />
          </Section>

          {formError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto bg-gradient-to-r from-orange-500 to-yellow-400 text-white px-6 sm:px-10 py-3 rounded-xl font-semibold shadow-lg hover:scale-105 disabled:opacity-60 transition cursor-pointer"
            >
              {loading ? "Saving..." : "Create Course"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ============================
   REUSABLE COMPONENTS
============================ */

interface SectionProps {
  title: string;
  icon: ReactNode;
  children: ReactNode;
}

function Section({ title, icon, children }: SectionProps) {
  return (
    <section className="bg-white border border-orange-200 rounded-3xl p-4 sm:p-6 md:p-8 shadow-sm">
      <h2 className="flex items-center gap-3 text-lg sm:text-xl md:text-2xl font-semibold text-orange-600 mb-4 md:mb-8">
        <span className="bg-orange-100 p-2 rounded-lg">{icon}</span>
        {title}
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        {children}
      </div>
    </section>
  );
}

interface InputProps {
  label: string;
  name?: string;
  type?: string;
  accept?: string;
  value?: string;
  required?: boolean;
  error?: string;
  onChange?: (e: ChangeEvent<HTMLInputElement>) => void;
  onBlur?: () => void;
  onFileChange?: (file: File | null) => void;
}

function Input({
  label,
  type = "text",
  accept,
  name,
  value,
  required,
  error,
  onChange,
  onBlur,
  onFileChange,
}: InputProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-gray-600">{label}</label>
      {type === "file" ? (
        <input
          type="file"
          accept={accept}
          onChange={(e) => onFileChange?.(e.target.files?.[0] ?? null)}
          aria-invalid={Boolean(error)}
          className={`border rounded-lg px-4 py-2 ${
            error ? "border-red-500 bg-red-50/40" : "border-orange-300"
          }`}
        />
      ) : (
        <input
          type={type}
          name={name}
          value={value}
          required={required}
          onChange={onChange}
          onBlur={onBlur}
          aria-invalid={Boolean(error)}
          className={`border rounded-lg px-4 py-3 focus:ring-2 outline-none transition ${
            error
              ? "border-red-500 focus:ring-red-200"
              : "border-orange-400 focus:ring-orange-400"
          }`}
        />
      )}
      <FieldError message={error} />
    </div>
  );
}

interface TextareaProps {
  label: string;
  name: string;
  value: string;
  onChange: (e: ChangeEvent<HTMLTextAreaElement>) => void;
}

function Textarea({ label, name, value, onChange }: TextareaProps) {
  return (
    <div className="flex flex-col gap-2 md:col-span-2">
      <label className="text-sm font-medium text-gray-600">{label}</label>
      <textarea
        name={name}
        value={value}
        onChange={onChange}
        rows={4}
        className="border border-orange-500 rounded-lg px-4 py-3 focus:ring-2 focus:ring-orange-400 outline-none"
      />
    </div>
  );
}

interface SelectProps {
  label: string;
  name: string;
  value: string;
  options: string[];
  onChange: (e: ChangeEvent<HTMLSelectElement>) => void;
}

function Select({ label, name, value, options, onChange }: SelectProps) {
  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-medium text-gray-600">{label}</label>
      <select
        name={name}
        value={value}
        onChange={onChange}
        className="border border-orange-400 rounded-lg px-4 py-3 focus:ring-2 focus:ring-orange-400 outline-none"
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </div>
  );
}
