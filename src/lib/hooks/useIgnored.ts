import { useEffect, useState } from "react";
import { subscribeToIgnored } from "@/lib/firebase/firestore";
import type { IgnoredMovie } from "@/types/filmography";

// The user's "not interested" list. Null until the first snapshot, so
// callers can wait instead of flashing movies that are about to be hidden.
export function useIgnored(userId: string): readonly IgnoredMovie[] | null {
  const [ignored, setIgnored] = useState<readonly IgnoredMovie[] | null>(null);
  useEffect(() => subscribeToIgnored(userId, setIgnored), [userId]);
  return ignored;
}
