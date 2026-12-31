"use client";

import React from "react";

const line = { stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const GLASS = "M7.5 3h9l.6 5.2a5.1 5.1 0 01-10.2 0zM12 13.3V21M8.5 21h7";

const ICONS = {
  leaf: <path {...line} d="M5 19c0-9 5-14 15-15 0 10-5 15-12 14.5M5 21c.6-4.5 3.5-8.5 8.5-11" />,
  cutlery: <path {...line} d="M7 3v18M4 3v4.5a3 3 0 006 0V3M17 21v-7M17 14c-2.2 0-3-1.5-3-4.5C14 5.5 15.5 3 17 3z" />,
  glass: <path {...line} d={`${GLASS}M7 7.5h10`} />,
  noGlass: <path {...line} d={`${GLASS}M4 4l16 16`} />,
};

interface ChoiceToggleProps<T extends string> {
  legend: string;
  name: string;
  options: { value: T; text: string; icon: keyof typeof ICONS }[];
  value: T | "";
  onChange: (value: T) => void;
  /** The guest tried to send the reply without choosing. */
  missing: boolean;
}

/** Two answers side by side. The gold mark slides to the chosen one; until then neither is. */
export default function ChoiceToggle<T extends string>({ legend, name, options, value, onChange, missing }: ChoiceToggleProps<T>) {
  const chosen = options.findIndex((option) => option.value === value);
  return (
    <fieldset>
      <legend className="mb-2 block text-[13px] font-medium text-[#4A4633]">{legend}</legend>
      <div
        className={`relative grid grid-cols-2 rounded-2xl border bg-[#F4EEE2] p-1 transition ${
          missing ? "border-[#C4705F] ring-4 ring-[#C4705F]/15" : "border-[#E4DAC6]"
        }`}
      >
        <span
          aria-hidden="true"
          className={`absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-xl bg-linear-to-br from-[#94702F] to-[#7E5C22] shadow-[0_8px_16px_-8px_rgba(161,124,58,0.9)] transition duration-300 ease-out ${
            chosen === 1 ? "translate-x-full" : ""
          } ${chosen === -1 ? "opacity-0" : ""}`}
        />
        {options.map((option) => (
          <label
            key={option.value}
            className={`relative flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-1 text-[13px] font-semibold whitespace-nowrap transition duration-300 has-focus-visible:ring-2 has-focus-visible:ring-[#B4914F] max-[359px]:text-xs ${
              option.value === value ? "text-white" : "text-[#6B6656] hover:text-[#33312C]"
            }`}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            <svg aria-hidden="true" className="size-[18px] shrink-0 max-[359px]:size-4" fill="none" viewBox="0 0 24 24">
              {ICONS[option.icon]}
            </svg>
            {option.text}
          </label>
        ))}
      </div>
      {missing && (
        <p role="alert" className="mt-1.5 text-xs text-[#9B3B2E]">
          Please choose one.
        </p>
      )}
    </fieldset>
  );
}
