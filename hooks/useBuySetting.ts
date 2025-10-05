import { useState } from "react";

export default function useBuySetting() {
    const [amount, setAmount] = useState(1); //default buy amount is 1 SOL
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
