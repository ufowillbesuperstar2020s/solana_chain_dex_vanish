export function BondingCurve() {
  const progress = 99;

  return (
    <div className="rounded-[4px] border border-black-400 px-2 pb-1">
      <p className="text-xs font-medium leading-[22px] text-gray-200">Bonding Curve Progress: {progress}%</p>
      <div className="relative h-1 w-full rounded-[4px] bg-black-400">
        <div className="absolute left-0 top-[1px] h-0.5 rounded-[4px] bg-[#42FFFC]" style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}
