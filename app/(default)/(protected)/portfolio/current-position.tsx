'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import PnlCard from '@/components/ui/pnl-card';
import PositionTable from '@/components/shared/PositionTable';
import { useUser } from '@/providers/user-provider';
import type { PortfolioPosition, PortfolioPositionsResponse } from '@/types/api';

export default function CurrentPosition() {
  const router = useRouter();
  const { authToken } = useUser();
  const [positions, setPositions] = useState<PortfolioPosition[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isPnlModalOpen, setIsPnlModalOpen] = useState(false);
  const [selectedPosition, setSelectedPosition] = useState<PortfolioPosition | null>(null);

  const fetchPositions = useCallback(async () => {
    if (!authToken) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const response = await axios.get<PortfolioPositionsResponse>(
        'https://api.vanish.trade/v3/portfolio/positions/current',
        {
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json'
          }
        }
      );

      setPositions(response.data.positions);
      setError(null);
    } catch (err) {
      console.error('Failed to fetch positions:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch positions');
    } finally {
      setLoading(false);
    }
  }, [authToken]);

  const handleRefresh = useCallback(() => {
    fetchPositions();
  }, [fetchPositions]);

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
    fetchPositions();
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
      <div className="p-2 font-mono shadow-sm">
        <PositionTable
          positions={positions}
          loading={loading}
          onTokenClick={handleTokenClick}
          onFlexClick={handleFlexClick}
          onRefresh={handleRefresh}
          tableKey="current-positions"
          title="Current Positions"
          showRefreshButton={false}
          useInfiniteScroll={false}
          maxHeight="400px"
          minHeight="280px"
        />
      </div>

      {selectedPosition && (
        <PnlCard
          isOpen={isPnlModalOpen}
          onClose={handleClosePnlModal}
          profitAmount={selectedPosition.pnl.profit}
          silentRewardsAmount={selectedPosition.silent_reward_stats.rewards_lifetime}
          referralLink="vanish.trade/ref=5TR9L"
        />
      )}
    </>
  );
}
