import React, { useState, useRef, useEffect } from "react";
import './style-components.css';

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
  initial = 50,
  step = 1,
  title='',
  onChange = () => {},
}) => {
  const [left, setLeft] = useState(initial);
  const [right, setRight] = useState(max + 10);
  // plus 10 is a hack to make is slide completely to the right, fine for now
  const [currentValue, setcurrentValue] = useState(initial);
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
    <div className="slider-component">
      <label>{title}:</label>
      <div className="custom-slider-wrapper">
            <div className="min-max-display">Min: {min}</div>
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
                setcurrentValue(val);
              }}
              aria-label="Lower value"
            />

            <div className="min-max-display">Max: {max}</div>


          {/* Tiny helper: show current range */}
          <div className="mt-3 text-xs text-slate-600">
          <span className="value-display"> Waarde: {currentValue}</span>
          </div>
      </div>
    </div>
  );
}
