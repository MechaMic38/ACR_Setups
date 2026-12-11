import { InputHTMLAttributes, useMemo } from "react";

export default function InputSlider({
    min,
    max,
    step,
    value,
    disabled = false,
    className = "",
    style,
    onChange,
    ...props
}: InputHTMLAttributes<HTMLInputElement>) {
    const percentage = useMemo(() => {
        if (max <= min) return 0;

        return Math.min(
            100,
            Math.max(0, ((value - min) / (max - min)) * 100)
        );
    }, [min, max, value]);

    return (
        <>
            <input
                {...props}
                type="range"
                min={min}
                max={max}
                step={step}
                value={value}
                disabled={disabled}
                onChange={onChange}
                style={{
                    background: `linear-gradient(to right, #CFBDFE 0%, #CFBDFE ${percentage}%, #3A3643 ${percentage}%, #3A3643 100%)`,
                    ...style,
                }}
                className={
                    "appearance-none bg-gray-200 h-1.5 rounded-lg cursor-pointer " +
                    "[&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:bg-outline " +
                    "[&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:bg-outline " +
                    "disabled:cursor-not-allowed disabled:opacity-75 " +
                    className
                }
            />
        </>
    );
}
