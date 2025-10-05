import { useState, useEffect } from "react";

function useScrollPosition(ref: React.RefObject<HTMLElement>) {
  const [scrollY, setScrollY] = useState<number>(0); // Track scroll position

  useEffect(() => {
    const handleScroll = () => {
      if (ref.current) {
        setScrollY(ref.current.scrollTop); // Get the vertical scroll position of the container
      }
    };

    const element = ref.current;

    // Add scroll listener to the referenced container
    if (element) {
      element.addEventListener("scroll", handleScroll);
    }

    // Cleanup on unmount
    return () => {
      if (element) {
        element.removeEventListener("scroll", handleScroll);
      }
    };
  }, [ref]); // Rerun if the ref changes

  return scrollY;
}

export default useScrollPosition;
