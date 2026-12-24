import { Dispatch, SetStateAction } from "react";

export function HelpPopup({
    setOpenHelpPopup,
}: {
    setOpenHelpPopup: Dispatch<SetStateAction<boolean>>;
}) {
    return (
        <div className="fixed w-screen h-screen backdrop-blur-sm z-1000 flex justify-center items-center">
            <div className="absolute right-10 top-10 text-2xl">
                <button
                    onClick={() => setOpenHelpPopup(false)}
                    className="bg-red-300 text-white py-2 px-3 rounded-xl"
                >
                    Close
                </button>
            </div>
            <div className="w-[400px] h-[200px] bg-white border-2 border-gray-200 rounded-lg">
                <h4 className="text-xl font-bold text-center p-2">Help page</h4>
                <div className="flex justify-center items-center h-full">
                    <div className="text-green-400 text-2xl">
                        Coming soon...
                    </div>
                </div>
            </div>
        </div>
    );
}
