import React from "react";
import { Link } from "react-router-dom";
import { ShieldCheck } from "lucide-react";

export default function Privacy() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <div className="mb-8 flex items-center gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10">
          <ShieldCheck className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Privacy Policy</h1>
          <p className="text-sm text-muted-foreground">Last updated: October 13, 2026</p>
        </div>
      </div>

      <div className="space-y-6 text-sm leading-relaxed text-muted-foreground">
        <section>
          <h2 className="mb-2 text-base font-semibold text-foreground">1. Overview</h2>
          <p>This Privacy Policy explains how BloxdBase ("we", "the Service") collects, uses, and protects your information when you use the Service.</p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-foreground">2. Information We Collect</h2>
          <ul className="list-disc space-y-1 pl-5">
            <li><span className="text-foreground">Account information:</span> your email address and display name when you register or log in.</li>
            <li><span className="text-foreground">Content you submit:</span> mods, texture packs, schematics, scripts, and feedback messages you send us.</li>
            <li><span className="text-foreground">Usage data:</span> basic analytics such as page visits and download counts.</li>
            <li><span className="text-foreground">Discord linked-roles data:</span> when you verify through Discord, we receive your Discord email and username to check whether they match a BloxdBase account, and we send back a "verified" status to Discord.</li>
          </ul>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-foreground">3. How We Use Information</h2>
          <p>We use your information to operate the Service, manage your account, host and display the content you upload, provide the Discord linked-roles verification, and improve BloxdBase. We do not sell your personal information.</p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-foreground">4. Data Sharing</h2>
          <p>Content you publish is visible to other users along with the author name you choose. We share data only with the service providers that operate the platform (hosting, authentication, storage), and with Discord solely as described in section 2. We may disclose information if required by law.</p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-foreground">5. Data Retention & Security</h2>
          <p>We keep your account data for as long as your account exists. We apply industry-standard safeguards to protect it, but no method of transmission or storage is completely secure.</p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-foreground">6. Your Rights</h2>
          <p>You may request access to, correction of, or deletion of your personal data, and you may delete content you have uploaded at any time through the Service. To exercise these rights, contact us through the in-app feedback form or our Discord community.</p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-foreground">7. Children</h2>
          <p>The Service is not directed at children under 13, and we do not knowingly collect their personal information.</p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-foreground">8. Changes</h2>
          <p>We may update this policy from time to time. Continued use of the Service after changes take effect constitutes acceptance of the revised policy.</p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-foreground">9. Contact</h2>
          <p>
            Questions about this policy? Join our{" "}
            <a href="https://dc.gg/bloxdbase" target="_blank" rel="noreferrer" className="text-primary hover:underline">Discord community</a> or use the in-app feedback form.
          </p>
        </section>
      </div>

      <div className="mt-10 border-t border-border pt-6 text-sm">
        <Link to="/" className="text-primary hover:underline">← Back to BloxdBase</Link>
        <span className="mx-2 text-muted-foreground">·</span>
        <Link to="/terms" className="text-primary hover:underline">Terms of Service</Link>
      </div>
    </div>
  );
}
