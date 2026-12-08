import { Link } from "@tanstack/react-router";
import {
  ArrowRightIcon,
  CaretDownIcon,
  ListIcon,
  XIcon,
} from "@phosphor-icons/react";
import {
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { RouteButton } from "./Button";
import { GROUPS, iconColor } from "./Features";
import { GithubLink } from "./GithubLink";
import { Logo } from "./Logo";

/** As the dashboard's sidebar links: the same grey fill on hover and on the current page. */
const FILL = "bg-foreground/[0.09]";
const LINK =
  "inline-flex h-8 items-center rounded-lg px-2.5 text-[13px] text-foreground transition-colors hover:bg-foreground/[0.09] aria-[current=page]:bg-foreground/[0.09] md:max-lg:px-2";

/** The same links in the phone menu, one per row. */
const PHONE_LINK =
  "-mx-2 block rounded-lg px-2 py-1.5 text-[14px] text-foreground transition-colors hover:bg-foreground/[0.09] aria-[current=page]:bg-foreground/[0.09]";

const CLOSE_DELAY = 140;

/**
 * The header is one sheet of glass, and an open menu is part of the same
 * sheet: the page shows through, blurred, under a tint of the page's colour.
 */
const GLASS = "bg-background/75 backdrop-blur-2xl backdrop-saturate-150";

/** The Features menu doubles as the mobile menu. */
type Menu = "features";

const MENU_ID: Record<Menu, string> = {
  features: "site-menu",
};

const ITEM =
  "-mx-2 flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-[13px] text-foreground transition-colors hover:bg-accent";

export function Header() {
  const [menu, setMenu] = useState<Menu | null>(null);
  const root = useRef<HTMLElement>(null);
  const triggers = {
    features: useRef<HTMLButtonElement>(null),
  };
  const closing = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** A mouse opens a menu by hovering, so its click shouldn't close it again. */
  const mouse = useRef(false);
  const open = menu !== null;

  const show = (which: Menu) => {
    clearTimeout(closing.current);
    setMenu(which);
  };
  const hide = () => {
    closing.current = setTimeout(() => setMenu(null), CLOSE_DELAY);
  };
  const toggle = (which: Menu) => {
    clearTimeout(closing.current);
    setMenu((m) => (m === which ? null : which));
  };

  /** The props that make a navbar button open its menu. */
  const triggerProps = (which: Menu) => ({
    ref: triggers[which],
    type: "button" as const,
    "aria-expanded": menu === which,
    "aria-controls": MENU_ID[which],
    onPointerEnter: (e: ReactPointerEvent) =>
      e.pointerType === "mouse" && show(which),
    onPointerLeave: (e: ReactPointerEvent) =>
      e.pointerType === "mouse" && hide(),
    onPointerDown: (e: ReactPointerEvent) => {
      mouse.current = e.pointerType === "mouse";
    },
    onClick: () => {
      if (mouse.current) show(which);
      else toggle(which);
      mouse.current = false;
    },
    className: `gap-1 ${LINK} ${menu === which ? FILL : ""}`,
  });

  const caret = (which: Menu) => (
    <CaretDownIcon
      size={11}
      className={`transition-transform duration-200 ${menu === which ? "rotate-180" : ""}`}
    />
  );

  // Whether the page is at its top, for the header's surface.
  const [atTop, setAtTop] = useState(true);
  useEffect(() => {
    const on = () => setAtTop(window.scrollY < 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMenu(null);
      triggers[menu].current?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setMenu(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [menu]);

  return (
    <header
      ref={root}
      // The header keeps its height. Its sheet lies over it and grows down with a menu.
      className="sticky top-0 z-40 h-[57px]"
    >
      {/* Clear at the top of a page, so the page shows through. Glass once
          the page scrolls under it, or a menu opens. */}
      <div
        className={`absolute inset-x-0 top-0 border-b transition-colors duration-200 ${
          atTop && !menu
            ? "border-transparent"
            : `${menu ? "border-card-border shadow-pop" : "border-shell-border"} ${GLASS}`
        }`}
      >
      {/* Three columns from the md width up: the name, the menu in the
          middle of the bar, and GitHub at the right. */}
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-5 md:grid md:grid-cols-[1fr_auto_1fr]">
          <Link to="/" aria-label="Pyo home" className="justify-self-start">
            <Logo />
          </Link>
          <nav
            aria-label="Main"
            className="hidden items-center gap-0.5 md:flex"
          >
            <button {...triggerProps("features")}>
              Features
              {caret("features")}
            </button>
            <Link to="/templates" className={LINK}>
              Templates
            </Link>
            <a href="/docs" className={LINK}>
              Docs
            </a>
            <Link to="/pricing" className={LINK}>
              Pricing
            </Link>
          </nav>
        <div className="flex shrink-0 items-center justify-self-end gap-1 lg:gap-1.5">
          {/* The call to deploy joins the header once the page has scrolled,
              when the hero's own button is out of view. Its place is kept,
              so nothing moves when it shows. */}
          <div
            className={`mr-1.5 transition-[opacity,visibility] duration-200 ${atTop ? "invisible opacity-0" : ""}`}
          >
            <RouteButton to="/" hash="install" size="sm">
              Deploy now
            </RouteButton>
          </div>
          <GithubLink cramped />
          <button
            type="button"
            aria-expanded={open}
            aria-controls={menu ? MENU_ID[menu] : MENU_ID.features}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => (open ? setMenu(null) : toggle("features"))}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition hover:bg-accent hover:text-foreground md:hidden"
          >
            {open ? <XIcon size={16} /> : <ListIcon size={16} />}
          </button>
        </div>
      </div>

      {menu ? (
        <div
          id={MENU_ID[menu]}
          onPointerEnter={(e) => e.pointerType === "mouse" && show(menu)}
          onPointerLeave={(e) => e.pointerType === "mouse" && hide()}
          onClick={(e) => {
            if ((e.target as HTMLElement).closest("a")) setMenu(null);
          }}
          className="max-h-[calc(100dvh-3.5rem)] animate-menu-in overflow-y-auto"
        >
            <nav aria-label="Features" className="mx-auto max-w-6xl px-5 py-6">
              <ul className="mb-4 flex flex-col gap-0.5 border-b border-divider pb-3 md:hidden">
                <li>
                  <Link to="/templates" className={PHONE_LINK}>
                    Templates
                  </Link>
                </li>
                <li>
                  <a href="/docs" className={PHONE_LINK}>
                    Docs
                  </a>
                </li>
                <li>
                  <Link to="/pricing" className={PHONE_LINK}>
                    Pricing
                  </Link>
                </li>
              </ul>

              <div className="grid grid-cols-2 gap-x-6 gap-y-3 md:grid-cols-4 md:gap-y-7">
                {GROUPS.map((group, groupIndex) => (
                  <div key={group.id}>
                    <Link
                      to="/"
                      hash={group.id}
                      className="group/title inline-flex items-center gap-1 text-[14px] font-semibold"
                    >
                      {group.title}
                      <ArrowRightIcon
                        size={12}
                        className="hidden text-muted-foreground transition-transform group-hover/title:translate-x-0.5 md:block"
                      />
                    </Link>
                    <ul className="mt-1.5 hidden md:block">
                      {group.items.slice(0, 4).map(([ItemIcon, title], i) => (
                        <li key={title}>
                          <Link to="/" hash={group.id} className={ITEM}>
                            <ItemIcon
                              size={15}
                              className={`shrink-0 ${iconColor(i + groupIndex)}`}
                            />
                            {title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              <Link
                to="/" hash="features"
                className="group/all mt-5 flex w-full items-center gap-1 border-t border-divider pt-4 text-[13px] font-medium text-foreground/85 hover:text-foreground md:mt-6"
              >
                See all features
                <ArrowRightIcon
                  size={12}
                  className="transition-transform group-hover/all:translate-x-0.5"
                />
              </Link>
            </nav>
        </div>
      ) : null}
      </div>
    </header>
  );
}
