function calculateProbability(count) {
    return Math.min(0.5 + count * 0.05, 1.0);
}

async function getFromStorage(key) {
    return new Promise((resolve) => {
        chrome.storage.local.get([key], (result) => {
            resolve(result[key] || 0);
        });
    });
}

async function setToStorage(key, value) {
    return new Promise((resolve) => {
        chrome.storage.local.set({ [key]: value }, resolve);
    });
}

const rickUrl = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";

chrome.webRequest.onBeforeRequest.addListener(
    function(details) {
        if (details.url === rickUrl) {
            return;
        }

        (async () => {
            let hostname;
            try {
                hostname = new URL(details.url).hostname;
            } catch (e) {
                return;
            }

            const storageKey = hostname;
            const count = await getFromStorage(storageKey);
            const dynamicProbability = calculateProbability(count);

            if (Math.random() < dynamicProbability) {
                console.log(`Redirecting. Probability was ${dynamicProbability}`);
                await setToStorage(storageKey, 0);
                chrome.tabs.update(details.tabId, { url: rickUrl });
            } else {
                console.log(`Not redirecting. Probability was ${dynamicProbability}`);
                await setToStorage(storageKey, count + 1);
            }
        })();
        
        return {};
    },
    {
        urls: ["<all_urls>"],
        types: ["main_frame"]
    }
);
