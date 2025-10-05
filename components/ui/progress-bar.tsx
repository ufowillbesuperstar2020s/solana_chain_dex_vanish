export default function ProgressBar({ progress }: { progress: number }) {
  return (
    <div className="relative h-1 w-full rounded-[4px] bg-black-400">
      <div className="absolute left-0 top-[1px] h-0.5 rounded-[4px] bg-[#42FFFC]" style={{ width: `${progress}%` }} />
    </div>
  );
}
