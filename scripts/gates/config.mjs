/**
 * Files that define the gates. A change to one of them needs Bastian's approval (ADR 0014).
 * The Claude hook asks before an edit, CI fails without the label.
 */
export const PROTECTED = [
    /^\.github\//,
    /^\.claude\//,
    /^scripts\//,
    /^lefthook\.yml$/,
    /^\.(?:oxlintrc|oxfmtrc|stylelintrc)\.json$/,
    /^knip\.json$/,
    /^package\.json$/,
    /(?:^|\/)tsconfig(?:\.base)?\.json$/,
    /(?:^|\/)(?:vitest|playwright)\.config\.ts$/,
    /^\.gitleaks\.toml$/,
];

export const APPROVAL_LABEL = 'gate-freigabe';
/** Bastian allows a correction of what a source says, because somebody misread it (ADR 0054). */
export const MISREADING_LABEL = 'lesefehler';

export const isProtected = file => PROTECTED.some(pattern => pattern.test(file));
