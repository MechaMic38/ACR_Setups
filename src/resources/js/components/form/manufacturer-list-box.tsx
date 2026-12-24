import React, { Fragment } from 'react';

import {
    Listbox,
    ListboxButton,
    ListboxOption,
    ListboxOptions,
    Transition,
} from '@headlessui/react';
import { FiChevronRight } from 'react-icons/fi';

import { Manufacturer } from '@/types';

interface ManufacturerListboxProps {
    options: Manufacturer[];
    selectedOption: Manufacturer | null;
    placeholder?: string;
    error?: string | null;
    onChange: (option: Manufacturer | null) => void;
}

export default function ManufacturerListbox({
    options,
    selectedOption,
    placeholder = 'Select a manufacturer',
    error = null,
    onChange,
}: ManufacturerListboxProps) {
    return (
        <Listbox value={selectedOption} onChange={onChange}>
            <div className="relative">
                <ListboxButton
                    className={`flex w-full items-center justify-between rounded-lg border bg-surfaceContainer px-4 py-2 text-onSurface focus:border-primary focus:ring-1 focus:ring-primary ${
                        error ? 'border-error' : 'border-surfaceContainerHigh'
                    }`}
                >
                    {selectedOption ? (
                        <div className="flex items-center gap-2">
                            <img
                                src={selectedOption.imgPath}
                                alt={selectedOption.name}
                                className="h-5 w-5 object-contain"
                            />
                            <span className="truncate">
                                {selectedOption.name}
                            </span>
                        </div>
                    ) : (
                        <span>{placeholder}</span>
                    )}
                    <FiChevronRight className="h-4 w-4 text-onSurface" />
                </ListboxButton>

                <Transition
                    as={Fragment}
                    leave="transition ease-in duration-100"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <ListboxOptions className="absolute z-20 mt-1 max-h-60 w-full overflow-auto rounded-md bg-surfaceContainerHigh py-1 text-base shadow-lg focus:outline-none">
                        <ListboxOption
                            key="all"
                            value={null}
                            className={({ active }) =>
                                `relative cursor-pointer py-2 pr-10 pl-4 select-none ${
                                    active ? 'bg-surfaceContainerHighest' : ''
                                }`
                            }
                        >
                            {({ selected }) => (
                                <div className="flex items-center gap-2">
                                    <span
                                        className={`block truncate ${
                                            selected ? 'font-semibold' : ''
                                        }`}
                                    >
                                        {placeholder}
                                    </span>
                                </div>
                            )}
                        </ListboxOption>
                        {options.map((option) => (
                            <ListboxOption
                                key={option.id}
                                value={option}
                                className={({ active }) =>
                                    `relative cursor-pointer py-2 pr-10 pl-4 select-none ${
                                        active
                                            ? 'bg-surfaceContainerHighest'
                                            : ''
                                    }`
                                }
                            >
                                {({ selected }) => (
                                    <div className="flex items-center gap-2">
                                        <img
                                            src={option.imgPath}
                                            alt={option.name}
                                            className="h-5 w-5 object-contain"
                                        />
                                        <span
                                            className={`block truncate ${
                                                selected ? 'font-semibold' : ''
                                            }`}
                                        >
                                            {option.name}
                                        </span>
                                    </div>
                                )}
                            </ListboxOption>
                        ))}
                    </ListboxOptions>
                </Transition>
            </div>
        </Listbox>
    );
}
