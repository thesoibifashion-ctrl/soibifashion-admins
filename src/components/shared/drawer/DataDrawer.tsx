"use client";

import React from "react";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";

interface AppDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  children: React.ReactNode;
  width?:string
}

export function 
AppDrawer({
  open,
  onOpenChange,
  title,
  width = "w-[90%] lg:max-w-[60%]!",
  children,
}: AppDrawerProps) {
  return (
    <Drawer open={open} direction="right" onOpenChange={onOpenChange}   dismissible={false}
>
      <DrawerContent className={`px-6  pb-6 ${width}`}>
        <div className="mx-auto overflow-y-auto w-full max-w-full">
          {title && (
            <DrawerHeader className="px-0">
              <DrawerTitle className="text-xl font-sans font-bold">{title}</DrawerTitle>
            </DrawerHeader>
          )}

          {children} 
        </div>
      </DrawerContent>
    </Drawer>
  );
}