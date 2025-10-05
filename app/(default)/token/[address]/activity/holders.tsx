'use client';

import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import InfiniteScroll from 'react-infinite-scroll-component';
import { AiOutlineExport } from 'react-icons/ai';
import { FiExternalLink } from 'react-icons/fi';
import { IoWalletSharp } from 'react-icons/io5';
import axios from 'axios';
import Tooltip from '@/components/ui/tooltip';
import Icons from '@/components/ui/icons';
import { useTokenInfo } from '@/providers/tokenInfo-provider';
import { shrinkAddress, debounce, formatLongNumber, formatPercent } from '@/utils';

interface Holder {
  address: string;
  percentage: number;
  amount: number;
  value: number;
  txns?: number;
}

interface ApiResponse {
  success: boolean;
  data: {
    items: any[];
  };
}

const holdersHeaders = [
  {
    key: 'rank',
    label: 'RANK',
    type: 'text',
    minWidth: '60px',
    width: '8%',
    align: 'left'
  },
  {
    key: 'address',
    label: 'ADDRESS',
    type: 'text',
    minWidth: '160px',
    width: '25%',
    align: 'left'
  },
  {
    key: 'percentage',
    label: '%',
    type: 'text',
    minWidth: '80px',
    width: '12%',
    align: 'left'
  },
  {
    key: 'amount',
    label: 'AMOUNT',
    type: 'text',
    minWidth: '120px',
    width: '15%',
    align: 'left'
  },
  {
    key: 'value',
    label: 'VALUE',
    type: 'text',
    minWidth: '100px',
    width: '12%',
    align: 'left'
  },
  {
    key: 'txns',
    label: 'TXNS',
    type: 'action',
    minWidth: '80px',
    width: '10%',
    align: 'center'
  },
  {
    key: 'export',
    label: 'EXP',
    type: 'text',
    minWidth: '60px',
    width: '8%',
    align: 'center'
  },
  {
    key: 'actions',
    label: 'FILTER',
    type: 'action',
    minWidth: '80px',
    width: '10%',
    align: 'right'
  }
];

