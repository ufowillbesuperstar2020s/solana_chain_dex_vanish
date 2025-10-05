import { useEffect, useRef } from 'react';

function useIsMounted() {
  const isMount = useRef(true);

  useEffect(() => {
    // Set to false after the component is unmounted
    isMount.current = false;

    // Cleanup function to reset on unmount
    return () => {
      isMount.current = false;
    };
  }, []); // Empty dependency array ensures it runs only once after the initial render

  return isMount.current;
}

export default useIsMounted;