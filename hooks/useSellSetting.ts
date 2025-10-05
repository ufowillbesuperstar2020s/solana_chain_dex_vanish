import { useState } from "react";

export default function useSellSetting() {
    const [gasLevel, setGasLevel] = useState("Medium") // Low, Medium, High 
    const [priorityFee, setPriorityFee] = useState(0.01) // default priority fee 0.01 SOL
    const [slippage, setSlippage] = useState(15) // default slippage 15%
    const [isAntiMev, setIsAntiMev] = useState(false)

    return {
        gasLevel, setGasLevel,
        priorityFee, setPriorityFee,
        slippage, setSlippage,
        isAntiMev, setIsAntiMev
    }
}