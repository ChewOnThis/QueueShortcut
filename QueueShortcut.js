// QueueShortcut.js
// A Spicetify extension that adds selected songs to the queue with Ctrl+Q

(function QueueShortcut() {
    // Wait until Spicetify is ready
    if (!Spicetify?.ContextMenu || !Spicetify?.Platform || !Spicetify?.URI) {
        setTimeout(QueueShortcut, 1000);
        return;
    }

    /**
     * Helper: get selected track URIs
     */
    function getSelectedTracks() {
        const selection = Spicetify.Platform.History.location.state?.selectedUris || [];
        return selection.length > 0 ? selection : [];
    }

    /**
     * Helper: Add tracks to queue
     * @param {string[]} uris 
     */
    async function addToQueue(uris) {
        for (const uri of uris) {
            try {
                await Spicetify.Platform.PlayerAPI.enqueue(uri);
                console.log(`Queued: ${uri}`);
            } catch (err) {
                console.error(`Failed to queue ${uri}:`, err);
            }
        }
        Spicetify.showNotification(`${uris.length} track(s) added to queue`);
    }

    /**
     * Key listener: Ctrl+Q to queue
     */
    document.addEventListener("keydown", async (event) => {
        if (event.ctrlKey && event.key.toLowerCase() === "q") {
            event.preventDefault();
            const uris = getSelectedTracks();
            if (uris.length > 0) {
                await addToQueue(uris);
            } else {
                Spicetify.showNotification("No track selected to queue");
            }
        }
    });

    console.log("QueueShortcut.js loaded: Press Ctrl+Q to add selected songs to queue.");
})();
