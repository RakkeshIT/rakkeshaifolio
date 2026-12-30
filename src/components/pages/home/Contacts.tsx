"use client";
import React, { useEffect, useRef, useState } from "react";
import { ROLE } from "@/data/profile";
import ProfileCard from "@/components/shared/ProfileCard";
import ProfilePhoto from "@/assets/profile-badge.webp";
import Link from "next/link";
import { coreAPI } from "@/services/coreAPI";
import Spinner from "@/components/shared/Spinner";
import MessageSentDialog from "@/components/shared/dialogs/MessageSentDialog";
import { FieldError } from "@/components/ui/status-dialog";
import { useErrorDialog } from "@/components/providers/GlobalErrorProvider";
import {
  extractErrorDetails,
  extractErrorMessage,
  isValidEmail,
} from "@/lib/errorHandler";

type FormProps = {
  email: string;
  message: string;
};

type FormErrors = Partial<Record<keyof FormProps, string>>;

function validateContactForm(values: FormProps): FormErrors {
  const errors: FormErrors = {};

  if (!values.email.trim()) {
    errors.email = "Email address is required.";
  } else if (!isValidEmail(values.email)) {
    errors.email = "Please enter a valid email address (e.g. name@example.com).";
  }

  if (!values.message.trim()) {
    errors.message = "Please enter your message.";
  } else if (values.message.trim().length < 10) {
    errors.message = `Message must be at least 10 characters (${values.message.trim().length}/10).`;
  }

  return errors;
}

