"use client";

import { useEffect } from "react";
import {
  motion,
  stagger,
  useAnimate,
  useReducedMotion,
} from "framer-motion";
import { cn } from "@/lib/utils";

type Props = {
  words: string;
  className?: string;
  filter?: boolean;
  duration?: number;
};

/**
 * Aceternity UI — Text Generate Effect.
 * Kata muncul satu per satu dengan efek blur.
 */
export function TextGenerateEffect({
  words,
  className,
  filter = true,
  duration = 0.6,
}: Props) {
  const [scope, animate] = useAnimate();
  const reducedMotion = useReducedMotion();
  const wordsArray = words.split(" ");

  useEffect(() => {
    if (reducedMotion) return;
    animate(
      "span",
      { opacity: 1, filter: filter ? "blur(0px)" : "none" },
      { duration, delay: stagger(0.12) },
    );
  }, [animate, duration, filter, reducedMotion, scope]);

  return (
    <motion.h1
      ref={scope}
      className={cn("font-bold tracking-tight", className)}
    >
      {wordsArray.map((word, index) => (
        <motion.span
          key={`${word}-${index}`}
          className={reducedMotion ? "inline-block" : "inline-block opacity-0"}
          style={
            reducedMotion || !filter
              ? undefined
              : { filter: "blur(10px)" }
          }
        >
          {word}&nbsp;
        </motion.span>
      ))}
    </motion.h1>
  );
}
