"use client";

import React, { useMemo } from "react";

interface FlipTextProps {
    className?: string;
    children: string;
    /** Duration of the flip animation in seconds @default 2.2 */
    duration?: number;
    /** Initial delay before animation starts in seconds @default 0 */
    delay?: number;
    /** Whether the animation should loop infinitely @default true */
    loop?: boolean;
    /** Custom separator for splitting text @default " " */
    separator?: string;
    /** Whether all characters should animate together (no stagger) @default false */
    together?: boolean;
}

export function FlipText({
    className,
    children,
    duration = 2.2,
    delay = 0,
    loop = true,
    separator = " ",
    together = false,
}: FlipTextProps) {
    const words = useMemo(() => children.split(separator), [children, separator]);
    const totalChars = children.length;

    const getCharIndex = (wordIndex: number, charIndex: number) => {
        let index = 0;
        for (let i = 0; i < wordIndex; i++) {
            index += words[i].length + (separator === " " ? 1 : separator.length);
        }
        return index + charIndex;
    };

    return (
        <span
            className={"flip-text-wrapper" + (className ? " " + className : "")}
            style={{ display: "inline-block", lineHeight: 1, perspective: "1000px" }}
            aria-label={children}
        >
            {words.map((word, wordIndex) => (
                <span
                    key={wordIndex}
                    aria-hidden="true"
                    style={{ display: "inline-block", whiteSpace: "nowrap", transformStyle: "preserve-3d" }}
                >
                    {word.split("").map((char, charIndex) => {
                        const currentGlobalIndex = getCharIndex(wordIndex, charIndex);
                        let calculatedDelay = delay;
                        if (!together) {
                            const normalizedIndex = currentGlobalIndex / totalChars;
                            const sineValue = Math.sin(normalizedIndex * (Math.PI / 2));
                            calculatedDelay = sineValue * (duration * 0.25) + delay;
                        }
                        return (
                            <span
                                key={charIndex}
                                className="flip-char"
                                data-char={char}
                                style={
                                    {
                                        "--flip-duration": `${duration}s`,
                                        "--flip-delay": `${calculatedDelay}s`,
                                        "--flip-iteration": loop ? "infinite" : "1",
                                    } as React.CSSProperties
                                }
                            >
                                {char}
                            </span>
                        );
                    })}
                    {wordIndex < words.length - 1 && (
                        <span style={{ display: "inline-block" }}>
                            {separator === " " ? "\u00A0" : separator}
                        </span>
                    )}
                </span>
            ))}
        </span>
    );
}

export default FlipText;
