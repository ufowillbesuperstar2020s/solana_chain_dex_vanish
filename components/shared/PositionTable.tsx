'use client';

import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import InfiniteScroll from 'react-infinite-scroll-component';
import { LiaSortUpSolid } from 'react-icons/lia';
import { LiaSortDownSolid } from 'react-icons/lia';
import { RiEyeCloseLine, RiEyeLine } from 'react-icons/ri';
import { toast } from 'react-toastify';
import { Icons } from '@/components/ui/icons';
import { formatAmountByDecimal, formatLongNumber, formatPercent, saveStorageSettings, loadStorageSettings } from '@/utils';
import type { PortfolioPosition } from '@/types/api';

type HeaderAlignment = 'left' | 'center' | 'right';
type SortDirection = 'asc' | 'desc' | null;
type SortableColumn = 'bought' | 'sold' | 'holding' | 'pnl';

interface SortState {
    column: SortableColumn | null;
    direction: SortDirection;
}

interface HiddenColumnsState {
    [key: string]: boolean;
}

interface PositionHeader {
    key: string;
    label: string;
    type: string;
    minWidth: string;
    width: string;
    align: HeaderAlignment;
}

interface TableSettings {
    sortState: SortState;
    hiddenColumns: HiddenColumnsState;
}

const DEFAULT_TABLE_SETTINGS: TableSettings = {
    sortState: { column: null, direction: null },
    hiddenColumns: {}
};

const positionHeaders: PositionHeader[] = [
    {
        key: 'token',
        label: 'TOKEN',
        type: 'text',
        minWidth: '240px',
        width: '30%',
        align: 'left'
    },
    {
        key: 'bought',
        label: 'BOUGHT',
        type: 'number',
        minWidth: '100px',
        width: '15%',
        align: 'left'
    },
    {
        key: 'sold',
        label: 'SOLD',
        type: 'number',
        minWidth: '90px',
        width: '15%',
        align: 'left'
    },
    {
        key: 'holding',
        label: 'HOLDING',
        type: 'number',
        minWidth: '100px',
        width: '15%',
        align: 'left'
    },
    {
        key: 'pnl',
        label: 'PNL',
        type: 'number',
        minWidth: '90px',
        width: '15%',
        align: 'left'
    },
    {
        key: 'action',
        label: '',
        type: 'action',
        minWidth: '50px',
        width: '10%',
        align: 'right'
    }
];

interface PositionTableProps {
    positions: PortfolioPosition[];
    loading?: boolean;
    onTokenClick: (address: string) => void;
    onFlexClick: (position: PortfolioPosition) => void;
    onRefresh?: () => void;
    // Infinite scroll props (optional)
    hasMore?: boolean;
    fetchMoreData?: () => void;
    // Configuration
    tableKey: string; // Used for localStorage key
    title?: string; // Optional title for the table
    showRefreshButton?: boolean;
    useInfiniteScroll?: boolean;
    maxHeight?: string;
    minHeight?: string;
}

