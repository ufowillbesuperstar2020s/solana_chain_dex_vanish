'use client';

import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import InfiniteScroll from 'react-infinite-scroll-component';
import { FiExternalLink } from 'react-icons/fi';
import axios from 'axios';
import Tooltip from '@/components/ui/tooltip';
import Icons from '@/components/ui/icons';
import { useTokenInfo } from '@/providers/tokenInfo-provider';
import { getTokenInfo } from '@/utils/token/getTokenInfo';
import formatTransactionDate from '@/utils/formatTransactionDate';
import { formatLongNumber, shrinkAddress, debounce } from '@/utils';
import { TransformedTransaction, Item, ApiResponse } from '@/types/api';

const transactionHeaders = [
  {
    key: 'txDate',
    label: 'Date (UTC)',
    type: 'text',
    minWidth: '176px',
    width: '20%',
    align: 'left'
  },
  {
    key: 'type',
    label: 'Type',
    type: 'text',
    minWidth: '80px',
    width: '10%',
    align: 'center'
  },
  {
    key: 'price',
    label: 'Price',
    type: 'text',
    minWidth: '80px',
    width: '10%',
    align: 'left'
  },
  {
    key: 'mc',
    label: 'MC',
    type: 'text',
    minWidth: '80px',
    width: '10%',
    align: 'left'
  },
  {
    key: 'sol',
    label: 'SOL',
    type: 'text',
    minWidth: '60px',
    width: '10%',
    align: 'left'
  },
  {
    key: 'usd',
    label: 'USD',
    type: 'text',
    minWidth: '60px',
    width: '10%',
    align: 'left'
  },
  {
    key: 'token',
    label: '',
    type: 'text',
    minWidth: '80px',
    width: '10%',
    align: 'left'
  },
  {
    key: 'maker',
    label: 'MAKER',
    type: 'action',
    minWidth: '144px',
    width: '20%',
    align: 'right'
  }
];

