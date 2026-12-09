import { useEffect, useRef, useState } from "react";

const hidden = {
  up: "translate-y-5",
  left: "-translate-x-12",
  right: "translate-x-12",
  scale: "scale-90",
};

// Fades its content in the first time it scrolls into view. No motion if the visitor asks for none.
export default function Reveal({ from = "up", delay = 0, className = "", children }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setShown(true);
        observer.disconnect();
      }
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} style={{ transitionDelay: `${delay}ms` }} className={`duration-700 ${shown ? "" : `motion-safe:opacity-0 ${hidden[from]}`}`}>
      <div className={`h-full ${className}`}>{children}</div>
    </div>
  );
}
