import {useEffect, useRef} from 'react';
import {FiMusic} from 'react-icons/fi';

function ScrollWorshipAccent() {
    const fillRef = useRef(null);
    const markerRef = useRef(null);

    useEffect(() => {
        let frameId = 0;
        const updateProgress = () => {
            if (frameId) return;
            frameId = window.requestAnimationFrame(() => {
                frameId = 0;
                const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
                const progress = scrollableHeight > 0
                    ? Math.min(1, Math.max(0, window.scrollY / scrollableHeight))
                    : 0;
                if (fillRef.current) fillRef.current.style.transform = `scaleY(${progress})`;
                if (markerRef.current) {
                    markerRef.current.style.top = `${progress * 100}%`;
                    markerRef.current.style.opacity = scrollableHeight > 0 ? '1' : '0';
                }
            });
        };

        updateProgress();
        window.addEventListener('scroll', updateProgress, {passive: true});
        window.addEventListener('resize', updateProgress);
        return () => {
            window.removeEventListener('scroll', updateProgress);
            window.removeEventListener('resize', updateProgress);
            if (frameId) window.cancelAnimationFrame(frameId);
        };
    }, []);

    return (
        <div className="pointer-events-none fixed right-5 top-1/2 z-30 hidden h-[68vh] -translate-y-1/2 xl:block"
             aria-hidden="true">
            <div className="absolute bottom-0 left-1/2 top-0 w-1 -translate-x-1/2 rounded-full bg-indigo-100/80"/>
            <div ref={fillRef}
                 className="absolute bottom-0 left-1/2 top-0 w-1 -translate-x-1/2 origin-top scale-y-0 rounded-full bg-gradient-to-b from-amber-300 via-indigo-500 to-violet-700"/>
            <span ref={markerRef}
                  className="absolute left-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white bg-amber-400 shadow-md transition-[top] duration-150 motion-reduce:transition-none"/>
            <FiMusic className="absolute -left-2 top-[18%] rounded-full bg-white p-0.5 text-lg text-indigo-600 drop-shadow-sm"/>
            <FiMusic className="absolute -left-2 top-[51%] rounded-full bg-white p-0.5 text-lg text-violet-600 drop-shadow-sm"/>
            <FiMusic className="absolute -left-2 top-[84%] rounded-full bg-white p-0.5 text-lg text-amber-500 drop-shadow-sm"/>
        </div>
    );
}

export default ScrollWorshipAccent;
