import { ArrowUpRight } from "lucide-react"
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
} from "react"

import { getScrollContainer } from "@/lib/scroll"
import { cn } from "@/lib/utils"

const gridCellClasses =
  "relative min-w-0 aspect-square border-r border-b border-[#ff3f32]/55"

const hatchBandClasses =
  "h-[5svh] md:h-[10svh] w-full border-b border-x border-[#ff3f32]/55 bg-[repeating-linear-gradient(135deg,#ff3f32_0_1px,transparent_1px_12px)]"

const frameClasses = {
  square:
    "inset-[13%_14%_15%_12%] rotate-6 [@media(min-width:1024px)_and_(min-aspect-ratio:1/1)]:inset-[10%_13%_12%_9%]",
  landscape:
    "inset-[23%_8%_19%_6%] -rotate-7 [@media(min-width:1024px)_and_(min-aspect-ratio:1/1)]:inset-[15%_-7%_13%_-5%]",
  "landscape-reverse":
    "inset-[23%_8%_19%_6%] rotate-7 [@media(min-width:1024px)_and_(min-aspect-ratio:1/1)]:inset-[15%_-7%_13%_-5%]",
  "square-offset": "inset-[16%_14%_12%_14%] rotate-4 [&_img]:object-contain",
  detail: "inset-[17%_14%_13%_18%] -rotate-4",
  "full-bleed":
    "inset-0 after:absolute after:inset-0 after:pointer-events-none after:bg-[#ff3f32] after:opacity-0 hover:after:opacity-100 motion-safe:after:transition-opacity motion-safe:after:duration-350 motion-safe:after:ease-[ease]",
}

const letterClasses = {
  solid:
    "[transform:rotate(-9deg)_scaleX(1.12)] motion-safe:group-hover/letter:[transform:translateY(-3%)_rotate(5deg)_scale(1.08,1.04)]",
  outline:
    "text-transparent [-webkit-text-stroke:clamp(1.5px,0.45cqi,3px)_#ff3f32] [transform:rotate(10deg)] motion-safe:group-hover/letter:[transform:rotate(-12deg)_scale(1.1,0.92)]",
  compressed:
    "text-[length:94cqi] leading-none [transform:scaleX(0.72)_rotate(-4deg)] motion-safe:group-hover/letter:[transform:scale(0.88,0.86)_rotate(3deg)]",
  striped:
    "block text-center leading-[100cqi] text-transparent bg-[repeating-linear-gradient(-45deg,#ff3f32_0_2px,transparent_2px_5px)] bg-clip-text [-webkit-text-stroke:1px_#ff3f32] [transform:rotate(7deg)] motion-safe:group-hover/letter:[transform:translateY(-2%)_rotate(-7deg)_scale(1.06)]",
  offset:
    "text-white [text-shadow:1.6cqi_1.6cqi_0_#ff3f32] [-webkit-text-stroke:clamp(1.5px,0.45cqi,3px)_#ff3f32] [transform:rotate(-6deg)] motion-safe:group-hover/letter:[transform:translate(-2%,-3%)_rotate(5deg)_scale(1.04)]",
  slanted:
    "font-bold [transform:skewX(-16deg)_scaleX(0.86)] motion-safe:group-hover/letter:[transform:skewX(8deg)_scale(0.98,1.04)]",
}

type ProductItem = {
  images: { src: string; alt: string }[]
  label: string
  title: string
  id: string
  slot: number
  description: string
  href?: string
}