const HolderRow = React.memo(
  ({
    holder,
    index,
    state,
    setState,
    headers,
    tokenSymbol
  }: {
    holder: Holder;
    index: number;
    state: any;
    setState: any;
    headers: any[];
    tokenSymbol?: string;
  }) => {
    return (
      <div className="flex min-w-max cursor-pointer items-center whitespace-nowrap transition duration-200 hover:bg-black-700">
        {headers.map((header, headerIndex) => (
          <div
            key={headerIndex}
            className="flex items-center py-1 text-xs"
            style={{
              width: header.width,
              minWidth: header.minWidth,
              justifyContent:
                header.align === 'center' ? 'center' : header.align === 'right' ? 'flex-end' : 'flex-start',
              paddingLeft: header.align === 'left' ? '8px' : '0',
              paddingRight: header.align === 'right' ? '8px' : '0'
            }}
          >
            {header.key === 'rank' ? (
              <span className="font-mono text-sm text-gray-200">{index + 1}</span>
            ) : header.key === 'address' ? (
              <div className="flex items-center gap-2">
                <Tooltip
                  bg="dark"
                  position="bottom-left"
                  header={
                    <a
                      href={`https://solscan.io/account/${holder.address}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-ConsolaRegular truncate text-turquoise-200 hover:underline"
                    >
                      {shrinkAddress(holder.address, 5)}
                    </a>
                  }
                >
                  <div className="w-[200px] p-2 text-xs text-gray-200">
                    <div className="flex justify-between">
                      <span>Holdings:</span>
                      <span>
                        {formatLongNumber(holder.amount, 'jsx')} {tokenSymbol}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Value:</span>
                      <span>${holder.value.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Percentage:</span>
                      <span>{formatPercent(holder.percentage)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Transactions:</span>
                      <span>{holder.txns || 0}</span>
                    </div>
                    <div className="mt-2 flex items-center justify-center gap-2">
                      <IoWalletSharp size={16} className="text-black-100" />
                      <span className="truncate text-turquoise-200">
                        {holder.address.slice(0, 4)}..{holder.address.slice(-4)}
                      </span>
                      <FiExternalLink
                        className="cursor-pointer text-black-100 hover:text-gray-200"
                        onClick={(e) => {
                          e.stopPropagation();
                          window.open(`https://solscan.io/account/${holder.address}`, '_blank');
                        }}
                      />
                    </div>
                  </div>
                </Tooltip>
                <FiExternalLink
                  className="cursor-pointer hover:text-gray-200"
                  size={14}
                  onClick={(e) => {
                    e.stopPropagation();
                    window.open(`https://solscan.io/account/${holder.address}`, '_blank');
                  }}
                />
              </div>
            ) : header.key === 'percentage' ? (
              <span className="font-mono text-gray-200">{(holder.percentage / 10).toFixed(2)}%</span>
            ) : header.key === 'amount' ? (
              <span className="font-mono text-gray-200">{formatLongNumber(holder.amount, 'jsx')}</span>
            ) : header.key === 'value' ? (
              <span className="font-mono text-gray-200">${formatLongNumber(holder.value, 'jsx')}</span>
            ) : header.key === 'txns' ? (
              <span className="font-mono text-gray-200">{holder.txns || 0}</span>
            ) : header.key === 'export' ? (
              <AiOutlineExport
                size={16}
                className="cursor-pointer text-black-100 hover:text-gray-200"
                onClick={(e) => {
                  e.stopPropagation();
                  // Export functionality can be implemented here
                }}
              />
            ) : header.key === 'actions' ? (
              <div className="flex items-center justify-end gap-1 px-2">
                <button
                  className="flex cursor-pointer items-center justify-center text-black-100 hover:text-gray-200"
                  onClick={(e) => {
                    e.stopPropagation();
                    setState({
                      ...state,
                      filterInput: state.filterInput === '' ? holder.address : ''
                    });
                  }}
                >
                  <Icons icon={state.filterInput === '' ? 'filter' : 'close'} size={16} />
                </button>
              </div>
            ) : null}
          </div>
        ))}
      </div>
    );
  }
);

const HoldersTable = React.memo(
  ({
    holders,
    state,
    setState,
    onFilterClick,
    tokenSymbol,
    hasMore,
    fetchMoreData
  }: {
    holders: Holder[];
    state: any;
    setState: any;
    onFilterClick: () => void;
    tokenSymbol?: string;
    hasMore: boolean;
    fetchMoreData: () => void;
  }) => {
    const headerRef = useRef<HTMLDivElement>(null);
    const bodyRef = useRef<HTMLDivElement>(null);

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

    const headers = useMemo(() => {
      const updatedHeaders = [...holdersHeaders];
      const actionsHeaderIndex = updatedHeaders.findIndex((h) => h.key === 'actions');
      if (actionsHeaderIndex !== -1) {
        updatedHeaders[actionsHeaderIndex] = {
          ...updatedHeaders[actionsHeaderIndex],
          label: 'FILTER'
        };
      }
      return updatedHeaders;
    }, []);

    return (
      <div className="relative h-full w-full bg-black-800 px-4 font-mono shadow-sm flex flex-col">
        {/* Header - Fixed height */}
        <div
          ref={headerRef}
          onScroll={handleHeaderScroll}
          className={`flex overflow-x-auto border-b border-black-400 bg-black-800 text-xs font-semibold uppercase text-black-100 flex-shrink-0 ${holders.length > 10 ? 'pr-[4px]' : ''
            }`}
        >
          {headers.map((header, index) => (
            <div
              key={index}
              className="flex items-center whitespace-nowrap pb-2 text-xs"
              style={{
                width: header.width,
                minWidth: header.minWidth,
                justifyContent:
                  header.align === 'center' ? 'center' : header.align === 'right' ? 'flex-end' : 'flex-start',
                paddingLeft: header.align === 'left' ? '8px' : '0',
                paddingRight: header.align === 'right' ? '8px' : '0'
              }}
            >
              {header.key === 'actions' ? (
                <div className="flex items-center justify-end gap-2 pl-2 pr-2">
                  {header.label}
                  <button
                    className="flex cursor-pointer items-center justify-center hover:text-gray-200"
                    onClick={onFilterClick}
                  >
                    <Icons icon="filter" size={20} />
                  </button>
                </div>
              ) : (
                header.label
              )}
            </div>
          ))}
        </div>

        {/* Body with Infinite Scroll - Flexible height */}
        <div
          ref={bodyRef}
          onScroll={handleBodyScroll}
          className="flex-1 overflow-auto min-h-0"
          id="holdersScrollableDiv"
        >
          <InfiniteScroll
            dataLength={holders.length}
            next={fetchMoreData}
            hasMore={hasMore}
            loader={<div className="py-4 text-center text-gray-200">Loading more holders...</div>}
            scrollableTarget="holdersScrollableDiv"
            endMessage={<div className="py-4 text-center text-black-100">No more holders to load.</div>}
            style={{ overflow: 'visible' }}
            className="divide-y divide-black-400"
          >
            {holders.map((holder, index) => (
              <HolderRow
                key={`${holder.address}-${index}`}
                holder={holder}
                index={index}
                state={state}
                setState={setState}
                headers={headers}
                tokenSymbol={tokenSymbol}
              />
            ))}
          </InfiniteScroll>
        </div>
      </div>
    );
  }
);