const PositionRow = React.memo(
    ({
        position,
        index,
        isCopied,
        onCopyAddress,
        onTokenClick,
        onFlexClick,
        headers,
        hiddenColumns
    }: {
        position: PortfolioPosition;
        index: number;
        isCopied: { address: string; index: number };
        onCopyAddress: (address: string, index: number) => void;
        onTokenClick: (address: string) => void;
        onFlexClick: (position: PortfolioPosition) => void;
        headers: PositionHeader[];
        hiddenColumns: HiddenColumnsState;
    }) => {
        const handleCopyClick = useCallback(
            (e: React.MouseEvent) => {
                e.stopPropagation();
                onCopyAddress(position.token_address, index);
            },
            [position.token_address, index, onCopyAddress]
        );

        const handleRowClick = useCallback(() => {
            onTokenClick(position.token_address);
        }, [position.token_address, onTokenClick]);

        const handleFlexClick = useCallback(
            (e: React.MouseEvent) => {
                e.stopPropagation();
                onFlexClick(position);
            },
            [position, onFlexClick]
        );

        // Reusable component for displaying SOL amounts
        const SolAmountDisplay = ({ amount, className = 'text-gray-200', iconSize = 14 }: { amount: number; className?: string; iconSize?: number }) => {
            const absAmount = Math.abs(amount);
            const formattedAmount = formatLongNumber(formatAmountByDecimal(absAmount, 9), 'jsx');

            return (
                <div className={`flex items-center ${className}`}>
                    {amount < 0 && <span>-</span>}
                    <Icons icon="sol" size={iconSize} />
                    {formattedAmount}
                </div>
            );
        };

        // Hidden value placeholder component
        const HiddenValue = ({ className = 'text-gray-200' }: { className?: string }) => (
            <div className={`flex items-center ${className}`}>
                <span>•••••</span>
            </div>
        );

        // Column renderers object for cleaner conditional logic
        const columnRenderers = {
            token: () => (
                <div className="flex items-center gap-3">
                    <Image
                        className="h-8 w-8 rounded-full"
                        src={position.token_info.logo_url || '/images/FallbackCoin.webp'}
                        width={30}
                        height={30}
                        alt={position.token_info.name || 'Token Image'}
                        onError={(e) => (e.currentTarget.src = '/images/FallbackCoin.webp')}
                        unoptimized
                    />
                    <div className="flex flex-col gap-0.5">
                        <div className="flex items-end gap-1">
                            <div className="flex items-center gap-0.5">
                                <span className="text-xs leading-none text-gray-100">{position.token_info.symbol}</span>
                                <button className="text-black-400 hover:text-gray-200" onClick={handleCopyClick}>
                                    {isCopied.address === position.token_address && isCopied.index === index ? (
                                        <Icons icon="doubleCheck" size={12} className="text-gray-200" />
                                    ) : (
                                        <Icons icon="copy" size={12} />
                                    )}
                                </button>
                            </div>
                            <p className="text-[10px] leading-none text-black-100">{position.token_info.name}</p>
                        </div>
                        <div className="flex items-center gap-1 font-consolas font-bold leading-none text-[10px]">
                            <div className="flex items-center gap-1 text-[#42FFFC]">
                                Earned
                                <SolAmountDisplay amount={position.silent_reward_stats.rewards_lifetime} className="text-[#42FFFC]" iconSize={12} />
                            </div>
                            <span className="text-gray-200">-</span>
                            <span className="text-[10px] text-gray-200">
                                {formatLongNumber(position.silent_reward_stats.apy_24h, 'jsx')}% APY
                            </span>
                        </div>
                    </div>
                </div>
            ),
            bought: () => hiddenColumns.bought ? <HiddenValue /> : <SolAmountDisplay amount={position.pnl.bought} iconSize={16} />,
            sold: () => hiddenColumns.sold ? <HiddenValue /> : <SolAmountDisplay amount={position.pnl.sold} iconSize={16} />,
            holding: () => hiddenColumns.holding ? <HiddenValue /> : <SolAmountDisplay amount={position.pnl.holding} iconSize={16} />,
            pnl: () => hiddenColumns.pnl ? (
                <HiddenValue />
            ) : (
                <div className="flex flex-col gap-0.5 text-xs">
                    <SolAmountDisplay
                        amount={position.pnl.profit}
                        className={`font-mono leading-none ${position.pnl.profit > 0 ? 'text-[#3DFF74]' : 'text-[#FF3A68]'}`}
                    />
                    <p className="font-mono text-xs leading-none text-gray-200">{formatPercent(position.pnl.percent)}%</p>
                </div>
            ),
            action: () => (
                <button
                    className="flex h-6 w-12 items-center justify-center rounded border border-cyan-300 bg-gradient-to-br from-cyan-300/10 to-cyan-300/5 transition-all duration-200 hover:from-cyan-300/20 hover:to-cyan-300/10"
                    onClick={handleFlexClick}
                >
                    <div className="font-mono text-[9px] font-bold leading-snug text-neutral-200">Flex</div>
                </button>
            )
        };

        return (
            <div
                className="flex min-w-max cursor-pointer items-center whitespace-nowrap transition duration-200 hover:bg-black-700"
                onClick={handleRowClick}
            >
                {headers.map((header, headerIndex) => (
                    <div
                        key={headerIndex}
                        className="flex items-center py-1 text-sm"
                        style={{
                            width: header.width,
                            minWidth: header.minWidth,
                            justifyContent:
                                header.align === 'center' ? 'center' : header.align === 'left' ? 'flex-start' : 'flex-end',
                            paddingLeft: header.align === 'left' ? '8px' : '0',
                            paddingRight: header.align === 'right' ? '8px' : '0'
                        }}
                    >
                        {columnRenderers[header.key as keyof typeof columnRenderers]?.() || null}
                    </div>
                ))}
            </div>
        );
    }
);