const products: ProductItem[] = [
  {
    images: [
      {
        src: "/LearnLang.png",
        alt: "LearnLang AI language learning platform interface",
      },
    ],
    label: "AI Learning",
    title: "LearnLang",
    slot: 1,
    id: "learn",
    href: "https://github.com/CoolCoolTomato/LearnLang",
    description:
      "An AI-powered language learning platform that turns conversations, vocabulary, and personalized feedback into a focused learning experience.",
  },
  {
    images: [
      {
        src: "/MatoEditor.png",
        alt: "MatoEditor minimalist Markdown editor interface",
      },
    ],
    label: "Writing Tool",
    title: "MatoEditor",
    slot: 7,
    id: "editor",
    href: "https://github.com/CoolCoolTomato/MatoEditor",
    description:
      "A clean and distraction-free Markdown editor designed for fast writing, real-time preview, and effortless content organization.",
  },
  {
    images: [
      {
        src: "/WhiteBlog.png",
        alt: "WhiteBlog minimalist personal blog interface",
      },
    ],
    label: "Digital Publishing",
    title: "WhiteBlog",
    slot: 8,
    id: "blog",
    href: "https://github.com/CoolCoolTomato/WhiteBlog",
    description:
      "A minimalist publishing platform built around thoughtful typography, structured content, and a refined reading experience.",
  },
  {
    images: [
      {
        src: "/TomatoSpeaking-1.png",
        alt: "TomatoSpeaking IELTS speaking recording and AI feedback interface",
      },
    ],
    label: "AI Speaking",
    title: "TomatoSpeaking",
    slot: 14,
    id: "speaking",
    href: "https://speaking.coolcooltomato.com",
    description:
      "Record your IELTS speaking answers, receive AI feedback, and review improved responses to refine your expression and prepare for the test.",
  },
]

const artPhotos = [
  {
    slot: 3,
    treatment: "square",
    src: "/1.png",
  },
  {
    slot: 9,
    treatment: "landscape",
    src: "/3.png",
  },
  {
    slot: 12,
    treatment: "detail",
    src: "/4.png",
  },
  {
    slot: 15,
    treatment: "square-offset",
    src: "/2.png",
  },
  {
    slot: 6,
    treatment: "full-bleed",
    src: "/bg-day.svg",
  },
  {
    slot: 18,
    treatment: "landscape-reverse",
    src: "/Tomato-1.png",
  },
] as const
const redSlots = new Set([4, 10, 17])
const letterCells = [
  { slot: 0, letter: "T", style: "solid" },
  { slot: 2, letter: "O", style: "outline" },
  { slot: 5, letter: "M", style: "compressed" },
  { slot: 11, letter: "A", style: "striped" },
  { slot: 13, letter: "T", style: "offset" },
  { slot: 16, letter: "O", style: "slanted" },
] as const

// Five desktop rows; the scattered positions stay stable across renders.
const gridCells = Array.from({ length: 20 }, (_, slot) => ({
  slot,
  product: products.find((product) => product.slot === slot),
  artPhoto: artPhotos.find((photo) => photo.slot === slot),
  isRed: redSlots.has(slot),
  letterCell: letterCells.find((cell) => cell.slot === slot),
}))

