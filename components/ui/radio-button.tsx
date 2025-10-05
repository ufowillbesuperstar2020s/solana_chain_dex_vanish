interface RadioButtonProps {
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  checked: boolean;
  label: string;
  className?: string;
}

export function RadioButton({ onChange, checked, label, className }: RadioButtonProps) {
  return (
    <div className="flex items-center">
      <input
        id={label}
        type="radio"
        checked={checked}
        name="vanish-radio"
        className="h-4 w-4 bg-gray-200 text-[#42FFFC] focus:outline-none focus:ring-0 focus:ring-offset-0"
        onChange={onChange} // Use onChange here
      />
      <label
        htmlFor={label}
        className={'ms-2 text-gray-900 dark:text-gray-300 ' + (className ?? 'text-[16px] font-medium')}
      >
        {label}
      </label>
    </div>
  );
}
