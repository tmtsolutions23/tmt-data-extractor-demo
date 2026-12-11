import type { Metadata } from "next";
import VoiceTest from "./VoiceTest";

export const metadata: Metadata = {
  title: "Voice test",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <VoiceTest />;
}
