class PromptBuilder:
    """Compose a prompt from multiple toggleable text entries.

    Combine mode: joins all enabled non-empty texts with the separator.
    Select mode: outputs the text from the selected slot number.
    The slot_count widget controls how many text+toggle pairs are visible.
    """

    MAX_SLOTS = 10

    @classmethod
    def INPUT_TYPES(cls):
        required = {
            "mode": (["Combine Enabled", "Select One"],),
            "select": ("INT", {
                "default": 1, "min": 1, "max": cls.MAX_SLOTS, "step": 1,
                "tooltip": "Which slot to output in 'Select One' mode",
            }),
            "separator": ("STRING", {"default": ", "}),
            "slot_count": ("INT", {
                "default": 2, "min": 1, "max": cls.MAX_SLOTS, "step": 1,
                "tooltip": "Number of visible text slots",
            }),
        }
        optional = {}
        for i in range(1, cls.MAX_SLOTS + 1):
            optional[f"text_{i}"] = ("STRING", {
                "multiline": True, "default": "", "dynamicPrompts": True,
            })
            optional[f"enable_{i}"] = ("BOOLEAN", {
                "default": i == 1,
                "label_on": "ON", "label_off": "OFF",
            })
        return {"required": required, "optional": optional}

    RETURN_TYPES = ("STRING",)
    RETURN_NAMES = ("prompt",)
    OUTPUT_TOOLTIPS = ("The composed prompt text.",)
    FUNCTION = "build_prompt"
    CATEGORY = "utils/text"
    DESCRIPTION = "Build a prompt from multiple toggleable text slots. Use slot_count to add/remove slots. Combine all enabled texts or select a single one."

    def build_prompt(self, mode, select, separator, slot_count, **kwargs):
        count = max(1, min(slot_count, self.MAX_SLOTS))
        texts = []
        enables = []
        for i in range(1, count + 1):
            texts.append(kwargs.get(f"text_{i}", ""))
            enables.append(kwargs.get(f"enable_{i}", i == 1))

        if mode == "Select One":
            idx = max(1, min(select, count)) - 1
            return (texts[idx],)

        parts = [t.strip() for t, e in zip(texts, enables) if e and t.strip()]
        return (separator.join(parts),)
