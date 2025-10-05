import ModalBlank from "@/components/modal-blank";
import { Dispatch, SetStateAction } from "react";

interface MakerFilterProps {
    isOpen: boolean;
    setIsOpen: Dispatch<SetStateAction<boolean>>;
}

export default function MakerFilter({ isOpen, setIsOpen }: MakerFilterProps) {
    return (
        <ModalBlank isOpen={isOpen} setIsOpen={setIsOpen}>
            hello
        </ModalBlank>
    )
}