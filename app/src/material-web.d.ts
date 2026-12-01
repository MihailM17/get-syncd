import type { DetailedHTMLProps, HTMLAttributes } from 'react'

type MdElementProps<T = HTMLElement> = DetailedHTMLProps<HTMLAttributes<T>, T> & {
  class?: string
  slot?: string
  disabled?: boolean
}

type MdButtonProps = MdElementProps & {
  type?: 'button' | 'submit' | 'reset'
  trailingIcon?: boolean
  'trailing-icon'?: boolean
  hasIcon?: boolean
  'touch-target'?: 'none' | 'wrapper'
}

type MdIconButtonProps = MdElementProps & {
  toggle?: boolean
  selected?: boolean
  'aria-label'?: string
}

type MdChipProps = MdElementProps & {
  label?: string
  selected?: boolean
  elevated?: boolean
  removable?: boolean
  'has-icon'?: boolean
}

type MdSwitchProps = MdElementProps & {
  selected?: boolean
  icons?: boolean
  'show-only-selected-icon'?: boolean
  'aria-label'?: string
}

type MdSliderProps = MdElementProps & {
  min?: number
  max?: number
  step?: number
  value?: number
  ticks?: boolean
  labeled?: boolean
  'aria-label'?: string
}

type MdLinearProgressProps = MdElementProps & {
  value?: number
  max?: number
  indeterminate?: boolean
  'four-color'?: boolean
}

type MdDividerProps = MdElementProps & {
  inset?: boolean
  'inset-start'?: boolean
  'inset-end'?: boolean
}

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'md-filled-button': MdButtonProps
      'md-filled-tonal-button': MdButtonProps
      'md-outlined-button': MdButtonProps
      'md-text-button': MdButtonProps
      'md-icon-button': MdIconButtonProps
      'md-filled-tonal-icon-button': MdIconButtonProps
      'md-chip-set': MdElementProps
      'md-filter-chip': MdChipProps
      'md-assist-chip': MdChipProps
      'md-switch': MdSwitchProps
      'md-slider': MdSliderProps
      'md-ripple': MdElementProps
      'md-focus-ring': MdElementProps
      'md-linear-progress': MdLinearProgressProps
      'md-divider': MdDividerProps
    }
  }
}

export {}
