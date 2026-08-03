import { useEffect } from "react";

export function useKeyboardShortcut(
  key: string,
  callback: () => void,
  metaKey = true,
) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const modifierMatches = metaKey ? event.metaKey || event.ctrlKey : true;
      if (modifierMatches && event.key.toLowerCase() === key.toLowerCase()) {
        event.preventDefault();
        callback();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [callback, key, metaKey]);
}
