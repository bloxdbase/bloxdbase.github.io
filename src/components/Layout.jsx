import React from "react";
import { Outlet, useOutlet, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import DiscordIcon from "@/components/DiscordIcon";
import { Gamepad2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import MobileHeader from "@/components/MobileHeader";
import BottomNav from "@/components/BottomNav";
import FeedbackBubble from "@/components/FeedbackBubble";

function AnimatedOutlet() {
  const location = useLocation();
  const outlet = useOutlet();
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, x: 16 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -16 }}
        transition={{ duration: 0.22, ease: "easeOut" }}
      >
        {outlet}
      </motion.div>
    </AnimatePresence>
  );
}

export default function Layout() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <MobileHeader />
      <main className="flex-1 mx-auto max-w-7xl w-full px-4 sm:px-6 py-8 pb-28 md:pb-12 overflow-x-hidden">
        <AnimatedOutlet />
      </main>
      <footer className="hidden md:block border-t border-border mt-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 text-sm text-muted-foreground flex flex-col sm:flex-row justify-between gap-2">
          <span>BloxdBase — Community hub for Bloxd.io creators</span>
          <span className="flex items-center gap-4">
            <a href="https://dc.gg/bloxdbase" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:text-foreground">
              <DiscordIcon className="h-4 w-4" /> Discord
            </a>
            <a href="https://bloxd.io/player/BloxdBase" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:text-foreground">
              <Gamepad2 className="h-4 w-4" /> BloxdBase
            </a>
            <span>Built on Base44</span>
          </span>
        </div>
      </footer>
      <BottomNav />
      <FeedbackBubble />
    </div>
  );
}