function ProductTile({ product }: { product: ProductItem }) {
  const tileRef = useRef<HTMLElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const previewRef = useRef<HTMLDivElement>(null)
  const focusPreviewRef = useRef(false)
  const [isOpen, setIsOpen] = useState(false)
  const previewId = `product-preview-${product.id}`

  const containsTarget = (target: EventTarget | null) =>
    target instanceof Node && tileRef.current?.contains(target)

  const openPreview = (focusPreview = false) => {
    focusPreviewRef.current = focusPreview
    setIsOpen(true)
  }

  const handleBlur = (event: FocusEvent<HTMLElement>) => {
    if (!containsTarget(event.relatedTarget)) setIsOpen(false)
  }

  useLayoutEffect(() => {
    const tile = tileRef.current
    const preview = previewRef.current
    if (!isOpen || !tile || !preview) return

    const container = getScrollContainer(tile)
    let animationFrame: number | undefined

    const updatePosition = () => {
      animationFrame = undefined
      const rect = tile.getBoundingClientRect()
      const containerRect = container?.getBoundingClientRect()
      const margin = 16
      const leftEdge = Math.max(0, containerRect?.left ?? 0) + margin
      const rightEdge =
        Math.min(window.innerWidth, containerRect?.right ?? window.innerWidth) -
        margin
      const topEdge = Math.max(0, containerRect?.top ?? 0) + margin
      const bottomEdge =
        Math.min(
          window.innerHeight,
          containerRect?.bottom ?? window.innerHeight
        ) - margin
      const availableHeight = Math.max(bottomEdge - topEdge, 1)
      const width = Math.min(680, Math.max(rightEdge - leftEdge, 1))

      preview.style.width = `${width}px`
      preview.style.maxHeight = `${availableHeight}px`

      const height = Math.min(preview.scrollHeight, availableHeight)
      const left = Math.max(
        leftEdge,
        Math.min(rect.left + (rect.width - width) / 2, rightEdge - width)
      )
      const top = Math.max(
        topEdge,
        Math.min(rect.top + (rect.height - height) / 2, bottomEdge - height)
      )

      // Position within the tile so wheel and touch events reach the page scroller.
      preview.style.left = `${left - rect.left - tile.clientLeft}px`
      preview.style.top = `${top - rect.top - tile.clientTop}px`
    }

    const scheduleUpdate = () => {
      if (animationFrame === undefined) {
        animationFrame = window.requestAnimationFrame(updatePosition)
      }
    }

    const handleScroll = () => {
      const rect = tile.getBoundingClientRect()
      const bounds = container?.getBoundingClientRect()
      if (
        rect.bottom <= Math.max(0, bounds?.top ?? 0) ||
        rect.top >=
          Math.min(window.innerHeight, bounds?.bottom ?? window.innerHeight)
      ) {
        setIsOpen(false)
        return
      }
      scheduleUpdate()
    }

    updatePosition()
    if (focusPreviewRef.current) {
      focusPreviewRef.current = false
      preview.focus({ preventScroll: true })
    }

    const resizeObserver = new ResizeObserver(scheduleUpdate)
    resizeObserver.observe(preview)
    container?.addEventListener("scroll", handleScroll, { passive: true })
    window.addEventListener("resize", scheduleUpdate)

    return () => {
      if (animationFrame !== undefined)
        window.cancelAnimationFrame(animationFrame)
      resizeObserver.disconnect()
      container?.removeEventListener("scroll", handleScroll)
      window.removeEventListener("resize", scheduleUpdate)
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return

    const handlePointerDown = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !tileRef.current?.contains(event.target)
      ) {
        setIsOpen(false)
      }
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault()
        triggerRef.current?.focus({ preventScroll: true })
        setIsOpen(false)
      }
    }

    document.addEventListener("pointerdown", handlePointerDown)
    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [isOpen])

  return (
    <article
      ref={tileRef}
      className={cn(gridCellClasses, "group/product data-[preview-open]:z-2")}
      data-preview-open={isOpen || undefined}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") openPreview()
      }}
      onPointerLeave={(event) => {
        if (
          event.pointerType === "mouse" &&
          !containsTarget(event.relatedTarget)
        ) {
          setIsOpen(false)
        }
      }}
      onBlurCapture={handleBlur}
    >
      <button
        ref={triggerRef}
        type="button"
        className="absolute inset-0 isolate size-full cursor-pointer overflow-hidden bg-[#f6f4f2] text-left focus-visible:z-1 focus-visible:outline-2 focus-visible:outline-offset-[-5px] focus-visible:outline-[#b52f25]"
        aria-label={`Preview ${product.title}`}
        aria-expanded={isOpen}
        aria-controls={isOpen ? previewId : undefined}
        onClick={(event) => openPreview(event.detail === 0)}
      >
        <img
          className="pointer-events-none absolute -inset-3 h-[calc(100%+24px)] w-[calc(100%+24px)] max-w-none object-cover blur-[7px] saturate-[0.8] motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-data-[preview-open]/product:[@media(hover:hover)]:[transform:translate3d(0,-5px,0)_scale(1.025)]"
          src={product.images[0].src}
          alt=""
          width={1200}
          height={1200}
          loading="lazy"
          decoding="async"
          draggable={false}
        />
        <span className="absolute inset-0 bg-white/35 shadow-[inset_0_1px_0_rgb(255_255_255/75%)] backdrop-blur-[3px] [@media(prefers-reduced-transparency:reduce)]:bg-white/85 [@media(prefers-reduced-transparency:reduce)]:backdrop-blur-none" />
      </button>

      {isOpen ? (
        <div
          ref={previewRef}
          id={previewId}
          className="absolute z-1 max-h-[calc(100svh-32px)] w-[min(680px,calc(100vw-32px))] origin-center overflow-y-auto border border-[#ff3f32] bg-white text-[#ff3f32] shadow-[7px_7px_0_#ff3f32,0_18px_48px_rgb(45_18_14/12%)] motion-safe:animate-in motion-safe:duration-[380ms] motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:fade-in-0 motion-safe:fill-mode-both motion-safe:slide-in-from-bottom-[10px] motion-safe:zoom-in-[0.975]"
          data-native-scroll="true"
          role="region"
          tabIndex={-1}
          aria-labelledby={`${previewId}-title`}
        >
          <img
            className="block aspect-[8/5] h-auto w-full border-b border-[#ff3f32]/55 bg-[#f8f8f8] object-contain"
            src={product.images[0].src}
            alt={product.images[0].alt}
            width={1600}
            height={1000}
            decoding="async"
          />
          <div className="p-6">
            <p className="mb-2.5 text-[10px] font-bold tracking-[0.12em] text-[#b52f25] uppercase">
              {product.label}
            </p>
            <h3
              id={`${previewId}-title`}
              className="m-0 text-[clamp(1.8rem,4vw,2.75rem)] leading-[1.05] font-black tracking-[-0.055em] wrap-anywhere"
            >
              {product.title}
            </h3>
            <p className="mt-3.5 max-w-[56ch] text-[15px] leading-normal text-[#a52e24]">
              {product.description}
            </p>
            {product.href ? (
              <a
                href={product.href}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex min-h-11 items-center gap-6 text-xs font-extrabold tracking-[0.1em] text-[#b52f25] uppercase underline-offset-5 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current"
                aria-label={`Explore ${product.title}`}
              >
                Explore
                <ArrowUpRight aria-hidden="true" size={18} />
              </a>
            ) : null}
          </div>
        </div>
      ) : null}
    </article>
  )
}

