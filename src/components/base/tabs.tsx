"use client";

/**
 * Untitled UI Tabs component (react-aria-components based), ported from the
 * Untitled UI Next.js starter kit and adapted to this project's color palette.
 * Same API as upstream: <Tabs><Tabs.List type="..."><Tabs.Item .../></Tabs.List></Tabs>.
 */

import type { ComponentPropsWithRef, FC, ReactNode } from "react";
import { createContext, isValidElement, useContext } from "react";
import type {
  TabListProps as AriaTabListProps,
  TabProps as AriaTabProps,
  TabRenderProps as AriaTabRenderProps,
} from "react-aria-components";
import {
  Tab as AriaTab,
  TabList as AriaTabList,
  TabPanel as AriaTabPanel,
  Tabs as AriaTabs,
  TabsContext,
  useSlottedContext,
} from "react-aria-components";
import { cx } from "@/utils/cx";
import { isReactComponent } from "@/utils/is-react-component";

type Orientation = "horizontal" | "vertical";

type HorizontalTypes = "button-brand" | "button-gray" | "button-border" | "button-minimal" | "underline";
type VerticalTypes = "button-brand" | "button-gray" | "button-border" | "button-minimal" | "line";
type TabTypeColors<T> = T extends "horizontal" ? HorizontalTypes : VerticalTypes;

const getTabStyles = ({ isFocusVisible, isSelected, isHovered }: AriaTabRenderProps) => ({
  "button-brand": cx(
    "outline-[#207ce1]",
    isFocusVisible && "outline-2 -outline-offset-2",
    (isSelected || isHovered) && "bg-[#eff8ff] text-[#175cd3]",
  ),
  "button-gray": cx(
    "outline-[#207ce1]",
    (isHovered || isSelected) && "bg-[#f9fafb] text-[#344054]",
    isFocusVisible && "outline-2 -outline-offset-2",
  ),
  "button-border": cx(
    "outline-[#207ce1]",
    isFocusVisible && "outline-2 -outline-offset-2",
    (isSelected || isHovered) && "bg-white text-[#344054] shadow-sm",
  ),
  "button-minimal": cx(
    "rounded-md outline-[#207ce1]",
    isFocusVisible && "outline-2 -outline-offset-2",
    (isSelected || isHovered) && "bg-white text-[#344054] shadow-[0_1px_2px_rgba(16,24,40,0.06)] ring-1 ring-[#d0d5dd] ring-inset",
  ),
  underline: cx(
    "rounded-none border-b-2 border-transparent outline-[#207ce1]",
    isFocusVisible && "outline-2 -outline-offset-2",
    (isSelected || isHovered) && "border-[#207ce1] text-[#175cd3]",
  ),
  line: cx(
    "rounded-none border-l-2 border-transparent outline-[#207ce1]",
    isFocusVisible && "outline-2 -outline-offset-2",
    (isSelected || isHovered) && "border-[#207ce1] text-[#175cd3]",
  ),
});

const sizes = {
  sm: {
    base: "text-[14px] font-semibold gap-1 *:data-icon:size-4",
    "button-brand": "py-2 px-2.5",
    "button-gray": "py-2 px-2.5",
    "button-border": "py-2 px-2.5",
    "button-minimal": "py-2 px-2.5",
    underline: "px-0.5 pb-2.5 pt-0",
    line: "pl-2.5 pr-3 py-0.5",
  },
  md: {
    base: "text-[15px] font-semibold gap-1.5 *:data-icon:size-5",
    "button-brand": "py-2.5 px-3",
    "button-gray": "py-2.5 px-3",
    "button-border": "py-2.5 px-3",
    "button-minimal": "py-2.5 px-3",
    underline: "px-0.5 pb-2.5 pt-0",
    line: "pr-3.5 pl-3 py-1",
  },
};

const getHorizontalStyles = ({ size, fullWidth }: { size?: "sm" | "md"; fullWidth?: boolean }) => ({
  "button-brand": "gap-1",
  "button-gray": "gap-1",
  "button-border": cx("gap-1 rounded-[10px] bg-[#f9fafb] p-1 ring-1 ring-[#eaecf0] ring-inset", size === "md" && "rounded-xl p-1.5"),
  "button-minimal": "gap-0.5 rounded-lg bg-[#f9fafb] p-1 ring-1 ring-inset ring-[#eaecf0]",
  underline: cx("gap-3", fullWidth && "w-full gap-4"),
  line: "gap-2",
});

