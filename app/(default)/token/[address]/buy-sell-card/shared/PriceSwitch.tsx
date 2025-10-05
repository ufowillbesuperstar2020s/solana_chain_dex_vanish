import { memo, useCallback } from 'react';

interface PriceSwitchProps {
    isMC: boolean;
    onToggle: (value: boolean) => void;
    label?: string;
    id?: string;
}

const PriceSwitch = memo(function PriceSwitch({
    isMC,
    onToggle,
    label = "Price",
    id = "price-switch"
}: PriceSwitchProps) {
    const handleToggle = useCallback(() => {
        onToggle(!isMC);
    }, [isMC, onToggle]);

    return (
        <div className="flex items-center gap-2 text-[11px]">
            <span>{label}</span>
            <div className="flex items-center gap-1">
                <div className="form-switch">
                    <input
                        type="checkbox"
                        id={id}
                        className="sr-only rounded-[4px]"
                        checked={isMC}
                        onChange={handleToggle}
                        aria-label={`Toggle between ${label} and Market Cap view`}
                    />
                    <label className="bg-gray-400 dark:bg-gray-700" htmlFor={id}>
                        <span className="bg-white shadow-sm" aria-hidden="true"></span>
                        <span className="sr-only">Switch label</span>
                    </label>
                </div>
                <span>MC</span>
            </div>
        </div>
    );
});

export default PriceSwitch; 