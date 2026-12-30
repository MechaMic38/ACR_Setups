import { FiEye } from 'react-icons/fi';

import { Category } from '@/types/catalog';

import Button from '../ui/button';

interface CategoryRowProps {
    category: Category;
    onShowCategory: (category: CategoryRowProps['category']) => void;
}

export default function CategoryRow({
    category,
    onShowCategory,
}: CategoryRowProps) {
    return (
        <div className="rounded-xl border border-surfaceContainerHigh bg-surface p-4 transition-all duration-200 hover:border-primary/30">
            <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                    <div>
                        <h3 className="text-lg font-semibold text-onSurface">
                            {category.name}
                        </h3>
                        <p className="mt-1 text-sm text-onSurface/70">
                            ID: {category.id}
                        </p>
                    </div>
                </div>
                <div className="flex space-x-2">
                    <Button
                        onClick={() => onShowCategory(category)}
                        className="bg-surfaceContainer p-2"
                        title="View details"
                        variant="secondary"
                        appearance="surfaceUnlit"
                        size="lg"
                    >
                        <FiEye />
                    </Button>
                </div>
            </div>
        </div>
    );
}
