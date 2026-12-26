let scriptPromise;

export const loadRazorpay = () => {
    if (window.Razorpay) {
        return Promise.resolve(true);
    }

    if (scriptPromise) {
        return scriptPromise;
    }

    scriptPromise = new Promise((resolve) => {
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.async = true;

        script.onload = () => {
            const loaded = Boolean(window.Razorpay);
            if (!loaded) scriptPromise = null;
            resolve(loaded);
        };

        script.onerror = () => {
            script.remove();
            scriptPromise = null;
            resolve(false);
        };

        document.body.appendChild(script);
    });

    return scriptPromise;
};