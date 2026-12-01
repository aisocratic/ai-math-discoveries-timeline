import * as UI from "@radix-ui/react-tooltip"
import type { ComponentProps } from "react"

export const Tooltip = UI.Root
export const TooltipTrigger = UI.Trigger
export const TooltipProvider = UI.Provider
export function TooltipContent({ className, ...props }: ComponentProps<typeof UI.Content>) {
  return <UI.Portal><UI.Content {...props} sideOffset={6} className={`z-50 rounded-md bg-white px-3 py-2 text-sm text-black shadow-xl ${className ?? ""}`} /></UI.Portal>
}
