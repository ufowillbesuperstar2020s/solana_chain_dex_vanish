import { useEffect } from "react";

/**
 * Custom hook to detect clicks outside a specified element.
 * 
 * @param ref - React reference pointing to the target element
 * @param onClickOutside - Callback function to execute when clicking outside the ref element
 */

function useClickOutside<T extends HTMLElement>(
  ref: React.RefObject<T>, 
  onClickOutside: (event: MouseEvent | TouchEvent) => void
): void {
  useEffect(() => {
    // Event handler for clicks and touches
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      // Check if the click is outside the ref element
      if (ref.current && !ref.current.contains(event.target as Node)) {
        onClickOutside(event); // Trigger callback
      }
    };

    // Add listeners for mouse and touch events
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);

    // Cleanup listeners on unmount
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, [ref, onClickOutside]);
}

export default useClickOutside;