const TransactionRow = React.memo(
  ({
    transaction,
    state,
    setState,
    headers
  }: {
    transaction: TransformedTransaction;
    state: any;
    setState: any;
    headers: any[];
  }) => {
    return (
      <div className="flex min-w-max cursor-pointer items-center whitespace-nowrap transition duration-200 hover:bg-black-700">
        {headers.map((header, index) => (
          <div
            key={index}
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
            {header.key === 'txDate' ? (
              <div className="flex items-center gap-1">
                <span className="whitespace-nowrap font-mono text-sm text-gray-200">
                  {formatTransactionDate(transaction.txDate)}
                </span>
                <FiExternalLink
                  className="cursor-pointer text-black-100 hover:text-gray-200"
                  size={14}
                  onClick={(e) => {
                    e.stopPropagation();
                    window.open(`https://solscan.io/tx/${transaction.txHash}`, '_blank');
                  }}
                />
              </div>
            ) : header.key === 'type' ? (
              <span
                className={`flex w-14 items-center justify-center rounded-[5px] text-sm font-semibold ${transaction.type === 'Buy'
                  ? 'bg-[rgba(52,189,104,0.2)] text-[rgb(74,255,68)]'
                  : 'bg-[rgba(71,32,35,0.9)] text-[rgb(253,60,60)]'
                  }`}
              >
                {transaction.type}
              </span>
            ) : header.key === 'price' ? (
              <span className="font-mono text-gray-200">${formatLongNumber(transaction.price, 'jsx')}</span>
            ) : header.key === 'mc' ? (
              <span className="font-mono text-gray-200">{transaction.mc}</span>
            ) : header.key === 'sol' ? (
              <span className="font-mono text-gray-200">{transaction.sol.toFixed(3)}</span>
            ) : header.key === 'usd' ? (
              <span className="font-mono text-gray-200">${transaction.usd ? transaction.usd.toFixed(2) : '0.00'}</span>
            ) : header.key === 'token' ? (
              <span className="font-mono text-gray-200">{formatLongNumber(transaction.token, 'jsx')}</span>
            ) : header.key === 'maker' ? (
              <div className="flex items-center justify-end gap-1 px-2">
                <Tooltip
                  bg="dark"
                  position="bottom-right"
                  header={
                    <button
                      className="truncate text-turquoise-200 hover:underline"
                      onClick={(e) => {
                        e.stopPropagation();
                        window.open(`https://solscan.io/account/${transaction.maker}`, '_blank');
                      }}
                    >
                      {shrinkAddress(transaction.maker, 5)}
                    </button>
                  }
                >
                  <>
                    {/* <div className="w-[180px] p-2 text-xs text-gray-200">
                      <div className="flex justify-between">
                        <span>Bought:</span>
                        <span>5 SOL</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Sold:</span>
                        <span>0 SOL</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Holding:</span>
                        <span>10 SOL</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Unrealized:</span>
                        <span>10 SOL</span>
                      </div>
                      <div className="mt-2 flex items-center justify-center gap-2">
                        <IoWalletSharp size={16} className="text-black-100" />
                        <span className="truncate text-turquoise-200">
                          {transaction.maker.slice(0, 4)}..{transaction.maker.slice(-4)}
                        </span>
                        <FiExternalLink
                          className="cursor-pointer text-black-100 hover:text-gray-200"
                          onClick={(e) => {
                            e.stopPropagation();
                            window.open(`https://solscan.io/account/${transaction.maker}`, '_blank');
                          }}
                        />
                      </div>
                    </div> */}
                  </>
                </Tooltip>
                <button
                  className="flex cursor-pointer items-center justify-center text-black-100 hover:text-gray-200"
                  onClick={(e) => {
                    e.stopPropagation();
                    setState({
                      ...state,
                      filterInput: state.filterInput === '' ? transaction.maker : ''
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

const TransactionTable = React.memo(
  ({
    transactions,
    state,
    setState,
    onFilterClick,
    symbol,
    hasMore,
    fetchMoreData
  }: {
    transactions: TransformedTransaction[];
    state: any;
    setState: any;
    onFilterClick: () => void;
    symbol?: string;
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

    // Update the token header dynamically
    const headers = useMemo(() => {
      const updatedHeaders = [...transactionHeaders];
      const tokenHeaderIndex = updatedHeaders.findIndex((h) => h.key === 'token');
      if (tokenHeaderIndex !== -1 && symbol) {
        updatedHeaders[tokenHeaderIndex] = {
          ...updatedHeaders[tokenHeaderIndex],
          label: `$${symbol}`
        };
      }
      return updatedHeaders;
    }, [symbol]);

    return (
      <div className="relative flex h-full w-full flex-col bg-black-800 px-4 font-mono shadow-sm">
        {/* Header - Fixed height */}
        <div
          ref={headerRef}
          onScroll={handleHeaderScroll}
          className={`flex flex-shrink-0 overflow-x-auto border-b border-black-400 bg-black-800 text-xs font-semibold uppercase text-black-100 ${transactions.length > 10 ? 'pr-[4px]' : ''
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
              {header.key === 'maker' ? (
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
        <div ref={bodyRef} onScroll={handleBodyScroll} className="min-h-0 flex-1 overflow-auto" id="scrollableDiv">
          <InfiniteScroll
            dataLength={transactions.length}
            next={fetchMoreData}
            hasMore={hasMore}
            loader={<div className="py-4 text-center">Loading more transactions...</div>}
            scrollableTarget="scrollableDiv"
            endMessage={<div className="py-4 text-center text-black-100">No more transactions to load.</div>}
            style={{ overflow: 'visible' }}
            className="divide-y divide-black-400"
          >
            {transactions.map((transaction, index) => (
              <TransactionRow
                key={index}
                transaction={transaction}
                state={state}
                setState={setState}
                headers={headers}
              />
            ))}
          </InfiniteScroll>
        </div>
      </div>
    );
  }
);

const Transactions = () => {
  const [state, setState] = useState({
    transactions: [] as TransformedTransaction[],
    filteredTransactions: [] as TransformedTransaction[],
    filterInput: '',
    hasMore: true,
    page: 1,
    isFilterModalVisible: false,
    solPrice: null as number | null,
    loading: false,
    error: null as any
  });

  const { tokenAddress, tokenMetadata, setTokenMetadata } = useTokenInfo();



  const transformTransactions = useCallback(
    (data: Item[]): TransformedTransaction[] => {
      if (state.solPrice === null) return [];

      return data.map((item) => {
        const txHash = item.txHash;
        const isBuy = item.side === 'buy';
        const solPrice = state.solPrice!; // We know it's not null here due to the check above
        const solAmount = isBuy
          ? (item.from.uiAmount * item.from.nearestPrice) / solPrice
          : (item.to.uiAmount * item.to.nearestPrice) / solPrice;

        const tokenAmount = isBuy ? item.to.uiAmount : item.from.uiAmount;
        const formattedPrice = isBuy ? item.to.nearestPrice : item.from.nearestPrice;
        const formattedSolAmount = solAmount ? solAmount.toFixed(6) : '0.000000';
        const formattedTokenAmount = tokenAmount ? tokenAmount.toFixed(2) : '0.00';
        const formattedUsdAmount = solAmount ? (solAmount * solPrice).toFixed(2) : '0.00';
        const usd = Number(formattedUsdAmount);
        const marketCap = formatLongNumber(tokenMetadata?.birdeye?.marketCap) as string;

        return {
          txHash,
          txDate: new Date(item.blockUnixTime * 1000),
          type: isBuy ? 'Buy' : 'Sell',
          price: Number(formattedPrice),
          mc: marketCap,
          sol: Number(formattedSolAmount),
          usd,
          token: Number(formattedTokenAmount),
          maker: item.owner,
          solprice: item.base?.nearestPrice ?? 0
        };
      });
    },
    [state.solPrice, tokenMetadata?.birdeye?.marketCap]
  );

  const fetchTransactions = useCallback(
    async (pageNum: number) => {
      try {
        setState((prev) => ({ ...prev, loading: true }));
        const response = await axios.get(
          `/api/birdeye/defi?endpoint=transactions&address=${tokenAddress}&offset=${(pageNum - 1) * 20}&limit=20&tx_type=all&sort_type=desc`
        );
        const res: ApiResponse = response.data;

        if (res.success) {
          const apiTransactions: Item[] = res.data.items;
          const transformedTransactions = transformTransactions(apiTransactions);

          setState((prev) => ({
            ...prev,
            transactions:
              pageNum === 1
                ? transformedTransactions
                : [...prev.transactions, ...transformedTransactions].sort(
                  (a, b) => b.txDate.getTime() - a.txDate.getTime()
                ),
            hasMore: apiTransactions.length === 20,
            loading: false
          }));
        } else {
          setState((prev) => ({ ...prev, hasMore: false, loading: false }));
        }
      } catch (error) {
        console.log('Error fetching transactions:', error);
        setState((prev) => ({ ...prev, hasMore: false, loading: false, error }));
      }
    },
    [tokenAddress, transformTransactions]
  );

  useEffect(() => {
    const fetchTokenInfo = async () => {
      try {
        const solanaInfo = await getTokenInfo('So11111111111111111111111111111111111111112');
        setState((prev) => ({ ...prev, solPrice: solanaInfo?.price ?? 0 }));
      } catch (error) {
        console.log('Error fetching token info:', error);
      }
    };

    fetchTokenInfo();
  }, []);

  useEffect(() => {
    if (!tokenAddress || !tokenMetadata || state.solPrice === null) return;
    fetchTransactions(1);
  }, [tokenAddress, tokenMetadata, state.solPrice]);

  useEffect(() => {
    if (state.filterInput) {
      const filtered = state.transactions.filter((txn) =>
        txn.maker.toLowerCase().includes(state.filterInput.toLowerCase())
      );
      setState((prev) => ({ ...prev, filteredTransactions: filtered }));
    } else {
      setState((prev) => ({ ...prev, filteredTransactions: state.transactions }));
    }
  }, [state.filterInput, state.transactions]);

  useEffect(() => {
    if (state.solPrice === null) return;

    const socket = new WebSocket(`wss://chart-api.vanish.trade/ws/transactions`);

    socket.onopen = () => {
      const msg = {
        type: 'SUBSCRIBE_TXS',
        data: {
          address: window.gTokenAddress
        }
      };
      socket.send(JSON.stringify(msg));
    };

    socket.onmessage = (event) => {
      const receivedData = JSON.parse(event.data);

      if (receivedData.type === 'TXS_DATA') {
        const items: Item[] = receivedData.data;

        const newTransactions = transformTransactions(items);

        setState((prev) => ({
          ...prev,
          transactions: [...newTransactions, ...prev.transactions].sort(
            (a, b) => b.txDate.getTime() - a.txDate.getTime()
          )
        }));

        if (items[0]) {
          setTokenMetadata((prev: any) => ({
            ...prev,
            price: items[0].tokenPrice
          }));
        }
      }
    };

    socket.onerror = (error) => {
      console.log('WebSocket Error: ', error);
    };

    socket.onclose = () => {
      console.log('WebSocket connection closed');
    };

    return () => socket.close();
  }, [state.solPrice, tokenAddress]);

  const fetchMoreData = () => {
    const nextPage = state.page + 1;
    setState((prev) => ({ ...prev, page: nextPage }));
    fetchTransactions(nextPage);
  };

  const handleApplyFilter = () => {
    setState((prev) => ({ ...prev, isFilterModalVisible: false }));
  };

  const handleClearFilter = () => {
    setState((prev) => ({ ...prev, filterInput: '', isFilterModalVisible: false }));
  };

  // Memoize the filtered transactions
  const filteredTransactions = useMemo(() => {
    if (!state.filterInput) return state.transactions;
    return state.transactions.filter((txn) => txn.maker.toLowerCase().includes(state.filterInput.toLowerCase()));
  }, [state.transactions, state.filterInput]);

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
            <h3 className="text-xl font-bold text-gray-200">Filter by Maker</h3>
            <span className="text-sm text-gray-400">My Trades</span>
          </div>
          <input
            type="text"
            className="w-full rounded border border-gray-500 bg-[#181818] px-3 py-2 text-sm text-gray-200 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-400"
            value={state.filterInput}
            onChange={(e) => debouncedSetFilterInput(e.target.value)}
            placeholder="Enter maker address"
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
      <TransactionTable
        transactions={filteredTransactions}
        state={state}
        setState={setState}
        onFilterClick={() => setState((prev) => ({ ...prev, isFilterModalVisible: true }))}
        symbol={tokenMetadata?.birdeye?.symbol}
        hasMore={state.hasMore}
        fetchMoreData={fetchMoreData}
      />
      {FilterModal}
    </>
  );
};

export default Transactions;
