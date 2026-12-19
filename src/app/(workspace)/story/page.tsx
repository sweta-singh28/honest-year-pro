import type { Metadata } from "next";
import { StoryView } from "@/components/story-view";

export const metadata: Metadata = { title: "Story" };

export default function StoryPage() {
  return <StoryView />;
}
