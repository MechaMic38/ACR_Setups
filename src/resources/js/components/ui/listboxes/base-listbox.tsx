import { Fragment, type Key, type ReactNode } from 'react';

import {
    Listbox as HeadlessListbox,
    ListboxButton,
    ListboxOption,
    ListboxOptions,
    Transition,
} from '@headlessui/react';
import { FiChevronRight } from 'react-icons/fi';

import { cn } from '@/lib/utils';

export interface BaseListboxProps<T> {
    options: T[];
    selectedOption: T | null;
    placeholder?: string;
    error?: string | null;
    disabled?: boolean;
    buttonClassName?: string;
    onChange: (option: T | null) => void;

    getOptionKey: (option: T) => Key;
    renderOption: (option: T) => ReactNode;
}

export default function BaseListbox<T>({
    options,
    selectedOption,
    placeholder = 'Select an option',
    error = null,
    disabled = false,
    buttonClassName = '',
    onChange,
    getOptionKey,
    renderOption,
}: BaseListboxProps<T>) {
    return (
        <HeadlessListbox
            value={selectedOption}
            onChange={onChange}
            disabled={disabled}
        >
            <div className="relative">
                {/* Selected Option */}
                <ListboxButton
                    aria-invalid={!!error}
                    className={cn(
                        `cursor-pointer flex w-full min-w-0 items-center justify-between gap-2 rounded-lg border bg-surfaceContainer px-4 py-2 text-onSurface focus:border-primary focus:ring-1 focus:ring-primary disabled:cursor-not-allowed`,
                        error ? 'border-error' : 'border-surfaceContainerHigh',
                        buttonClassName,
                    )}
                >
                    {selectedOption !== null ? (
                        <div className="flex min-w-0 items-center gap-2">
                            {renderOption(selectedOption)}
                        </div>
                    ) : (
                        <span className="truncate">{placeholder}</span>
                    )}

                    {!disabled && (
                        <FiChevronRight className="h-4 w-4 shrink-0 text-onSurface" />
                    )}
                </ListboxButton>

                {/* Dropdown */}
                <Transition
                    as={Fragment}
                    leave="transition ease-in duration-100"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <ListboxOptions className="absolute z-20 mt-1 max-h-60 w-full overflow-auto rounded-md bg-surfaceContainerHigh py-1 text-base shadow-lg focus:outline-none">
                        {/* Placeholder Option */}
                        <ListboxOption
                            key="placeholder"
                            value={null}
                            className={({ active }) =>
                                cn(
                                    'relative cursor-pointer py-2 pr-10 pl-4 select-none',
                                    active && 'bg-surfaceContainerHighest',
                                )
                            }
                        >
                            {({ selected }) => (
                                <div
                                    className={cn(
                                        'flex items-center gap-2',
                                        selected && 'font-semibold',
                                    )}
                                >
                                    <span className="block truncate">
                                        {placeholder}
                                    </span>
                                </div>
                            )}
                        </ListboxOption>

                        {/* Available Options */}
                        {options.map((option) => (
                            <ListboxOption
                                key={getOptionKey(option)}
                                value={option}
                                className={({ active }) =>
                                    cn(
                                        'relative cursor-pointer py-2 pr-10 pl-4 select-none',
                                        active && 'bg-surfaceContainerHighest',
                                    )
                                }
                            >
                                {({ selected }) => (
                                    <div
                                        className={cn(
                                            'flex min-w-0 items-center gap-2',
                                            selected && 'font-semibold',
                                        )}
                                    >
                                        {renderOption(option)}
                                    </div>
                                )}
                            </ListboxOption>
                        ))}
                    </ListboxOptions>
                </Transition>
            </div>
        </HeadlessListbox>
    );
}
