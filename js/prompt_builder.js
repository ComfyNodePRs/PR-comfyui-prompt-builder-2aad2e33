import { app } from "../../scripts/app.js";

const MAX_SLOTS = 10;

function toggleWidget(node, widget, show) {
    if (!widget) return;
    widget.hidden = !show;
    if (widget.inputEl) {
        widget.inputEl.style.display = show ? "" : "none";
    }
}

app.registerExtension({
    name: "prompt_builder.visibility",

    nodeCreated(node) {
        if (node.comfyClass !== "PromptBuilder") return;

        const slotCountWidget = node.widgets?.find(w => w.name === "slot_count");
        if (!slotCountWidget) return;

        function updateSlotVisibility() {
            const count = slotCountWidget.value;
            for (let i = 1; i <= MAX_SLOTS; i++) {
                const textW = node.widgets.find(w => w.name === `text_${i}`);
                const enableW = node.widgets.find(w => w.name === `enable_${i}`);
                toggleWidget(node, textW, i <= count);
                toggleWidget(node, enableW, i <= count);
            }

            const selectW = node.widgets.find(w => w.name === "select");
            if (selectW && selectW.options) {
                selectW.options.max = count;
                if (selectW.value > count) {
                    selectW.value = count;
                }
            }

            node.setSize(node.computeSize());
            node.setDirtyCanvas(true, true);
        }

        const origCallback = slotCountWidget.callback;
        slotCountWidget.callback = function (value) {
            if (origCallback) origCallback.call(this, value);
            updateSlotVisibility();
        };

        // Debounced update -- batches rapid widget additions into one update
        let updatePending = false;
        function scheduleUpdate() {
            if (updatePending) return;
            updatePending = true;
            requestAnimationFrame(() => {
                updatePending = false;
                updateSlotVisibility();
            });
        }

        // Run for widgets that already exist
        scheduleUpdate();

        // Intercept future widget additions so late-arriving widgets get hidden
        const origAddWidget = node.addWidget;
        node.addWidget = function (...args) {
            const result = origAddWidget.apply(this, args);
            scheduleUpdate();
            return result;
        };

        if (node.addCustomWidget) {
            const origAddCustomWidget = node.addCustomWidget;
            node.addCustomWidget = function (...args) {
                const result = origAddCustomWidget.apply(this, args);
                scheduleUpdate();
                return result;
            };
        }
    },
});