const Contacts = () => {
  const { showError } = useErrorDialog();
  const [form, setForm] = useState<FormProps>({
    email: "",
    message: "",
  });
  const [touched, setTouched] = useState<Partial<Record<keyof FormProps, boolean>>>({});
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const [showDialog, setShowDialog] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    const field = name as keyof FormProps;
    const nextForm = { ...form, [field]: value };
    setForm(nextForm);

    if (touched[field] || value.trim().length > 0) {
      const nextErrors = validateContactForm(nextForm);
      setErrors((prev) => ({ ...prev, [field]: nextErrors[field] }));
    }
  };

  const handleBlur = (
    e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const field = e.target.name as keyof FormProps;
    setTouched((prev) => ({ ...prev, [field]: true }));
    const nextErrors = validateContactForm(form);
    setErrors((prev) => ({ ...prev, [field]: nextErrors[field] }));
  };

  const retrySubmitRef = useRef<() => void>(() => {});

  const submitContact = async () => {
    setLoading(true);
    try {
      const res = await coreAPI.post("/api/contact", form);
      if (res.status >= 200 && res.status < 300) {
        setShowDialog(true);
        setForm({ email: "", message: "" });
        setTouched({});
        setErrors({});
      }
    } catch (error: unknown) {
      showError({
        title: "Failed to Send Message",
        message: extractErrorMessage(
          error,
          "Unable to send your message right now. Please try again."
        ),
        details: extractErrorDetails(error),
        onRetry: () => retrySubmitRef.current(),
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    retrySubmitRef.current = () => {
      void submitContact();
    };
  });

  // Contact Form
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationErrors = validateContactForm(form);
    setTouched({ email: true, message: true });
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    await submitContact();
  };

  // DialogBox Closing
  const handloDialogClose = () => {
    setShowDialog(false);
  };

  return (
    <>
      <div
        className="relative w-screen left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] min-h-screen overflow-hidden bg-black px-4 pt-32 pb-10 md:pt-28 before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:z-10 before:h-28 before:bg-linear-to-b before:from-black before:from-65% before:to-transparent flex flex-col md:flex-row items-center justify-around gap-10 text-white"
      >
        {loading && (
          <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/50 backdrop-blur-md">
            <div className="flex w-[85%] max-w-100 flex-col items-center gap-4 bg-white/10 border border-white/20 px-6 sm:px-10 py-8 rounded-2xl shadow-2xl">
              <Spinner size={36} className="text-white" />

              <h1 className="text-lg font-semibold text-white">
                Sending your message...
              </h1>

              <p className="text-sm text-gray-300 text-center">
                Thanks for reaching out 💙 <br />
                Please wait a moment.
              </p>
            </div>
          </div>
        )}

        {showDialog && !loading && (
          <MessageSentDialog
            showDialog={showDialog}
            close={handloDialogClose}
          />
        )}

        {/* LEFT — PROFILE */}
        <div>
          <ProfileCard
            name="Rakkesh Kumar K"
            role={ROLE}
            image={ProfilePhoto}
          />
        </div>

        {/* RIGHT — CONTACT CARD */}
        <div className="w-full max-w-md bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 shadow-xl">
          <h1 className="text-2xl font-bold text-center">Get In Touch</h1>
          <p className="text-center text-gray-300 text-sm mt-1">
            You can use these links or send me a message
          </p>

          {/* LINKS */}
          <div className="mt-6 space-y-3 text-sm">
            <Link
              href="tel:+919025377342"
              className="flex justify-between bg-white/5 hover:bg-white/10 px-4 py-3 rounded-xl transition"
            >
              <span>📞 Phone</span>
              <span className="text-blue-400">Call</span>
            </Link>

            <Link
              href="mailto:rakkeshit@gmail.com"
              className="flex justify-between bg-white/5 hover:bg-white/10 px-4 py-3 rounded-xl transition"
            >
              <span>📧 Email</span>
              <span className="text-blue-400">Send</span>
            </Link>

            <Link
              href="https://www.linkedin.com/in/rakkeshit/"
              className="flex justify-between bg-white/5 hover:bg-white/10 px-4 py-3 rounded-xl transition"
            >
              <span>💼 LinkedIn</span>
              <span className="text-blue-400">Visit</span>
            </Link>

            <Link
              href="https://github.com/RakkeshIT"
              className="flex justify-between bg-white/5 hover:bg-white/10 px-4 py-3 rounded-xl transition"
            >
              <span>🐙 GitHub</span>
              <span className="text-blue-400">Repo</span>
            </Link>
          </div>

          {/* CONTACT FORM */}
          <form className="mt-6 space-y-3" onSubmit={handleSubmit} noValidate>
            <div>
              <input
                type="email"
                placeholder="Your Email"
                name="email"
                value={form.email}
                onChange={handleChange}
                onBlur={handleBlur}
                aria-invalid={Boolean(touched.email && errors.email)}
                aria-describedby={errors.email ? "contact-email-error" : undefined}
                className={`w-full px-4 py-2 rounded-lg bg-black/40 border focus:outline-none transition ${
                  touched.email && errors.email
                    ? "border-red-500 focus:border-red-400"
                    : "border-white/20 focus:border-blue-500"
                }`}
              />
              {touched.email && (
                <FieldError
                  id="contact-email-error"
                  message={errors.email}
                  className="text-red-400"
                />
              )}
            </div>

            <div>
              <textarea
                rows={3}
                placeholder="Your Message"
                name="message"
                value={form.message}
                onChange={handleChange}
                onBlur={handleBlur}
                aria-invalid={Boolean(touched.message && errors.message)}
                aria-describedby={errors.message ? "contact-message-error" : undefined}
                className={`w-full px-4 py-2 rounded-lg bg-black/40 border focus:outline-none resize-none transition ${
                  touched.message && errors.message
                    ? "border-red-500 focus:border-red-400"
                    : "border-white/20 focus:border-blue-500"
                }`}
              />
              {touched.message && (
                <FieldError
                  id="contact-message-error"
                  message={errors.message}
                  className="text-red-400"
                />
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 transition font-semibold cursor-pointer"
            >
              {loading ? "Sending..." : "Send Message"}
            </button>
          </form>
        </div>
      </div>
    </>
  );
};

export default Contacts;
