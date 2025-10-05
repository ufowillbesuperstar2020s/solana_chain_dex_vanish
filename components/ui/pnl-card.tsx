'use client';

import React, { useCallback } from 'react';
import Image from 'next/image';
import { Dialog, DialogPanel, Transition, TransitionChild } from '@headlessui/react';
import { toast } from 'react-toastify';
import { Icons } from './icons';
import useCopyToClipboard from '@/hooks/useCopyToClipboard';
import { formatAmountByDecimal, formatLongNumber } from '@/utils';

interface PnlCardProps {
    isOpen: boolean;
    onClose: () => void;
    profitAmount: number;
    silentRewardsAmount: number;
    referralLink?: string;
}

const PnlCard: React.FC<PnlCardProps> = ({
    isOpen,
    onClose,
    profitAmount,
    silentRewardsAmount,
    referralLink = 'vanish.trade/ref=5TR9L'
}) => {
    const { copyToClipboard, isCopied } = useCopyToClipboard();

    const handleCopyImage = useCallback(() => {
        copyToClipboard({
            text: referralLink,
            onSuccess: () => {
                toast.success('Referral link copied to clipboard!');
            }
        });
    }, [referralLink, copyToClipboard]);

    return (
        <Transition appear show={isOpen}>
            <Dialog as="div" onClose={onClose} className="relative z-50">
                <TransitionChild
                    as="div"
                    className="bg-black/10 fixed inset-0 backdrop-blur-sm transition-opacity"
                    enter="transition ease-out duration-300"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="transition ease-in duration-200"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                />

                <div className="fixed inset-0 overflow-y-auto">
                    <div className="flex min-h-full items-center justify-center p-4">
                        <TransitionChild
                            as="div"
                            enter="transition ease-out duration-300"
                            enterFrom="opacity-0 scale-95"
                            enterTo="opacity-100 scale-100"
                            leave="transition ease-in duration-200"
                            leaveFrom="opacity-100 scale-100"
                            leaveTo="opacity-0 scale-95"
                        >
                            <DialogPanel className="transform overflow-hidden transition-all">
                                <div className="relative flex flex-col items-center justify-center overflow-hidden">
                                    <div className="flex flex-col items-center justify-center gap-3">
                                        <h2 className="text-2xl font-bold text-gray-200">Share your Profits</h2>
                                        <div
                                            className="relative flex h-[328px] w-[600px] flex-col items-center justify-center bg-contain bg-center bg-no-repeat font-consolas"
                                            style={{
                                                backgroundImage: "url('/images/pnl-card.png')"
                                            }}
                                        >
                                            <div className="absolute right-6 top-6 h-[24px] w-[90px]">
                                                <Image
                                                    src="/images/logos/logo.svg"
                                                    alt="Vanish Logo"
                                                    fill
                                                    style={{ objectFit: 'contain', objectPosition: 'left' }}
                                                    unoptimized
                                                    priority
                                                />
                                            </div>
                                            <p className="font-consolas text-base font-bold text-white">Profit</p>
                                            <div className="relative text-6xl font-bold">
                                                <p
                                                    className="absolute inset-0 flex translate-x-[2px] translate-y-[2px] transform items-center gap-1 blur-sm drop-shadow-xl"
                                                    style={{ textShadow: '0 0 20px rgba(0, 0, 0, 1), 0 0 30px rgba(0, 0, 0, 0.8)' }}
                                                >
                                                    <span className="text-white/80">
                                                        {formatLongNumber(formatAmountByDecimal(profitAmount, 9), 'jsx')}
                                                    </span>
                                                    <span className="text-[#42FFFC]/80">SOL</span>
                                                </p>
                                                <p className="relative z-10 flex items-center gap-1">
                                                    <span className="text-white">
                                                        {formatLongNumber(formatAmountByDecimal(profitAmount, 9), 'jsx')}
                                                    </span>
                                                    <span className="text-[#42FFFC]">SOL</span>
                                                </p>
                                            </div>
                                            <p className="flex items-center gap-2 text-base font-bold text-white">
                                                Earned
                                                <span className="leading-none text-[#42FFFC]">
                                                    {formatLongNumber(formatAmountByDecimal(silentRewardsAmount, 9), 'jsx')} SOL
                                                </span>in
                                                <span className="italic">Silent Rewards</span>
                                            </p>
                                            <p className="absolute bottom-8 left-12 text-xs text-white">
                                                <span className="text-[#42FFFC]">refferal.link/</span>QWERTY
                                            </p>
                                            <p className="absolute bottom-8 right-12 text-xs text-white">
                                                <span className="text-[#42FFFC]">www.</span>vanish.trade
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2 font-bold text-gray-200">
                                            <span className="text-lg">Copy Image</span>
                                            <button onClick={handleCopyImage}>
                                                <Icons icon={isCopied ? 'doubleCheck' : 'copy'} size={20} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </DialogPanel>
                        </TransitionChild>
                    </div>
                </div>
            </Dialog>
        </Transition>
    );
};

export default PnlCard;