interface TabListComponentProps<T extends object, K extends Orientation> extends Omit<AriaTabListProps<T>, "items"> {
  size?: keyof typeof sizes;
  type?: TabTypeColors<K>;
  orientation?: K;
  items?: T[];
  fullWidth?: boolean;
}

const TabListContext = createContext<Omit<TabListComponentProps<TabComponentProps, Orientation>, "items">>({
  size: "sm",
  type: "button-minimal",
});

export const TabList = <T extends Orientation>({
  size = "sm",
  type = "button-minimal",
  orientation: orientationProp,
  fullWidth,
  className,
  children,
  ...otherProps
}: TabListComponentProps<TabComponentProps, T>) => {
  const context = useSlottedContext(TabsContext);
  const orientation = orientationProp ?? context?.orientation ?? "horizontal";

  return (
    <TabListContext.Provider value={{ size, type, orientation, fullWidth }}>
      <AriaTabList
        {...otherProps}
        className={(state) =>
          cx(
            "group flex",
            getHorizontalStyles({ size, fullWidth })[type as HorizontalTypes],
            orientation === "vertical" && "w-max flex-col",
            orientation === "horizontal" &&
              type === "underline" &&
              "relative before:absolute before:inset-x-0 before:bottom-0 before:h-px before:bg-[#eaecf0]",
            typeof className === "function" ? className(state) : className,
          )
        }
      >
        {children ?? (otherProps.items ? (item) => <Tab {...item}>{item.children}</Tab> : undefined)}
      </AriaTabList>
    </TabListContext.Provider>
  );
};

export const TabPanel = (props: ComponentPropsWithRef<typeof AriaTabPanel>) => {
  return (
    <AriaTabPanel
      {...props}
      className={(state) =>
        cx(
          "outline-[#207ce1] focus-visible:outline-2 focus-visible:outline-offset-2",
          typeof props.className === "function" ? props.className(state) : props.className,
        )
      }
    />
  );
};

interface TabComponentProps extends AriaTabProps {
  label?: ReactNode;
  children?: ReactNode | ((props: AriaTabRenderProps) => ReactNode);
  icon?: FC<{ className?: string }> | ReactNode;
  badge?: number | string;
}

export const Tab = ({ label, children, badge, icon: Icon, className, ...otherProps }: TabComponentProps) => {
  const { size = "sm", type = "button-minimal", fullWidth } = useContext(TabListContext);

  return (
    <AriaTab
      {...otherProps}
      className={(prop) =>
        cx(
          "z-10 flex h-max cursor-pointer items-center justify-center gap-2 rounded-md whitespace-nowrap text-[#667085] transition duration-100 ease-linear",
          fullWidth && "w-full flex-1",
          sizes[size].base,
          sizes[size][type],
          getTabStyles(prop)[type],
          typeof className === "function" ? className(prop) : className,
        )
      }
    >
      {(state) => (
        <>
          {isValidElement(Icon) && Icon}
          {isReactComponent(Icon) && <Icon data-icon className="transition-inherit-all" />}

          <span className={cx("flex items-center gap-1.5", type !== "line" && "px-0.5")}>
            {typeof children === "function" ? children(state) : children || label}

            {badge !== undefined && badge !== "" && (
              <span
                className={cx(
                  "hidden rounded-full px-1.5 text-[11px] font-semibold transition duration-100 ease-linear md:inline-flex",
                  state.isSelected ? "bg-[#eff8ff] text-[#175cd3]" : "bg-[#eaecf0] text-[#667085]",
                )}
              >
                {badge}
              </span>
            )}
          </span>
        </>
      )}
    </AriaTab>
  );
};

export const Tabs = ({ className, ...props }: ComponentPropsWithRef<typeof AriaTabs>) => {
  return (
    <AriaTabs
      keyboardActivation="manual"
      {...props}
      className={(state) => cx("flex w-full flex-col", typeof className === "function" ? className(state) : className)}
    />
  );
};

Tabs.Panel = TabPanel;
Tabs.List = TabList;
Tabs.Item = Tab;
