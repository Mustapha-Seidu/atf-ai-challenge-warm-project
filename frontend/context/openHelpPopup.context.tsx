"use client";

import React, {
    createContext,
    useContext,
    useState,
    Dispatch,
    SetStateAction,
    ReactNode,
} from "react";

interface HelpPopupContextType {
    openHelpPopup: boolean;
    setOpenHelpPopup: Dispatch<SetStateAction<boolean>>;
}

export const HelpPopupContext = createContext<HelpPopupContextType | undefined>(
    undefined,
);

export function HelpPopupProvider({ children }: { children: ReactNode }) {
    const [openHelpPopup, setOpenHelpPopup] = useState<boolean>(false);

    return (
        <HelpPopupContext.Provider value={{ openHelpPopup, setOpenHelpPopup }}>
            {children}
        </HelpPopupContext.Provider>
    );
}

export function useHelpPopup() {
    const context = useContext(HelpPopupContext);
    if (!context) {
        throw new Error("useHelpPopup must be used within a HelpPopupProvider");
    }
    return context;
}
