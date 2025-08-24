// ScrollMotionBlur.js
// Extensão Spicetify para aplicar motion blur em elementos roláveis

(async () => {
    // Espera Spicetify carregar
    for (; !Spicetify.React || !Spicetify.ReactDOM;) {
        await new Promise(r => setTimeout(r, 10));
    }

    const scrollTypes = ["auto", "scroll"];

    async function applyMotionBlur() {
        const checkElements = () => {
            document.querySelectorAll("*").forEach(el => {
                const style = window.getComputedStyle(el);
                const isScroll = scrollTypes.includes(style.overflow) || scrollTypes.includes(style.overflowY);
                const isContext = el.closest("#context-menu");
                const isPopup = el.classList.contains("popup");
                const isDialog = el.getAttribute("role") === "dialog";
                const isDropdown = el.getAttribute("aria-haspopup") === "true";

                const isScrollable = isScroll && !isContext && !isPopup && !isDialog && !isDropdown;
                const alreadyOptimized = el.hasAttribute("data-optimized");

                if (isScrollable && !alreadyOptimized) {
                    // Força renderização via GPU
                    el.style.willChange = "transform, filter";
                    el.style.transform = "translate3d(0, 0, 0)";
                    el.setAttribute("data-optimized", "true");

                    // --- Motion blur ---
                    let lastScrollTop = el.scrollTop;
                    let blurTimeout;

                    el.addEventListener("scroll", () => {
                        const currentScrollTop = el.scrollTop;
                        const speed = Math.abs(currentScrollTop - lastScrollTop);

                        // Blur proporcional à velocidade
                        const blur = Math.min(speed / 20, 5);
                        el.style.filter = `blur(${blur}px)`;

                        lastScrollTop = currentScrollTop;

                        // Remove blur suavemente quando parar
                        clearTimeout(blurTimeout);
                        blurTimeout = setTimeout(() => {
                            el.style.filter = "blur(0px)";
                        }, 120);
                    });
                }
            });
        };

        // Observa mudanças no DOM
        new MutationObserver(checkElements).observe(document.body, { childList: true, subtree: true });

        // Hooks no histórico
        const origPushState = history.pushState;
        history.pushState = function (...args) {
            origPushState.apply(this, args);
            setTimeout(checkElements, 100);
        };

        window.addEventListener("popstate", () => setTimeout(checkElements, 100));

        // Executa inicial
        checkElements();
    }

    (async () => {
        await applyMotionBlur();
    })();

})();
    