"use client";

import { useSyncExternalStore } from "react";

const KEY_PEPAS = "pepas";
const PEPAS_CHANGED = "pepas-change";

function subscribe(onChange: () => void) {
    window.addEventListener(PEPAS_CHANGED, onChange);
    window.addEventListener("storage", onChange);
    return () => {
        window.removeEventListener(PEPAS_CHANGED, onChange);
        window.removeEventListener("storage", onChange);
    };
}

function readPepas() {
    return Number.parseInt(localStorage.getItem(KEY_PEPAS) ?? "0", 10) || 0;
}

function readServerPepas() {
    return 0;
}

const Pepas = () => {
    const pepas = useSyncExternalStore(subscribe, readPepas, readServerPepas);

    function callback(offset: number) {
        localStorage.setItem(KEY_PEPAS, String(readPepas() + offset));
        window.dispatchEvent(new Event(PEPAS_CHANGED));
    }

    return (
        <div className="flex flex-col gap-y-8 items-center">
            <div className="text-2xl">
                Pepas actuales: {pepas}
            </div>

            <div className="text-2xl">
                Según los términos y las condiciones dadas en el transcurso de la navegación, ¿Desea más pepas?
            </div>

            <div className='max-w-xs w-full opacity-80 hover:opacity-100 duration-500 hover:scale-[102%]'>
                <button onClick={() => callback(1)} className="btn-danger w-full">
                    Mas
                </button>
                <br />
                {
                    pepas >= 0 &&
                    <button
                        onClick={() => callback(-1)}
                        disabled={pepas <= 0}
                        className={`btn-warning height: 100px w-full`}>
                        Menos
                    </button>
                }
            </div>
        </div>
    )
}

export default Pepas;