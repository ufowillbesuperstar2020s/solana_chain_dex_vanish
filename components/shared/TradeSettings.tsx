import { useState, useCallback, memo, useEffect } from 'react';
import { Icons } from '@/components/ui/icons';
import DropDownMenu from '@/components/ui/dropdown-menu';
import { useSettings } from '@/providers/settings-provider';

export const TAB = {
  BUY: 'buy',
  SELL: 'sell'
};

const GAS_OPTIONS = ['Low', 'Medium', 'High', 'Custom'] as const;
const PRIORITY_OPTIONS = ['Low', 'Medium', 'High', 'Custom'] as const;

// Decimal validation regex - allows up to 4 decimal places
const DECIMAL_REGEX = /^\d*\.?\d{0,4}$/;

const TabButton = memo(
  ({
    label,
    isActive,
    onClick,
    activeColor
  }: {
    label: string;
    isActive: boolean;
    onClick: () => void;
    activeColor: string;
  }) => (
    <li className="hover:cursor-pointer" onClick={onClick}>
      <p
        className={`pb-1 ${isActive
          ? `border-b-2 border-[${activeColor}] text-[${activeColor}]`
          : 'text-black-100 hover:text-gray-200'
          } whitespace-nowrap`}
      >
        {label}
      </p>
    </li>
  )
);

const CustomInput = memo(
  ({ value, isCustom, onChange, onBlur }: {
    value: string;
    isCustom: boolean;
    onChange: (value: string) => void;
    onBlur?: () => void;
  }) => (
    <div
      className={`group flex w-16 items-center gap-0.5 rounded-[4px] border pl-1 text-xs focus-within:border-black-100 ${isCustom ? 'border-black-400' : 'border-black-700'
        }`}
    >
      <Icons icon="sol" size={14} className={isCustom ? 'text-gray-200' : 'text-black-400'} />
      <input
        type="text"
        disabled={!isCustom}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        inputMode="decimal"
        placeholder="0"
        className={`group w-[38px] border-none bg-transparent p-0 text-[11px] focus:ring-0 ${isCustom ? 'text-gray-200' : 'text-black-400'
          }`}
      />
    </div>
  )
);

const CusotmizedCheckBox = memo(({ checked, setChecked }: { checked: boolean; setChecked: (e: boolean) => void }) => (
  <div className="relative h-4 w-4 hover:cursor-pointer" onClick={() => setChecked(!checked)}>
    <div className="absolute left-0 top-0 h-4 w-4 rounded-[4px] border border-neutral-700 shadow-[0px_1px_2px_0px_rgba(3,7,18,0.02)]"></div>
    {checked && <Icons icon="check" size={12} className="absolute left-0.5 top-0.5 text-[#42FFFC]" />}
  </div>
));

