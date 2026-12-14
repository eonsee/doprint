/*
 * React entry. The designer itself is a Vue 3 component; this wrapper mounts
 * it with `createApp` into a React-owned element, so React projects need
 * neither Vue installed nor any Vue configuration: the Vue runtime is bundled
 * into `doprint-designer/react`, while `react` stays external.
 */
import {
  createElement,
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type ForwardRefExoticComponent,
  type HTMLAttributes,
  type RefAttributes,
} from 'react'
import { createApp, h, reactive } from 'vue'
import DoPrintDesignerVue from '../components/DoPrintDesigner.vue'
import type { Designer } from '../designer/designer'

export { createDesigner } from '../designer/designer'
export type {
  Designer,
  DesignerTheme,
  TemplateSummary,
} from '../designer/designer'
export * from '../designer/types'

export interface DoPrintDesignerProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'onClose' | 'children'> {
  /**
   * Show a close button in the top bar. The designer does not hide itself;
   * unmount it in response to `onClose`.
   */
  closable?: boolean
  /** Called when the designer is mounted, with the designer instance. */
  onReady?: (designer: Designer) => void
  /** Called when the close button in the top bar is clicked. */
  onClose?: () => void
}

export interface DoPrintDesignerHandle {
  /** The designer instance: `null` until mounted, and again after unmount. */
  readonly designer: Designer | null
}

/**
 * Mounts the designer and keeps it alive for the lifetime of the React
 * component. Changing `closable` updates the mounted designer in place; no
 * prop change ever remounts it (the canvas, history and the current template
 * are preserved).
 *
 * The wrapper element fills its parent (`height: 100%`) unless `style` says
 * otherwise; every other prop (`id`, `className`, `data-*`, DOM events, ...)
 * is passed to it.
 */
export const DoPrintDesigner: ForwardRefExoticComponent<
  DoPrintDesignerProps & RefAttributes<DoPrintDesignerHandle>
> = forwardRef<DoPrintDesignerHandle, DoPrintDesignerProps>(
  function DoPrintDesigner(props, ref) {
    const { closable, onReady, onClose, ...hostProps } = props
    const hostRef = useRef<HTMLDivElement>(null)
    const designerRef = useRef<Designer | null>(null)
    const bridgeRef = useRef<{ closable: boolean } | null>(null)
    // Latest callbacks, so the Vue tree never needs to re-render for them.
    const callbacksRef = useRef({ onReady, onClose })
    callbacksRef.current = { onReady, onClose }

    useEffect(() => {
      const host = hostRef.current
      if (!host) return

      // Props the Vue side reads reactively; the root render function below
      // tracks them and patches the component in place.
      const bridge = reactive({ closable: closable ?? false })
      bridgeRef.current = bridge

      const app = createApp({
        name: 'DoPrintDesignerReactBridge',
        render: () =>
          h(DoPrintDesignerVue, {
            closable: bridge.closable,
            onReady(designer: Designer) {
              designerRef.current = designer
              callbacksRef.current.onReady?.(designer)
            },
            onClose() {
              callbacksRef.current.onClose?.()
            },
          }),
      })
      app.mount(host)

      return () => {
        designerRef.current = null
        bridgeRef.current = null
        // Unmounting the root runs the designer's own cleanup (canvas
        // disposal, listeners, preview URLs).
        app.unmount()
      }
      // The designer is mounted once; `closable` is synced by the effect below.
    }, [])

    useEffect(() => {
      if (bridgeRef.current) bridgeRef.current.closable = closable ?? false
    }, [closable])

    useImperativeHandle(
      ref,
      () => ({
        get designer() {
          return designerRef.current
        },
      }),
      [],
    )

    return createElement('div', {
      ...hostProps,
      ref: hostRef,
      style: { height: '100%', ...hostProps.style },
    })
  },
)