function ArtTile({ photo }: { photo: (typeof artPhotos)[number] }) {
  const isFullBleed = photo.treatment === "full-bleed"

  return (
    <div
      className={cn(gridCellClasses, "group/art pointer-events-none z-1")}
      aria-hidden="true"
    >
      <div
        className={cn(
          "pointer-events-auto absolute cursor-pointer overflow-hidden bg-white",
          !isFullBleed &&
            "border-[clamp(4px,0.55vw,9px)] border-[#292725] border-t-[#57534e] border-l-[#45413d] p-[clamp(8px,1.5vw,24px)] shadow-[inset_0_0_0_1px_#d6d3cf,2px_3px_0_rgb(25_23_21/15%),0_10px_20px_rgb(45_18_14/12%)] motion-safe:transition-[scale,translate] motion-safe:duration-550 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover/art:-translate-y-1 motion-safe:group-hover/art:scale-[1.08]",
          frameClasses[photo.treatment]
        )}
      >
        <img
          className={cn(
            "block size-full object-cover object-center",
            !isFullBleed && "outline-1 outline-[#e7e5e1]"
          )}
          src={photo.src}
          alt=""
          width={1024}
          height={1024}
          loading="lazy"
          decoding="async"
          draggable={false}
        />
      </div>
    </div>
  )
}

export function SectionFive() {
  return (
    <section
      className="relative border-t border-[#ff3f32]/55 bg-white text-[#ff3f32]"
      aria-label="Products"
    >
      <div className={hatchBandClasses} aria-hidden="true" />
      <div className="grid grid-cols-2 [@media(min-width:1024px)_and_(min-aspect-ratio:1/1)]:grid-cols-4">
        {gridCells.map(({ slot, product, artPhoto, isRed, letterCell }) =>
          product ? (
            <ProductTile key={slot} product={product} />
          ) : artPhoto ? (
            <ArtTile key={slot} photo={artPhoto} />
          ) : letterCell ? (
            <div
              key={slot}
              className={cn(
                gridCellClasses,
                "group/letter [container-type:inline-size] cursor-pointer overflow-hidden select-none"
              )}
              aria-hidden="true"
            >
              <span
                className={cn(
                  "absolute inset-0 grid place-items-center font-sans text-[length:80cqi] leading-none font-black text-[#ff3f32] motion-safe:transition-transform motion-safe:duration-650 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]",
                  letterClasses[letterCell.style]
                )}
              >
                {letterCell.letter}
              </span>
            </div>
          ) : (
            <div
              key={slot}
              className={cn(gridCellClasses, isRed && "bg-[#ff3f32]")}
              aria-hidden="true"
            />
          )
        )}
      </div>
      <div className={hatchBandClasses} aria-hidden="true" />
    </section>
  )
}
