import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/context/auth.context";
import { HelpPopupProvider } from "@/context/openHelpPopup.context";

export const metadata: Metadata = {
    title: "SurgiTech to-do list",
    description: "A thoughtful space for your lists and little wins.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <html lang="en" className="h-full antialiased">
            <body
                className="
                min-h-full bg-[#f7f9f6] text-base text-[#192a21]
                [font-family:Arial,Helvetica,sans-serif] [&_button]:cursor-pointer
                [&_button:disabled]:cursor-wait [&_button:disabled]:opacity-60
                [&_button:focus-visible]:outline-3 [&_button:focus-visible]:outline-offset-3
                [&_button:focus-visible]:outline-[#43875c] [&_a:focus-visible]:outline-3
                [&_a:focus-visible]:outline-offset-3 [&_a:focus-visible]:outline-[#43875c]
                [&_input:focus-visible]:outline-3 [&_input:focus-visible]:outline-offset-3
                [&_input:focus-visible]:outline-[#43875c]
                "
            >
                <AuthProvider>
                    <HelpPopupProvider>{children}</HelpPopupProvider>
                </AuthProvider>
            </body>
        </html>
    );
}