export function TradeSettingForm({
  activeTab,
  setActiveTab
}: {
  activeTab: string;
  setActiveTab: (e: string) => void;
}) {
  const { buySettings, sellSettings, updateBuySettings, updateSellSettings } = useSettings();
  const [isGasOpen, setIsGasOpen] = useState(false);
  const [isPriorityOpen, setIsPriorityOpen] = useState(false);

  // Local string state for editing values (like AmountInput)
  const [gasValue, setGasValue] = useState('');
  const [priorityValue, setPriorityValue] = useState('');
  const [slippageValue, setSlippageValue] = useState('');

  const isBuyTab = activeTab === TAB.BUY;
  const currentSettings = isBuyTab ? buySettings : sellSettings;
  const updateSettings = isBuyTab ? updateBuySettings : updateSellSettings;

  const gasIndex = GAS_OPTIONS.findIndex(option => option.toLowerCase() === currentSettings.gas.type);
  const priorityIndex = PRIORITY_OPTIONS.findIndex(option => option.toLowerCase() === currentSettings.priority_fee.type);

  // Initialize string values when tab changes
  useEffect(() => {
    setGasValue(currentSettings.gas.value !== null ? currentSettings.gas.value.toString() : '');
    setPriorityValue(currentSettings.priority_fee.value !== null ? currentSettings.priority_fee.value.toString() : '');
    setSlippageValue(currentSettings.slippage.toString());
  }, [activeTab, currentSettings.gas.value, currentSettings.priority_fee.value, currentSettings.slippage]);

  const handleGasSelect = useCallback((index: number) => {
    const type = GAS_OPTIONS[index].toLowerCase() as any;
    let numValue = null;

    if (type === 'custom') {
      if (gasValue === '' || currentSettings.gas.value === null) {
        // Set default value when switching to custom with no existing value
        numValue = 0.005;
        setGasValue('0.005');
      } else {
        numValue = parseFloat(gasValue) || 0;
      }
    }

    updateSettings({
      gas: {
        type,
        value: numValue
      }
    });
    setIsGasOpen(false);
  }, [updateSettings, gasValue, currentSettings.gas.value]);

  const handlePrioritySelect = useCallback((index: number) => {
    const type = PRIORITY_OPTIONS[index].toLowerCase() as any;
    let numValue = null;

    if (type === 'custom') {
      if (priorityValue === '' || currentSettings.priority_fee.value === null) {
        // Set default value when switching to custom with no existing value
        numValue = 0.005;
        setPriorityValue('0.005');
      } else {
        numValue = parseFloat(priorityValue) || 0;
      }
    }

    updateSettings({
      priority_fee: {
        type,
        value: numValue
      }
    });
    setIsPriorityOpen(false);
  }, [updateSettings, priorityValue, currentSettings.priority_fee.value]);

  const handleGasValueChange = useCallback((value: string) => {
    if (DECIMAL_REGEX.test(value) || value === '') {
      setGasValue(value);
    }
  }, []);

  const handlePriorityValueChange = useCallback((value: string) => {
    if (DECIMAL_REGEX.test(value) || value === '') {
      setPriorityValue(value);
    }
  }, []);

  const handleSlippageChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (DECIMAL_REGEX.test(value) || value === '') {
      const numValue = parseFloat(value);
      // Enforce max value of 100 for percentage
      if (value === '' || (numValue >= 0 && numValue <= 100)) {
        setSlippageValue(value);
      }
    }
  }, []);

  // Update settings when user finishes typing (onBlur) or when dropdown changes
  const handleGasBlur = useCallback(() => {
    const numValue = gasValue === '' ? null : parseFloat(gasValue) || 0;
    updateSettings({
      gas: {
        ...currentSettings.gas,
        value: numValue
      }
    });
  }, [gasValue, updateSettings, currentSettings.gas]);

  const handlePriorityBlur = useCallback(() => {
    const numValue = priorityValue === '' ? null : parseFloat(priorityValue) || 0;
    updateSettings({
      priority_fee: {
        ...currentSettings.priority_fee,
        value: numValue
      }
    });
  }, [priorityValue, updateSettings, currentSettings.priority_fee]);

  const handleSlippageBlur = useCallback(() => {
    let numValue = slippageValue === '' ? 0 : parseFloat(slippageValue) || 0;
    // Clamp to max 100% for slippage
    numValue = Math.min(Math.max(numValue, 0), 100);

    // Update the input field if it was clamped
    if (numValue.toString() !== slippageValue) {
      setSlippageValue(numValue.toString());
    }

    updateSettings({ slippage: numValue });
  }, [slippageValue, updateSettings]);

  const handleAntiMevChange = useCallback((checked: boolean) => {
    updateSettings({ anti_mev: checked });
  }, [updateSettings]);



  return (
    <>
      <div className="relative">
        <div className="absolute bottom-0 h-[2px] w-full bg-black-400" />
        <ul className="no-scrollbar relative mb-0 flex flex-nowrap gap-4 overflow-x-scroll text-xs font-medium">
          <TabButton
            label="Buy Settings"
            isActive={activeTab === TAB.BUY}
            onClick={() => setActiveTab(TAB.BUY)}
            activeColor="#3DFF74"
          />
          <TabButton
            label="Sell Settings"
            isActive={activeTab === TAB.SELL}
            onClick={() => setActiveTab(TAB.SELL)}
            activeColor="#FF3A68"
          />
        </ul>
      </div>
      <div className="flex flex-col gap-1">
        <div className="flex items-center">
          <div className="w-[70px] text-[10px] text-gray-200">Gas</div>
          <div className="flex gap-2">
            <DropDownMenu
              options={[...GAS_OPTIONS]}
              selectedIndex={gasIndex}
              isOpen={isGasOpen}
              setIsOpen={setIsGasOpen}
              onToggle={() => setIsGasOpen(!isGasOpen)}
              onSelect={handleGasSelect}
              className="w-[70px] text-[11px] text-black-100"
              btnClassName="text-[#42FFFC] text-xs"
            />
            <CustomInput
              value={gasValue}
              isCustom={currentSettings.gas.type === 'custom'}
              onChange={handleGasValueChange}
              onBlur={handleGasBlur}
            />
          </div>
        </div>
        <div className="flex items-center">
          <div className="w-[70px] text-[10px] text-gray-200">Priority Fee</div>
          <div className="flex gap-2">
            <DropDownMenu
              options={[...PRIORITY_OPTIONS]}
              selectedIndex={priorityIndex}
              isOpen={isPriorityOpen}
              setIsOpen={setIsPriorityOpen}
              onToggle={() => setIsPriorityOpen(!isPriorityOpen)}
              onSelect={handlePrioritySelect}
              className="w-[70px] text-[11px] text-black-100"
              btnClassName="text-[#42FFFC] text-xs"
            />
            <CustomInput
              value={priorityValue}
              isCustom={currentSettings.priority_fee.type === 'custom'}
              onChange={handlePriorityValueChange}
              onBlur={handlePriorityBlur}
            />
          </div>
        </div>
        <div className="flex items-center">
          <div className="w-[70px] text-[10px] text-gray-200">Slippage</div>
          <div className="group flex w-[70px] items-center gap-1 rounded-[4px] border border-black-400 px-2 py-[3px] text-xs focus-within:border-black-100">
            <input
              type="text"
              value={slippageValue}
              onChange={handleSlippageChange}
              onBlur={handleSlippageBlur}
              inputMode="decimal"
              placeholder="0~100"
              max="100"
              className="group w-[40px] border-none bg-transparent p-0 text-xs text-gray-200 focus:ring-0"
            />
            <span className="text-gray-200">%</span>
          </div>
        </div>
        <div className="flex items-center">
          <div className="w-[70px] text-[10px] text-gray-200">Anti-MEV</div>
          <CusotmizedCheckBox checked={currentSettings.anti_mev} setChecked={handleAntiMevChange} />
        </div>
      </div>
    </>
  );
}

export function TradeSettings() {
  const [activeTab, setActiveTab] = useState(TAB.BUY);
  const { curPreset, setCurPreset } = useSettings();
  const pList = ['p1', 'p2', 'p3'];

  const handlePresetChange = useCallback((preset: string) => {
    setCurPreset(preset);
  }, [setCurPreset]);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <div className="text-xs text-gray-200">Preset</div>
        <div className="flex items-center gap-2 text-sm">
          <div className="flex divide-x divide-black-400 rounded-[4px] border border-black-400 text-xs text-gray-200">
            {pList.map((p, index) => (
              <div
                key={index}
                className={`cursor-pointer items-center justify-center uppercase px-4 py-1 ${p === curPreset ? 'text-[#42FFFC]' : ''}`}
                onClick={() => handlePresetChange(p)}
              >
                {p}
              </div>
            ))}
          </div>
        </div>
      </div>
      <TradeSettingForm activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
}
