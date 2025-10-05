import { Slider } from '@nextui-org/react';

export default function RangeSlider() {
  return (
    <div className="border-[1px] border-white font-mono">
      <Slider
        label="MC Range"
        step={0.01}
        maxValue={1}
        minValue={0}
        defaultValue={0.4}
        className="w-[200px]"
      />
    </div>
  );
}
