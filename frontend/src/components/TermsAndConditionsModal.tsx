"use client";

import React from "react";
import { CheckCircle2, FileText, X } from "lucide-react";

interface TermsAndConditionsModalProps {
  isOpen: boolean;
  onAccept: () => void;
  onClose: () => void;
}

export function TermsAndConditionsModal({
  isOpen,
  onAccept,
  onClose,
}: TermsAndConditionsModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/75 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tc-modal-title"
    >
      <div className="bg-white text-slate-900 rounded-3xl max-w-2xl w-full max-h-[88vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 id="tc-modal-title" className="text-base sm:text-lg font-extrabold text-slate-900">
                Terms &amp; Conditions – Software Usage
              </h2>
              <p className="text-[11px] text-slate-500">
                Please read carefully before proceeding with payment
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-4 text-xs sm:text-sm text-slate-700 leading-relaxed">
          <p className="font-bold text-slate-900">Welcome to Our Software!</p>
          <p>
            Please read these Terms &amp; Conditions carefully before using our software. By
            accessing, registering, or using this software, you agree to follow and comply with
            the terms mentioned below.
          </p>

          <div>
            <h3 className="font-bold text-slate-900 mb-1">1. Acceptance of Terms</h3>
            <p>
              By clicking the &quot;I Agree&quot; or &quot;Accept Terms &amp; Conditions&quot; button,
              you confirm that you have read, understood, and accepted all the terms and conditions
              of this software.
            </p>
          </div>

          <div>
            <h3 className="font-bold text-slate-900 mb-1">2. User Responsibility</h3>
            <ul className="list-disc pl-5 space-y-1">
              <li>Users must provide accurate information while registering or using the software.</li>
              <li>Users are responsible for maintaining the confidentiality of their login credentials.</li>
              <li>Users must not share their account access with unauthorized persons.</li>
              <li>Users are responsible for all activities performed through their accounts.</li>
            </ul>
          </div>

          <div>
            <h3 className="font-bold text-slate-900 mb-1">3. Permitted Use</h3>
            <ul className="list-disc pl-5 space-y-1">
              <li>The software must be used only for lawful purposes.</li>
              <li>Users must not misuse, modify, copy, distribute, or reverse-engineer the software without written permission.</li>
              <li>Users must not use the software for fraudulent, harmful, or unauthorized activities.</li>
              <li>Users must respect the intellectual property rights of the software owner.</li>
            </ul>
          </div>

          <div>
            <h3 className="font-bold text-slate-900 mb-1">4. Account Security</h3>
            <p>
              Users are responsible for keeping their account information and passwords secure.
              Please notify the software administrator immediately if you suspect unauthorized
              access to your account.
            </p>
          </div>

          <div>
            <h3 className="font-bold text-slate-900 mb-1">5. Intellectual Property Rights</h3>
            <p>
              All software content, designs, graphics, logos, features, source code, and other
              materials are the property of the software owner or its respective licensors.
              Unauthorized copying, reproduction, or distribution is prohibited.
            </p>
          </div>

          <div>
            <h3 className="font-bold text-slate-900 mb-1">6. Privacy and Data Protection</h3>
            <p>
              User information may be collected and processed to provide and improve software
              services. Personal information will be handled according to the applicable Privacy
              Policy and data protection laws.
            </p>
          </div>

          <div>
            <h3 className="font-bold text-slate-900 mb-1">7. Software Updates and Changes</h3>
            <p>
              We reserve the right to update, modify, add, or remove software features at any time
              to improve functionality, security, or performance.
            </p>
          </div>

          <div>
            <h3 className="font-bold text-slate-900 mb-1">8. Service Availability</h3>
            <p>
              We will make reasonable efforts to keep the software available. However, uninterrupted
              access cannot be guaranteed. Temporary interruptions may occur due to maintenance,
              technical issues, or circumstances beyond our control. Any corrections found in the
              software can be brought into our notice and that will be rectified within 30 days&apos;
              time.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-100">
            <h3 className="font-bold text-slate-900 mb-1.5">
              9. Configuration requirement to run the software
            </h3>
            <p className="mb-2">
              XYZ Software requires the following hardware specification for running the software
              smoothly:
            </p>
            <ol className="list-decimal pl-5 space-y-1 font-medium text-slate-800">
              <li>RAM - 8 GB</li>
              <li>Processor - i5 with 10th generation</li>
              <li>HD - Free space 100 GB</li>
              <li>System type - 64-bit operating system</li>
              <li>Graphic Card - 2 GB</li>
            </ol>
          </div>

          <div>
            <h3 className="font-bold text-slate-900 mb-1">10. Language Options</h3>
            <p>
              The software has two Language options— Hindi and English. Selecting the language will
              only play Animations/ videos in the respective language. Other activities and
              interaction will be in English or appropriate language only.
            </p>
          </div>

          <div>
            <h3 className="font-bold text-slate-900 mb-1">11. Limitation of Liability</h3>
            <p>
              The software owner shall not be responsible for indirect damages, data loss, business
              interruption, or losses arising from the improper use of the software, to the extent
              permitted by applicable law.
            </p>
          </div>

          <div>
            <h3 className="font-bold text-slate-900 mb-1">12. Suspension or Termination</h3>
            <p>
              We reserve the right to suspend or terminate user access if a user violates these
              Terms &amp; Conditions or misuses the software.
            </p>
          </div>

          <div>
            <h3 className="font-bold text-slate-900 mb-1">13. Changes to Terms &amp; Conditions</h3>
            <p>
              We reserve the right to revise these Terms &amp; Conditions whenever necessary. Updated
              terms will be published within the software or on our website.
            </p>
          </div>

          <div>
            <h3 className="font-bold text-slate-900 mb-1">14. Governing Law</h3>
            <p>
              These Terms &amp; Conditions shall be governed by the applicable laws of the
              jurisdiction in which the software owner operates.
            </p>
          </div>

          <div>
            <h3 className="font-bold text-slate-900 mb-1">15. Contact Information</h3>
            <p>
              For questions, complaints, or support regarding these Terms &amp; Conditions, please
              contact our support team through the official website or designated support email.
            </p>
          </div>

          <p className="font-bold text-slate-900 pt-1">
            By clicking &quot;I Agree&quot;, you acknowledge that you have read, understood, and
            agreed to all the above Terms &amp; Conditions and agree to use the software responsibly.
          </p>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onAccept}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold shadow-sm flex items-center gap-2 cursor-pointer transition-colors"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>I Agree &amp; Accept Terms</span>
          </button>
        </div>
      </div>
    </div>
  );
}
