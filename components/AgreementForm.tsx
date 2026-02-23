"use client";

import { useState, useMemo } from "react";
import dynamic from "next/dynamic";
import { getAgreementText } from "@/lib/agreement-text";
import { generatePDF } from "@/lib/generate-pdf";

const SignaturePad = dynamic(
  () => import("@/components/SignaturePad"),
  { ssr: false }
);
// Helper to load logo for PDF
const getLogoBase64 = async (url: string): Promise<string | undefined> => {
  try {
    const response = await fetch(url);
    const blob = await response.blob();
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.readAsDataURL(blob);
    });
  } catch (e) {
    console.warn("Logo failed to load", e);
    return undefined;
  }
};

export default function AgreementForm() {
  const [name, setName] = useState("");
  const [signature, setSignature] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const agreementText = useMemo(() => getAgreementText(), []);

  // Validation: Only Name + Signature required
  const isValid =
    name.trim().length > 2 &&
    signature !== null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid || isSubmitting) return;

    setIsSubmitting(true);
    setError(null);

    try {
      const logoBase64 = await getLogoBase64("/logo.png");

      await generatePDF({
        name,
        signature,
        agreementText,
        logoBase64,
      });

      alert("Agreement Signed & PDF Generated!");

      // Reset Form
      setName("");
      setSignature(null);

    } catch (err) {
      console.error(err);
      setError("Failed to generate agreement. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 py-8 px-4 sm:px-6 lg:px-8">
      <form
        onSubmit={handleSubmit}
        className="max-w-xl mx-auto bg-white p-6 sm:p-10 rounded-3xl shadow-xl border border-neutral-100 space-y-8"
      >
        {/* Header */}
        <div className="text-center space-y-2 border-b border-neutral-100 pb-6">
          <img src="/logo.png" alt="Premium Fitness" className="h-10 mx-auto mb-4" />
          <h1 className="text-2xl font-black tracking-tight text-neutral-900 uppercase">
            Membership Agreement
          </h1>
        </div>

        {error && (
          <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg text-center">
            {error}
          </div>
        )}

        {/* Name Input */}
        <div className="group">
          <label className="block text-[10px] font-black uppercase tracking-widest text-neutral-500 mb-1">
            Full Name
          </label>
          <input
            type="text"
            placeholder="e.g. Sarah Smith"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-0 py-2 bg-transparent border-b-2 border-neutral-200 focus:border-red-600 focus:outline-none transition-colors text-lg text-neutral-900 placeholder:text-neutral-300"
          />
        </div>

        {/* Terms */}
        <div className="relative pt-4">
          <label className="absolute top-1 left-2 bg-white px-1 text-[10px] font-bold uppercase text-neutral-400 z-10">
            Terms & Conditions
          </label>
          <div className="h-40 overflow-y-auto border border-neutral-200 rounded-xl p-4 bg-neutral-50 text-xs text-neutral-600 leading-relaxed">
            <pre className="whitespace-pre-wrap font-sans">{agreementText}</pre>
          </div>
        </div>

        {/* Signature */}
        <div>
          <label className="block text-[10px] font-black uppercase tracking-widest text-neutral-500 mb-2">
            Digital Signature
          </label>
          <div className="border-2 border-dashed border-neutral-200 rounded-xl p-1 bg-white">
            <SignaturePad onSignatureChange={setSignature} />
          </div>
        </div>

        {/* Submit */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={!isValid || isSubmitting}
            className="w-full py-4 bg-neutral-900 hover:bg-red-600 text-white font-bold rounded-xl shadow-lg transform active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Generating PDF..." : "Sign & Accept Agreement"}
          </button>

          <p className="text-center text-[10px] text-neutral-400 mt-4">
            By signing, you agree to the Terms & Conditions above.
          </p>
        </div>
      </form>
    </div>
  );
}
