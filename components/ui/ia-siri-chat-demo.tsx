"use client";

import { VoiceChat } from "@/components/ui/ia-siri-chat";

export default function VoiceChatDemo() {
  return (
    <div className="flex flex-col items-center justify-center p-8">
      <VoiceChat
        onStart={() => console.log("Voice recording started")}
        onStop={(duration) => console.log(`Voice recording stopped after ${duration}s`)}
        onVolumeChange={(volume) => console.log(`Volume: ${volume}%`)}
        demoMode={true}
      />
    </div>
  );
}