export default function PositionTable({
    positions,
    loading = false,
    onTokenClick,
    onFlexClick,
    onRefresh,
    hasMore = false,
    fetchMoreData,
    tableKey,
    title,
    showRefreshButton = false,
    useInfiniteScroll = false,
    maxHeight = '400px',
    minHeight = '280px'
}: PositionTableProps) {
    const headerRef = useRef<HTMLDivElement>(null);
    const bodyRef = useRef<HTMLDivElement>(null);

    const [isCopied, setIsCopied] = useState({
        address: '',
        index: -1
    });

    // Load saved settings from localStorage on component mount
    const [sortState, setSortState] = useState<SortState>(() => {
        const savedSettings = loadStorageSettings(tableKey, DEFAULT_TABLE_SETTINGS);
        return savedSettings.sortState;
    });

    const [hiddenColumns, setHiddenColumns] = useState<HiddenColumnsState>(() => {
        const savedSettings = loadStorageSettings(tableKey, DEFAULT_TABLE_SETTINGS);
        return savedSettings.hiddenColumns;
    });

    const handleCopyAddress = useCallback(async (address: string, index: number) => {
        try {
            await window.navigator.clipboard.writeText(address);
            setIsCopied({ address, index });
            toast.success('Address copied to clipboard');
            setTimeout(() => {
                setIsCopied({ address: '', index: -1 });
            }, 2000);
        } catch (err) {
            console.log('Unable to copy to clipboard.', err);
        }
    }, []);

    const handleHeaderScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
        if (bodyRef.current) {
            bodyRef.current.scrollLeft = e.currentTarget.scrollLeft;
        }
    }, []);

    const handleBodyScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
        if (headerRef.current) {
            headerRef.current.scrollLeft = e.currentTarget.scrollLeft;
        }
    }, []);

    const handleSort = useCallback((column: SortableColumn) => {
        setSortState(prevState => {
            let newSortState;
            if (prevState.column === column) {
                // Cycle through: asc -> desc -> null
                switch (prevState.direction) {
                    case 'asc':
                        newSortState = { column, direction: 'desc' as const };
                        break;
                    case 'desc':
                        newSortState = { column: null, direction: null };
                        break;
                    default:
                        newSortState = { column, direction: 'asc' as const };
                        break;
                }
            } else {
                // New column, start with ascending
                newSortState = { column, direction: 'asc' as const };
            }

            // Save to localStorage
            const currentSettings = loadStorageSettings(tableKey, DEFAULT_TABLE_SETTINGS);
            saveStorageSettings(tableKey, {
                ...currentSettings,
                sortState: newSortState
            });

            return newSortState;
        });
    }, [tableKey]);

    const handleToggleColumnVisibility = useCallback((column: string) => {
        setHiddenColumns(prev => {
            const newHiddenColumns = {
                ...prev,
                [column]: !prev[column]
            };

            // Save to localStorage
            const currentSettings = loadStorageSettings(tableKey, DEFAULT_TABLE_SETTINGS);
            saveStorageSettings(tableKey, {
                ...currentSettings,
                hiddenColumns: newHiddenColumns
            });

            return newHiddenColumns;
        });
    }, [tableKey]);

    const sortedPositions = useMemo(() => {
        if (!sortState.column || !sortState.direction) {
            return positions;
        }

        return [...positions].sort((a, b) => {
            let aValue: number;
            let bValue: number;

            switch (sortState.column) {
                case 'bought':
                    aValue = a.pnl.bought;
                    bValue = b.pnl.bought;
                    break;
                case 'sold':
                    aValue = a.pnl.sold;
                    bValue = b.pnl.sold;
                    break;
                case 'holding':
                    aValue = a.pnl.holding;
                    bValue = b.pnl.holding;
                    break;
                case 'pnl':
                    aValue = a.pnl.profit;
                    bValue = b.pnl.profit;
                    break;
                default:
                    return 0;
            }

            if (sortState.direction === 'asc') {
                return aValue - bValue;
            } else {
                return bValue - aValue;
            }
        });
    }, [positions, sortState]);

    const headers = useMemo(() => positionHeaders, []);

    const renderTableContent = () => {
        if (loading && positions.length === 0) {
            return (
                <div className="flex h-32 items-center justify-center">
                    <div className="text-gray-200">Loading...</div>
                </div>
            );
        }

        if (sortedPositions.length === 0) {
            return (
                <div className="flex h-32 items-center justify-center text-gray-400">No positions found</div>
            );
        }

        const positionRows = sortedPositions.map((position, index) => (
            <PositionRow
                key={`${position.token_address}-${index}`}
                position={position}
                index={index}
                isCopied={isCopied}
                onCopyAddress={handleCopyAddress}
                onTokenClick={onTokenClick}
                onFlexClick={onFlexClick}
                headers={headers}
                hiddenColumns={hiddenColumns}
            />
        ));

        if (useInfiniteScroll && fetchMoreData) {
            return (
                <InfiniteScroll
                    dataLength={sortedPositions.length}
                    next={fetchMoreData}
                    hasMore={hasMore}
                    loader={<div className="py-4 text-center">Loading more positions...</div>}
                    scrollableTarget="scrollableDiv"
                    endMessage={<div className="py-4 text-center text-black-100">No more positions to load.</div>}
                    style={{ overflow: 'visible' }}
                    className="divide-y divide-black-400"
                >
                    {positionRows}
                </InfiniteScroll>
            );
        }

        return (
            <div className="divide-y divide-black-400">
                {positionRows}
            </div>
        );
    };

    const containerClassName = useInfiniteScroll
        ? "relative flex h-full w-full flex-col bg-black-800 px-4 font-mono shadow-sm"
        : "relative h-full w-full bg-black-800 font-mono shadow-sm";

    const bodyClassName = useInfiniteScroll
        ? "min-h-0 flex-1 overflow-auto"
        : `overflow-auto`;

    const bodyStyle = useInfiniteScroll
        ? {}
        : { maxHeight, minHeight };

    return (
        <div className={containerClassName} style={useInfiniteScroll ? {} : { maxHeight }}>
            {(title || showRefreshButton) && (
                <div className="flex items-center justify-between border-b border-black-400 px-3 py-3">
                    <div className="text-sm font-semibold text-gray-200">{title}</div>
                    {showRefreshButton && onRefresh && (
                        <button
                            className="text-sm leading-snug text-gray-200 hover:cursor-pointer hover:text-gray-100"
                            onClick={onRefresh}
                        >
                            Refresh
                        </button>
                    )}
                </div>
            )}

            <div className="relative">
                <div
                    ref={headerRef}
                    onScroll={handleHeaderScroll}
                    className={`${useInfiniteScroll ? 'flex flex-shrink-0' : 'sticky flex'} overflow-x-auto border-b border-black-400 bg-black-800 text-xs font-semibold uppercase text-black-100 ${sortedPositions.length > 10 ? 'pr-[4px]' : ''}`}
                >
                    {headers.map((header, index) => (
                        <div
                            key={index}
                            className="flex items-center whitespace-nowrap pb-2 pt-2 text-xs"
                            style={{
                                width: header.width,
                                minWidth: header.minWidth,
                                justifyContent:
                                    header.align === 'center' ? 'center' : header.align === 'left' ? 'flex-start' : 'flex-end',
                                paddingLeft: header.align === 'left' ? '8px' : '0',
                                paddingRight: header.align === 'right' ? '8px' : '0'
                            }}
                        >
                            {header.key !== 'action' && (
                                <div className="flex items-center gap-1">
                                    <span>{header.label}</span>
                                    {header.type === 'number' && (
                                        <>
                                            <button
                                                className="flex flex-col hover:text-gray-200"
                                                onClick={() => handleSort(header.key as SortableColumn)}
                                            >
                                                <LiaSortUpSolid
                                                    className={
                                                        sortState.column === header.key && sortState.direction === 'asc'
                                                            ? 'text-cyan-300'
                                                            : ''
                                                    }
                                                />
                                                <LiaSortDownSolid
                                                    style={{ marginTop: -5 }}
                                                    className={
                                                        sortState.column === header.key && sortState.direction === 'desc'
                                                            ? 'text-cyan-300'
                                                            : ''
                                                    }
                                                />
                                            </button>
                                            <button
                                                className={`hover:text-gray-200 ${hiddenColumns[header.key] ? 'text-cyan-300' : ''}`}
                                                onClick={() => handleToggleColumnVisibility(header.key)}
                                            >
                                                {hiddenColumns[header.key] ? <RiEyeLine /> : <RiEyeCloseLine />}
                                            </button>
                                        </>
                                    )}
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                <div
                    ref={bodyRef}
                    onScroll={handleBodyScroll}
                    className={bodyClassName}
                    style={bodyStyle}
                    id={useInfiniteScroll ? "scrollableDiv" : undefined}
                >
                    {renderTableContent()}
                </div>
            </div>
        </div>
    );
} 