const Holders = () => {
  const [state, setState] = useState({
    holders: [] as Holder[],
    filteredHolders: [] as Holder[],
    filterInput: '',
    hasMore: true,
    page: 1,
    isFilterModalVisible: false,
    loading: false,
    error: null as any
  });

  const { tokenAddress, tokenMetadata } = useTokenInfo();



  const transformHolders = useCallback(
    (data: any[], tokenPrice?: number): Holder[] => {
      return data.map((item) => ({
        address: item.owner,
        percentage:
          (item.ui_amount /
            (tokenMetadata?.birdeye?.supply ? Number(tokenMetadata?.birdeye?.supply) / 10 ** (tokenMetadata?.birdeye?.decimals ?? 6) : 100000000)) *
          100,
        amount: item.ui_amount,
        value: item.ui_amount * (tokenPrice || tokenMetadata?.birdeye?.price || 0.001),
        txns: item.txns || 0
      }));
    },
    [tokenMetadata]
  );

  const fetchHolders = useCallback(
    async (pageNum: number) => {
      try {
        setState((prev) => ({ ...prev, loading: true }));
        const response = await axios.get(
          `/api/birdeye/defi?endpoint=holders&address=${tokenAddress}&offset=${(pageNum - 1) * 20}&limit=20&tx_type=all&sort_type=desc`
        );
        const res: ApiResponse = response.data;

        if (res.success) {
          const apiHolders = res.data.items;
          const transformedHolders = transformHolders(apiHolders, tokenMetadata?.birdeye?.price);

          setState((prev) => ({
            ...prev,
            holders: pageNum === 1 ? transformedHolders : [...prev.holders, ...transformedHolders],
            hasMore: apiHolders.length === 20,
            loading: false
          }));
        } else {
          setState((prev) => ({ ...prev, hasMore: false, loading: false }));
        }
      } catch (error) {
        console.log('Error fetching holders:', error);
        setState((prev) => ({ ...prev, hasMore: false, loading: false, error }));
      }
    },
    [tokenAddress, transformHolders, tokenMetadata?.birdeye?.price]
  );

  // WebSocket for real-time updates
  useEffect(() => {
    if (!tokenAddress) return;

    const socket = new WebSocket(`wss://chart-api.vanish.trade/ws/holders`);

    socket.onopen = () => {
      const msg = {
        type: 'SUBSCRIBE_HOLDERS',
        data: {
          address: tokenAddress
        }
      };
      socket.send(JSON.stringify(msg));
    };

    socket.onmessage = (event) => {
      const receivedData = JSON.parse(event.data);

      if (receivedData.type === 'HOLDERS_DATA') {
        const items = receivedData.data;
        const newHolders = transformHolders(items, tokenMetadata?.birdeye?.price);

        setState((prev) => ({
          ...prev,
          holders: newHolders
        }));
      }
    };

    socket.onerror = (error) => {
      console.log('WebSocket Error: ', error);
    };

    socket.onclose = () => {
      console.log('WebSocket connection closed');
    };

    return () => socket.close();
  }, [tokenAddress, transformHolders, tokenMetadata?.birdeye?.price]);

  useEffect(() => {
    if (!tokenAddress) return;
    fetchHolders(1);
  }, [tokenAddress, fetchHolders]);

  const fetchMoreData = useCallback(() => {
    const nextPage = state.page + 1;
    setState((prev) => ({ ...prev, page: nextPage }));
    fetchHolders(nextPage);
  }, [state.page, fetchHolders]);

  const handleApplyFilter = useCallback(() => {
    setState((prev) => ({ ...prev, isFilterModalVisible: false }));
  }, []);

  const handleClearFilter = useCallback(() => {
    setState((prev) => ({ ...prev, filterInput: '', isFilterModalVisible: false }));
  }, []);

  // Memoize the filtered holders
  const filteredHolders = useMemo(() => {
    if (!state.filterInput) return state.holders;
    return state.holders.filter((holder) => holder.address.toLowerCase().includes(state.filterInput.toLowerCase()));
  }, [state.holders, state.filterInput]);

  // Debounce the filter input changes
  const debouncedSetFilterInput = useMemo(
    () =>
      debounce((value: string) => {
        setState((prev) => ({ ...prev, filterInput: value }));
      }, 300),
    []
  );

  // Cleanup debounce on unmount
  useEffect(() => {
    return () => {
      debouncedSetFilterInput.cancel();
    };
  }, [debouncedSetFilterInput]);

  // Memoize the filter modal
  const FilterModal = useMemo(() => {
    if (!state.isFilterModalVisible) return null;

    return (
      <div className="bg-black fixed inset-0 z-50 flex items-center justify-center bg-opacity-60 font-mono">
        <div className="w-1/3 rounded-lg border border-gray-600 bg-[#181818] p-6 shadow-lg">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-xl font-bold text-gray-200">Filter by Address</h3>
            <span className="text-sm text-gray-400">Holders</span>
          </div>
          <input
            type="text"
            className="w-full rounded border border-gray-500 bg-[#181818] px-3 py-2 text-sm text-gray-200 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-400"
            value={state.filterInput}
            onChange={(e) => debouncedSetFilterInput(e.target.value)}
            placeholder="Enter holder address"
          />
          <div className="mt-6 flex justify-end gap-4">
            <button
              className="rounded border border-gray-500 px-6 py-2 text-sm text-gray-200 hover:bg-gray-700"
              onClick={handleClearFilter}
            >
              Clear
            </button>
            <button
              className="rounded border border-teal-400 px-6 py-2 text-sm text-gray-200 hover:bg-teal-700 hover:text-gray-200"
              onClick={handleApplyFilter}
            >
              Apply
            </button>
          </div>
        </div>
      </div>
    );
  }, [state.isFilterModalVisible, state.filterInput, debouncedSetFilterInput, handleClearFilter, handleApplyFilter]);

  return (
    <>
      <HoldersTable
        holders={filteredHolders}
        state={state}
        setState={setState}
        onFilterClick={() => setState((prev) => ({ ...prev, isFilterModalVisible: true }))}
        tokenSymbol={tokenMetadata?.birdeye?.symbol}
        hasMore={state.hasMore}
        fetchMoreData={fetchMoreData}
      />
      {FilterModal}
    </>
  );
};

export default Holders;
