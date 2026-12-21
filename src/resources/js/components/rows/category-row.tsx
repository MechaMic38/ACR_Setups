import { Category } from "@/types";
import { FiEye } from "react-icons/fi";

interface CategoryRowProps {
    category: Category;
    onShowCategory: (category: CategoryRowProps["category"]) => void;
}

export default function CategoryRow({
    category,
    onShowCategory,
}: CategoryRowProps) {
    return (
        <div className="bg-surface rounded-xl border border-surfaceContainerHigh p-4 hover:border-primary/30 transition-all duration-200">
            <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                    <div>
                        <h3 className="text-lg font-semibold text-onSurface">
                            {category.name}
                        </h3>
                        <p className="text-sm text-onSurface/70 mt-1">
                            ID: {category.id}
                        </p>
                    </div>
                </div>
                <div className="flex space-x-2">
                    <button
                        onClick={() => onShowCategory(category)}
                        className="p-2 bg-surfaceContainer rounded-lg text-onSurface hover:bg-surfaceContainerHigh transition-colors duration-200"
                        title="View details"
                    >
                        <FiEye />
                    </button>
                </div>
            </div>
        </div>
    );
}
