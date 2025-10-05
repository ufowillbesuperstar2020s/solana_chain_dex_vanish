const BubbleMaps = () => {
  return (
    <div className="relative h-full w-full bg-black-800 px-4 font-mono shadow-sm flex flex-col">
      {/* Header - Fixed height */}
      <div className="flex border-b border-black-400 bg-black-800 text-xs font-semibold uppercase text-black-100 flex-shrink-0 pb-2">
        <div className="flex items-center px-2">
          BubbleMaps Data
        </div>
      </div>

      {/* Content Area - Flexible height */}
      <div className="flex-1 overflow-auto min-h-0 py-4">
        <div className="text-gray-200">
          This is bubblemap table content area
        </div>
      </div>
    </div>
  );
};

export default BubbleMaps;
