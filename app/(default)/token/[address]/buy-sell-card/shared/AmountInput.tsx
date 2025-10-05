import { ChangeEvent, useCallback, useState, memo, useEffect } from 'react';
import { toast } from 'react-toastify';
import { Icons } from '@/components/ui/icons';
import { Switch } from '@/components/ui/switch';
import { useUser } from '@/providers/user-provider';
import { useSettings } from '@/providers/settings-provider';
import { setSettings } from '@/utils/settings/setSettings';
import { formatLongNumber } from '@/utils';
import { TradeType, TradeConfig } from './types';
import { useTokenInfo } from '@/providers/tokenInfo-provider';

// Constants
const DECIMAL_REGEX = /^\d*\.?\d{0,4}$/;

// Types
interface AmountInputProps {
    amount: string;
    setAmount: (value: string) => void;
    maxBalance: number;
    isEdit: boolean;
    setIsEdit: (value: boolean) => void;
    isInstance: boolean;
    setIsInstance: (value: boolean) => void;
    config: TradeConfig;
    title?: string;
    isInstantDisabled?: boolean;
    isTrading?: boolean;
    handleTrade?: (providedAmount?: string) => Promise<void>;
    handleInstantTrade?: (amount: string) => Promise<void>;
}

const AmountInput = memo(function AmountInput({
    amount,
    setAmount,
    maxBalance,
    isEdit,
    setIsEdit,
    isInstance,
    setIsInstance,
    config,
    title,
    isInstantDisabled,
    isTrading = false,
    handleTrade,
    handleInstantTrade
}: AmountInputProps) {
    const { userName } = useUser();
    const { tokenMetadata } = useTokenInfo();
    const { buyAmounts, sellPercentages, setBuyAmounts, setSellPercentages } = useSettings();
    const [isLoading, setIsLoading] = useState(false);

    const isBuyType = config.type === TradeType.BUY;
    const presetValues = isBuyType ? buyAmounts : sellPercentages;
    const setPresetValues = isBuyType ? setBuyAmounts : setSellPercentages;
    const displayTitle = title || config.amountLabel;

    // Local state for editing preset values as strings
    const [editingPresetValues, setEditingPresetValues] = useState<string[]>([]);

    // Initialize editing values when entering edit mode or when preset values change
    useEffect(() => {
        if (isEdit) {
            setEditingPresetValues(presetValues.map((value) => value.toString()));
        }
    }, [isEdit, presetValues]);

    // Initialize editing values when entering edit mode
    const handleEditModeChange = useCallback(
        (editMode: boolean) => {
            if (editMode) {
                setEditingPresetValues(presetValues.map((value) => value.toString()));
            }
            setIsEdit(editMode);
        },
        [presetValues, setIsEdit]
    );

    const handleAmountChange = useCallback(
        (e: ChangeEvent<HTMLInputElement>) => {
            if (isTrading) return; // Prevent input changes during trading
            const value = e.target.value;
            if (DECIMAL_REGEX.test(value) || value === '') {
                setAmount(value);
            }
        },
        [setAmount, isTrading]
    );

    const handlePresetChange = useCallback(
        (index: number, value: string) => {
            if (DECIMAL_REGEX.test(value) || value === '') {
                const numValue = Number(value);

                // For sell mode, enforce max of 100
                if (!isBuyType && value !== '' && numValue > 100) {
                    return;
                }

                const newEditingValues = [...editingPresetValues];
                newEditingValues[index] = value;
                setEditingPresetValues(newEditingValues);
            }
        },
        [editingPresetValues, setEditingPresetValues, isBuyType]
    );

    const handlePresetClick = useCallback(
        async (value: number) => {
            if (isTrading) return; // Prevent preset clicks during trading
            const valueStr = value.toString();
            setAmount(valueStr);

            // Auto-execute trade if instant mode is enabled
            if (isInstance && handleInstantTrade) {
                try {
                    await handleInstantTrade(valueStr);
                } catch (error) {
                    console.error('Instant trade failed:', error);
                    toast.error('Trade failed. Please try again.');
                }
            }
        },
        [setAmount, isInstance, handleInstantTrade, isTrading]
    );

    const handleSave = useCallback(async () => {
        if (isLoading || isTrading) return; // Prevent editing/saving during trading or loading

        if (isEdit) {
            if (!userName) {
                toast.error('Please login to save settings');
                return;
            }

            try {
                setIsLoading(true);

                // Convert editing values back to numbers
                const newAmounts = [...presetValues];
                editingPresetValues.forEach((value, index) => {
                    newAmounts[index] = Number(value) || 0;
                });
                setPresetValues(newAmounts);

                const settingsData = {
                    trading_setup: {
                        buy_amounts: isBuyType ? newAmounts : buyAmounts,
                        sell_percentages: isBuyType ? sellPercentages : newAmounts
                    }
                };
                await setSettings(userName, settingsData);
                setIsEdit(false);
            } catch (error) {
                console.error('Failed to save settings:', error);
                toast.error('Failed to save settings. Please try again.');
            } finally {
                setIsLoading(false);
            }
        } else {
            handleEditModeChange(true);
        }
    }, [
        buyAmounts,
        sellPercentages,
        userName,
        isEdit,
        isLoading,
        isTrading,
        setIsEdit,
        editingPresetValues,
        presetValues,
        setPresetValues,
        isBuyType,
        handleEditModeChange
    ]);

    const renderPresetAmounts = useCallback(() => {
        if (isEdit) {
            return (
                <div className="mb-6 flex justify-between gap-1">
                    {editingPresetValues.map((value, index) => (
                        <input
                            key={index}
                            type="text"
                            inputMode="decimal"
                            value={value}
                            onChange={(e) => handlePresetChange(index, e.target.value)}
                            className="form-input h-[28px] w-full rounded-[4px] !border-black-100 p-0 text-center text-xs"
                            aria-label={`Preset amount ${index + 1}`}
                        />
                    ))}
                </div>
            );
        }

        return (
            <>
                <div className="flex justify-between gap-1">
                    {presetValues.map((value, index) => (
                        <button
                            key={index}
                            className={`flex h-[28px] w-full items-center justify-center rounded-[4px] border-[1px] text-[11px] ${isTrading
                                ? 'border-gray-500 text-gray-500 cursor-not-allowed opacity-50'
                                : isInstance
                                    ? `${config.borderColor} text-gray-200 active:scale-[1.1]`
                                    : 'border-black-400 text-gray-200 hover:border-black-100'
                                }`}
                            onClick={() => handlePresetClick(value)}
                            disabled={isTrading}
                            aria-label={`Set amount to ${value}${isBuyType ? ' SOL' : '%'}`}
                        >
                            {isBuyType ? (
                                <>
                                    <Icons icon="sol" size={14} className="text-gray-200" />
                                    {value}
                                </>
                            ) : (
                                `${value} %`
                            )}
                        </button>
                    ))}
                </div>
                {!isInstantDisabled && (
                    <div className="flex h-4 items-center justify-end gap-1 text-xxs text-gray-200">
                        {config.instantLabel}
                        <Switch
                            checked={isInstance}
                            onCheckedChange={setIsInstance}
                            disabled={isTrading}
                            size="sm"
                            variant="cyan"
                            label={`Toggle ${config.instantLabel.toLowerCase()} ${isInstance ? 'off' : 'on'}`}
                        />
                    </div>
                )}
            </>
        );
    }, [
        isEdit,
        presetValues,
        handlePresetChange,
        isInstance,
        handlePresetClick,
        setIsInstance,
        config,
        isBuyType,
        isInstantDisabled,
        editingPresetValues,
        isTrading
    ]);

    return (
        <div className="flex flex-col gap-2">
            <div className="flex items-end justify-between">
                <div className="flex items-center gap-1">
                    <span className="text-xs text-gray-200">{displayTitle}</span>
                    <button
                        className="text-gray-200"
                        onClick={handleSave}
                        aria-label={isEdit ? 'Save settings' : 'Edit settings'}
                        disabled={isLoading || isTrading}
                    >
                        <Icons
                            icon={isLoading ? 'loading' : isEdit ? 'check' : 'edit'}
                            size={10}
                            className={`${isLoading || isTrading
                                ? 'text-gray-500 opacity-50'
                                : isLoading
                                    ? 'text-gray-200'
                                    : isEdit
                                        ? 'text-[#3DFF74]'
                                        : 'text-gray-200'
                                }`}
                        />
                    </button>
                </div>
                <div className="flex items-center gap-1 text-[11px] text-gray-200">
                    <span>Max </span>
                    <div className="flex items-center">
                        {isBuyType && <Icons icon="sol" size={12} />}
                        <div className="flex items-center gap-0.5">
                            {formatLongNumber(maxBalance, 'jsx')}
                            {!isBuyType && <>{tokenMetadata?.birdeye?.symbol}</>}
                        </div>
                    </div>
                </div>
            </div>

            <div className="relative">
                <input
                    type="text"
                    className={`form-input w-full rounded-[4px] text-xs ${isBuyType ? 'pl-8' : 'pr-8'} ${isTrading ? 'opacity-50 cursor-not-allowed' : ''
                        }`}
                    value={amount}
                    max={maxBalance.toString()}
                    placeholder="0"
                    onChange={handleAmountChange}
                    disabled={isTrading}
                    aria-label={`${isBuyType ? 'SOL' : 'Percentage'} amount input`}
                    inputMode="decimal"
                />
                {isBuyType ? (
                    <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center">
                        <Icons icon="sol" size={16} className="text-gray-200" />
                    </div>
                ) : (
                    <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-gray-200">
                        %
                    </span>
                )}
            </div>

            {renderPresetAmounts()}
        </div>
    );
});

export default AmountInput;
