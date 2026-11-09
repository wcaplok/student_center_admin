# Reusing existing functionality

Before removing, hiding, or replacing a legacy template feature, inspect its code and consumers, then consult `docs/reuse-audit.md` for its possible student-management use.

Prefer integrating a reusable component into a real workflow over discarding it or adding an isolated demo page. Preserve the original design and English interface unless the user requests a change. Record the reason and remaining requirements when a feature is deferred.

All business changes must retain the Admin / Teacher / Student policy. UI visibility is supplementary; the backend must authorize records and mutations. Image adjustments remain a draft until the user saves the account/avatar.
