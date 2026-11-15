export type ControlState = "default" | "error" | "disabled"

// Classes shared by Checkbox and Radio. They rely on the markup: the label is `group`,
// the visually hidden input is `peer`, the drawn control is its sibling.
// Classes are written as literals: Tailwind cannot detect classes built by interpolation.
const base =
    "transition-[box-shadow,transform,scale] duration-150 motion-reduce:transition-none " +
    "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-[3px] peer-focus-visible:outline-focus-ring"
const halo =
    "group-hover:shadow-[0_0_0_8px_var(--color-surface-soft)] group-active:shadow-[0_0_0_10px_var(--color-active-bg)] group-active:scale-[.92]"

const states: Record<ControlState, string> = {
    default: `border-border-strong bg-card ${halo}`,
    error: `border-danger bg-card ${halo}`,
    disabled: "border-hairline bg-disabled-bg",
}

// Focus ring, transition and the state border/background of a checkbox or radio control.
// Disabled has no hover/active halo and no press scale.
export function controlStateClasses(state: ControlState): string {
    return `${base} ${states[state]}`
}

const switchStates = {
    default: `border-border-strong bg-surface-soft peer-checked:border-primary peer-checked:bg-primary ${halo}`,
    disabled: "border-hairline bg-disabled-bg",
}

// Track classes of a Switch: focus ring, transition, state border/background and halo.
// The off border/background differ from checkbox (surface-soft, not card); there is no error state.
export function switchTrackClasses(disabled: boolean): string {
    return `${base} ${disabled ? switchStates.disabled : switchStates.default}`
}
