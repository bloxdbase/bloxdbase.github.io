import React from "react";
import { Link } from "react-router-dom";
import { FileText } from "lucide-react";

export default function Terms() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <div className="mb-8 flex items-center gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10">
          <FileText className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Terms of Service</h1>
          <p className="text-sm text-muted-foreground">Last updated: October 13, 2026</p>
        </div>
      </div>

      <div className="space-y-6 text-sm leading-relaxed text-muted-foreground">
        <section>
          <h2 className="mb-2 text-base font-semibold text-foreground">1. Acceptance of Terms</h2>
          <p>By accessing or using BloxdBase ("the Service"), you agree to be bound by these Terms of Service. If you do not agree to these terms, you may not use the Service.</p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-foreground">2. The Service</h2>
          <p>BloxdBase is a community hub for Bloxd.io players to download mods, texture packs, and schematics, and to write Bloxd.io scripts using an in-browser code editor. The Service is not affiliated with or endorsed by Bloxd.io.</p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-foreground">3. Accounts</h2>
          <p>You may need an account to use certain features. You are responsible for maintaining the confidentiality of your account and for all activity that occurs under your account. You must provide accurate information and be at least 13 years old (or the minimum age of digital consent in your country).</p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-foreground">4. User Content</h2>
          <p>You retain ownership of content you upload (mods, texture packs, schematics, scripts). By submitting content you grant BloxdBase a non-exclusive, worldwide license to host, display, and distribute it through the Service. You may only upload content you have the right to share, and you may not upload malicious or harmful code.</p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-foreground">5. Acceptable Use</h2>
          <p>You agree not to misuse the Service, including: attempting to disrupt or compromise its security, scraping or reselling its content, impersonating others, or using it to violate any applicable law or the Bloxd.io terms of service.</p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-foreground">6. Termination</h2>
          <p>We may suspend or terminate your access to the Service at any time for violation of these terms or for any other reason. You may stop using the Service at any time.</p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-foreground">7. Disclaimer</h2>
          <p>The Service is provided "as is" without warranties of any kind. User-generated content (mods, scripts, packs) is provided by its authors and is used at your own risk.</p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-foreground">8. Limitation of Liability</h2>
          <p>To the maximum extent permitted by law, BloxdBase shall not be liable for any indirect, incidental, or consequential damages arising from your use of the Service.</p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-foreground">9. Changes</h2>
          <p>We may update these terms from time to time. Continued use of the Service after changes take effect constitutes acceptance of the revised terms.</p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-foreground">10. Contact</h2>
          <p>
            Questions about these terms? Join our{" "}
            <a href="https://dc.gg/bloxdbase" target="_blank" rel="noreferrer" className="text-primary hover:underline">Discord community</a> or use the in-app feedback form.
          </p>
        </section>
      </div>

      <div className="mt-10 border-t border-border pt-6 text-sm">
        <Link to="/" className="text-primary hover:underline">← Back to BloxdBase</Link>
        <span className="mx-2 text-muted-foreground">·</span>
        <Link to="/privacy" className="text-primary hover:underline">Privacy Policy</Link>
      </div>
    </div>
  );
}
