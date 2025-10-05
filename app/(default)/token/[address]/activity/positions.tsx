'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import PnlCard from '@/components/ui/pnl-card';
import PositionTable from '@/components/shared/PositionTable';
import { useUser } from '@/providers/user-provider';
import type { PortfolioPosition, PortfolioPositionsResponse } from '@/types/api';

const Positions = () => {
    const router = useRouter();
    const { authToken } = useUser();
    const [positions, setPositions] = useState<PortfolioPosition[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [hasMore, setHasMore] = useState(true);
    const [page, setPage] = useState(1);
    const [isPnlModalOpen, setIsPnlModalOpen] = useState(false);
    const [selectedPosition, setSelectedPosition] = useState<PortfolioPosition | null>(null);

    const fetchPositions = useCallback(
        async (pageNum: number) => {
            if (!authToken) {
                setLoading(false);
                return;
            }

            try {
                setLoading(pageNum === 1);
                const response = await axios.get<PortfolioPositionsResponse>(
                    `https://api.vanish.trade/v3/portfolio/positions/current?page=${pageNum}&limit=20`,
                    {
                        headers: {
                            'Content-Type': 'application/json',
                            Accept: 'application/json'
                        }
                    }
                );

                if (pageNum === 1) {
                    setPositions(response.data.positions);
                } else {
                    setPositions((prev) => [...prev, ...response.data.positions]);
                }

                setHasMore(response.data.positions.length === 20);
                setError(null);
            } catch (err) {
                console.error('Failed to fetch positions:', err);
                setError(err instanceof Error ? err.message : 'Failed to fetch positions');
                setHasMore(false);
            } finally {
                setLoading(false);
            }
        },
        [authToken]
    );

    const fetchMoreData = useCallback(() => {
        const nextPage = page + 1;
        setPage(nextPage);
        fetchPositions(nextPage);
    }, [page, fetchPositions]);

    const handleTokenClick = useCallback(
        (address: string) => {
            router.push(`/token/${address}`);
        },
        [router]
    );

    const handleFlexClick = useCallback((position: PortfolioPosition) => {
        setSelectedPosition(position);
        setIsPnlModalOpen(true);
    }, []);

    const handleClosePnlModal = useCallback(() => {
        setIsPnlModalOpen(false);
        setSelectedPosition(null);
    }, []);

    useEffect(() => {
        fetchPositions(1);
    }, [fetchPositions]);

    if (error) {
        return (
            <div className="p-2">
                <div className="flex h-32 items-center justify-center text-[#FF3A68]">{error}</div>
            </div>
        );
    }

    return (
        <>
            <PositionTable
                positions={positions}
                loading={loading}
                onTokenClick={handleTokenClick}
                onFlexClick={handleFlexClick}
                hasMore={hasMore}
                fetchMoreData={fetchMoreData}
                tableKey="positions"
                useInfiniteScroll={true}
            />

            {selectedPosition && (
                <PnlCard
                    isOpen={isPnlModalOpen}
                    onClose={handleClosePnlModal}
                    profitAmount={Math.abs(selectedPosition.pnl.profit)}
                    silentRewardsAmount={selectedPosition.pnl.profit * 0.05}
                    referralLink="vanish.trade/ref=5TR9L"
                />
            )}
        </>
    );
};

export default Positions;
