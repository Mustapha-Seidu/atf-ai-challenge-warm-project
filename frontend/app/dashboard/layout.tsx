import type { ReactNode } from "react";

type DashboardLayoutProps = {
    children: ReactNode;
    Asidebar: ReactNode;
    Header: ReactNode;
    content: ReactNode;
};

export default function Layout({
    children,
    Asidebar,
    Header,
    content,
}: DashboardLayoutProps) {
    return (
        <main className="flex min-h-screen flex-col min-[701px]:flex-row">
            {Asidebar}
            <section
                className="
                min-h-screen w-full min-w-0 min-[701px]:ml-[220px] min-[701px]:w-[calc(100%-220px)]
                min-[901px]:ml-[250px] min-[901px]:w-[calc(100%-250px)]
                "
            >
                {Header}
                <div
                    className="
                    mx-auto max-w-[1300px] px-4 py-5 min-[701px]:px-[30px] min-[701px]:pt-[42px]
                    min-[701px]:pb-[22px] min-[901px]:px-11 min-[901px]:pt-12 min-[901px]:pb-[23px]
                    "
                >
                    {children}
                    {content}
                </div>
            </section>
        </main>
    );
}
