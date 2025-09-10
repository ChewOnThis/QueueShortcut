// QueueShortcut.js
// Add multiple selected songs to queue via context menu or Ctrl+Q

(function QueueShortcut() {
    if (!Spicetify || !Spicetify.Player) {
        console.warn("[QueueShortcut] Spicetify not ready, retrying...");
        setTimeout(QueueShortcut, 1000);
        return;
    }

    console.log("[QueueShortcut] Extension loaded with native queue action support.");

    // Store the last selected URIs so Ctrl+Q can re-use them
    let lastSelectedUris = [];

    /**
     * Add tracks to queue using Spotify's own queue resolver
     */
    async function addToQueue(uris) {
        for (const uri of uris) {
            try {
                console.debug(`[QueueShortcut] Enqueuing via PlayerAPI: ${uri}`);
                await Spicetify.Player.origin.enqueue(uri); // 🔑 native enqueue
                Spicetify.showNotification(`Queued: ${uri}`);
                console.log(`[QueueShortcut] Successfully queued: ${uri}`);
            } catch (err) {
                console.error(`[QueueShortcut] Failed to queue ${uri}:`, err);
                Spicetify.showNotification("Error: Could not queue track");
            }
        }

        if (uris.length > 1) {
            Spicetify.showNotification(`${uris.length} tracks added to queue`);
        }
    }

    /**
     * Register context menu
     */
    new Spicetify.ContextMenu.Item(
        "Queue with Ctrl+Q",
        async (uris) => {
            console.log("[QueueShortcut] Context menu selection:", uris);
            lastSelectedUris = uris;
            await addToQueue(uris);
        },
        (uris) => uris && uris.length > 0, // visible only when items are right-clicked
        "queue"
    ).register();

    /**
     * Ctrl+Q shortcut: re-use last context menu selection
     */
    document.addEventListener("keydown", async (event) => {
        if (event.ctrlKey && event.key.toLowerCase() === "q") {
            event.preventDefault();
            console.log("[QueueShortcut] Ctrl+Q detected!");

            if (lastSelectedUris.length > 0) {
                console.log(`[QueueShortcut] Queueing ${lastSelectedUris.length} track(s) from last context menu selection...`);
                await addToQueue(lastSelectedUris);
            } else {
                Spicetify.showNotification("No recent selection. Use right-click first.");
                console.warn("[QueueShortcut] No recent context menu selection to queue.");
            }
        }
    });

    console.log("[QueueShortcut] Ready: Right-click → 'Queue with Ctrl+Q', or press Ctrl+Q after using it once.");
})();
