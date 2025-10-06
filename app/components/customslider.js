import React, { useState, useRef, useEffect } from "react";

// CustomRangeSlider.jsx
// Default export: CustomRangeSlider
// Props:
// - min (number) - minimum value
// - max (number) - maximum value
// - step (number) - step value
// - initialLeft (number) - initial left handle value
// - initialRight (number) - initial right handle value
// - onChange (fn) - called with { left, right }

export const CustomRangeSlider = ({
  min = 0,
  max = 100,
  step = 1,
  initialLeft = 20,
  initialRight = 80,
  onChange = () => {},
}) => {
  const [left, setLeft] = useState(Math.min(initialLeft, initialRight));
  const [right, setRight] = useState(Math.max(initialLeft, initialRight));
  const rangeRef = useRef(null);

  // Keep callers informed
  useEffect(() => {
    onChange({ left, right });
  }, [left, right]);

  // Calculate percent positions for styling the filled track
  const valueToPercent = (value) => ((value - min) / (max - min)) * 100;

  const leftPercent = valueToPercent(left);
  const rightPercent = valueToPercent(right);

  return (
    <div className="w-full max-w-2xl mx-auto p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="text-sm text-slate-600">Min: {min}</div>
        <div className="text-sm text-slate-600">Max: {max}</div>
      </div>

      <div className="relative py-8">
        {/* Labels above thumbs */}
        <div
          className="absolute -top-1 left-0 w-full pointer-events-none"
          aria-hidden
        >
          <div
            className="relative"
            style={{ height: 0 }}
          >
            <div
              className="absolute -translate-x-1/2 px-2 py-1 rounded-2xl text-xs font-medium shadow select-none"
              style={{ left: `${leftPercent}%`, background: "white" }}
            >
              {left}
            </div>

            <div
              className="absolute -translate-x-1/2 px-2 py-1 rounded-2xl text-xs font-medium shadow select-none"
              style={{ left: `${rightPercent}%`, background: "white" }}
            >
              {right}
            </div>
          </div>
        </div>

        {/* Track background */}
        <div className="relative h-2 rounded-full bg-slate-200" ref={rangeRef}>
          {/* Filled range */}
          <div
            className="absolute h-2 rounded-full"
            style={{
              left: `${leftPercent}%`,
              width: `${Math.max(0, rightPercent - leftPercent)}%`,
              background: "linear-gradient(90deg, #7c3aed, #06b6d4)",
            }}
          />

          {/* Invisible native range inputs for accessibility and handles */}
          <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={left}
            onChange={(e) => {
              const val = Math.min(Number(e.target.value), right - step);
              setLeft(val);
            }}
            className="absolute -top-3 w-full h-8 appearance-none pointer-events-auto bg-transparent"
            style={{
              // Make the slider thumbs visible and styled using CSS variables
            }}
            aria-label="Lower value"
          />

          <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={right}
            onChange={(e) => {
              const val = Math.max(Number(e.target.value), left + step);
              setRight(val);
            }}
            className="absolute -top-3 w-full h-8 appearance-none pointer-events-auto bg-transparent"
            aria-label="Upper value"
          />
        </div>
        </div>

        {/* Tiny helper: show current range */}
        <div className="mt-3 text-xs text-slate-600">
          Waarde: <span className="font-medium">{right}</span>
        </div>

      {/* Minimal styling for input thumbs via styled JSX to keep single-file */}
      <style jsx>{`
        input[type=range] {
          -webkit-appearance: none;
          appearance: none;
          height: 0; /* hide native track */
        }

        input[type=range]::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 20px;
          height: 20px;
          border-radius: 9999px;
          border: 4px solid white;
          box-shadow: 0 2px 6px rgba(0,0,0,0.15);
          background: linear-gradient(180deg, #fff, #f1f5f9);
          cursor: pointer;
        }

        input[type=range]::-moz-range-thumb {
          width: 20px;
          height: 20px;
          border-radius: 9999px;
          border: 4px solid white;
          box-shadow: 0 2px 6px rgba(0,0,0,0.15);
          background: linear-gradient(180deg, #fff, #f1f5f9);
          cursor: pointer;
        }

        /* Make the thumbs easier to drag on mobile */
        input[type=range] {
          padding: 10px 0;
        }
      `}</style>
    </div>
  );
}
