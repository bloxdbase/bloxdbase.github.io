import React from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import ProviderLogo from "@/components/ProviderLogos";

const PROVIDERS = [
  { id: "google", label: "Google", supported: true },
  { id: "apple", label: "Apple", supported: true },
  { id: "github", label: "GitHub", supported: false },
  { id: "base44", label: "Base44", supported: false },
  { id: "wix", label: "WIX", supported: false },
  { id: "bloxdhub", label: "BloxdHub", supported: false },
  { id: "bloxdforge", label: "BloxdForge", supported: false }
];

export default function OAuthButtons({ returnTo }) {
  const handle = (provider) => {
    if (provider.supported) {
      base44.auth.loginWithProvider(provider.id, returnTo);
    } else {
      toast({
        title: `${provider.label} sign-in coming soon`,
        description: "This provider isn't connected yet. Use Google or Apple for now.",
      });
    }
  };

  return (
    <div className="grid grid-cols-2 gap-2.5 mb-6">
      {PROVIDERS.map((p) => (
        <Button
          key={p.id}
          type="button"
          variant="outline"
          className="h-11 text-sm font-medium bg-background/50 hover:bg-secondary relative"
          onClick={() => handle(p)}
        >
          <ProviderLogo name={p.id} className="w-4 h-4 mr-2" />
          {p.label}
          {!p.supported && <span className="ml-auto text-[10px] font-medium text-muted-foreground/70">soon</span>}
        </Button>
      ))}
    </div>
  );
}
