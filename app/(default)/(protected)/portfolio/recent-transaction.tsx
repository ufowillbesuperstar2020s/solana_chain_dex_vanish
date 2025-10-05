'use client';

import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import InfiniteScroll from 'react-infinite-scroll-component';
import axios from 'axios';
import Icons from '@/components/ui/icons';
import { formatAmountByDecimal, formatLongNumber } from '@/utils';
import { Transaction } from '@/types/api';
import { useUser } from '@/providers/user-provider';

interface ApiResponse {
  transactions: Transaction[];
  total?: number;
  page?: number;
  page_size?: number;
  has_more?: boolean;
}

interface TransactionHeader {
  key: string;
  label: string;
  type: string;
  minWidth: string;
  width: string;
  align: 'left' | 'right' | 'center';
}

const RECENT_TRANSACTION_HEADERS: TransactionHeader[] = [
  {
    key: 'type',
    label: 'TYPE',
    type: 'text',
    minWidth: '100px',
    width: '30%',
    align: 'left'
  },
  {
    key: 'token',
    label: 'TOKEN',
    type: 'text',
    minWidth: '120px',
    width: '40%',
    align: 'left'
  },
  {
    key: 'amount',
    label: 'Amount',
    type: 'number',
    minWidth: '100px',
    width: '30%',
    align: 'right'
  }
];

const COLOR_PICKER = {
  deposit: 'bg-[#42FFFC]/20 text-[#42FFFC]',
  withdraw: 'bg-[#FF3A68]/20 text-[#FF3A68]',
  buy: 'bg-[#3DFF74]/20 text-[#3DFF74]',
  sell: 'bg-[#FF3A68]/20 text-[#FF3A68]'
} as const;

interface TransactionRowProps {
  transaction: Transaction;
  headers: TransactionHeader[];
}

const TransactionRow = React.memo(({ transaction, headers }: TransactionRowProps) => {
  const balance_change = useMemo(
    () => transaction.balance_changes.find((tr) => tr.token_address === transaction.token_address),
    [transaction.balance_changes, transaction.token_address]
  );

  const handleSolscanClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      window.open(`https://solscan.io/tx/${transaction.tx_id}`, '_blank');
    },
    [transaction.tx_id]
  );

  return (
    <div className="flex min-w-max cursor-pointer items-center whitespace-nowrap transition duration-200 hover:bg-black-700">
      {headers.map((header) => (
        <div
          key={header.key}
          className="flex items-center py-2 text-sm"
          style={{
            width: header.width,
            minWidth: header.minWidth,
            justifyContent: header.align === 'center' ? 'center' : header.align === 'right' ? 'flex-end' : 'flex-start',
            paddingLeft: header.align === 'left' ? '8px' : '0',
            paddingRight: header.align === 'right' ? '8px' : '0'
          }}
        >
          {header.key === 'type' ? (
            <div className="flex items-center gap-1">
              <div
                className={`flex h-6 w-6 items-center justify-center rounded-full ${COLOR_PICKER[transaction.action_type as keyof typeof COLOR_PICKER] || ''}`}
              >
                <Icons
                  icon={
                    transaction.action_type === 'sell' || transaction.action_type === 'buy'
                      ? 'coins'
                      : transaction.action_type
                  }
                  size={10}
                />
              </div>
              <p className="capitalize text-gray-200">{transaction.action_type}</p>
            </div>
          ) : header.key === 'token' ? (
            <div className="text-left text-gray-200">{transaction.token_info.name}</div>
          ) : header.key === 'amount' ? (
            <div
              className={`flex items-center text-center font-mono ${transaction.action_type === 'deposit' || transaction.action_type === 'buy'
                ? 'text-[#3DFF74]'
                : 'text-gray-200'
                }`}
            >
              <>
                {balance_change?.change ? (
                  <>
                    {transaction.action_type === 'deposit' || transaction.action_type === 'buy' ? '+' : ''}
                    {formatLongNumber(
                      Number(formatAmountByDecimal(Number(balance_change?.change), Number(transaction.token_info.decimals)))
                    )}
                  </>
                ) : <span className="text-[#FF3A68] capitalize">{transaction.status}</span>}
                <button
                  onClick={handleSolscanClick}
                  className={`pl-1 ${transaction.status === 'completed' ? 'text-black-100 hover:text-gray-200' : 'text-[#FF3A68]'}`}
                >
                  <Icons icon={transaction.status === 'completed' ? 'solScan' : 'error'} size={12} />
                </button>
              </>
            </div>
          ) : null}
        </div>
      ))}
    </div>
  );
});

interface TransactionTableProps {
  transactions: Transaction[];
  loading: boolean;
  hasMore: boolean;
  fetchMoreData: () => void;
}

const RecentTransactionTable = React.memo(
  ({ transactions, loading, hasMore, fetchMoreData }: TransactionTableProps) => {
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

    return (
      <div className="relative h-full max-h-[400px] w-full bg-black-800 font-mono shadow-sm">
        <div className="border-b border-black-400 px-3 py-3">
          <div className="text-sm font-semibold text-gray-100">Recent Transactions</div>
        </div>

        <div className="relative">
          <div
            ref={headerRef}
            onScroll={handleHeaderScroll}
            className={`sticky flex overflow-x-auto border-b border-black-400 bg-black-800 text-xs font-semibold uppercase text-[#979797] ${transactions.length > 10 ? 'pr-[4px]' : ''}`}
          >
            {RECENT_TRANSACTION_HEADERS.map((header) => (
              <div
                key={header.key}
                className="flex items-center whitespace-nowrap pb-2 pt-2 text-xs"
                style={{
                  width: header.width,
                  minWidth: header.minWidth,
                  justifyContent:
                    header.align === 'center' ? 'center' : header.align === 'right' ? 'flex-end' : 'flex-start',
                  paddingLeft: header.align === 'left' ? '8px' : '0',
                  paddingRight: header.align === 'right' ? '8px' : '0'
                }}
              >
                <div className="flex items-center gap-1">
                  <span>{header.label}</span>
                </div>
              </div>
            ))}
          </div>

          {loading ? (
            <div className="flex h-32 items-center justify-center">
              <div className="text-gray-200">Loading...</div>
            </div>
          ) : (
            <div
              ref={bodyRef}
              onScroll={handleBodyScroll}
              className="max-h-[280px] min-h-[280px] overflow-auto"
              id="recentTransactionsScrollableDiv"
            >
              <InfiniteScroll
                dataLength={transactions.length}
                next={fetchMoreData}
                hasMore={hasMore}
                loader={<div className="py-4 text-center">Loading more transactions...</div>}
                scrollableTarget="recentTransactionsScrollableDiv"
                endMessage={<div className="py-4 text-center text-black-100">No more transactions to load.</div>}
                style={{ overflow: 'visible' }}
                className="divide-y divide-black-400"
              >
                {transactions.map((transaction, index) => (
                  <TransactionRow
                    key={`${transaction.id}-${index}`}
                    transaction={transaction}
                    headers={RECENT_TRANSACTION_HEADERS}
                  />
                ))}
              </InfiniteScroll>
            </div>
          )}
        </div>
      </div>
    );
  }
);

const RecentTransactions = () => {
  const { authToken } = useUser();
  const [state, setState] = useState({
    transactions: [] as Transaction[],
    loading: true,
    hasMore: true,
    page: 1,
    error: null as Error | null
  });

  const fetchTransactions = useCallback(
    async (pageNum: number) => {
      try {
        if (!authToken) return;

        const response = await axios.get<ApiResponse>('https://api.vanish.trade/v3/portfolio/transactions', {
          params: {
            page: pageNum,
            page_size: 10
          },
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json'
          }
        });

        const newTransactions = response.data.transactions || [];

        setState((prev) => ({
          ...prev,
          transactions: pageNum === 0 ? newTransactions : [...prev.transactions, ...newTransactions],
          hasMore: response.data.has_more ?? newTransactions.length >= 10,
          loading: false,
          error: null
        }));
      } catch (error) {
        console.error('Failed to fetch transactions:', error);
        setState((prev) => ({
          ...prev,
          hasMore: false,
          loading: false,
          error: error as Error
        }));
      }
    },
    [authToken]
  );

  const fetchMoreData = useCallback(() => {
    const nextPage = state.page + 1;
    setState((prev) => ({ ...prev, page: nextPage }));
    fetchTransactions(nextPage);
  }, [state.page, fetchTransactions]);

  useEffect(() => {
    if (authToken) {
      fetchTransactions(0);
    }
  }, [authToken, fetchTransactions]);

  const sortedTransactions = useMemo(
    () => [...state.transactions].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()),
    [state.transactions]
  );

  if (state.error) {
    return (
      <div className="p-2">
        <div className="flex h-32 items-center justify-center text-[#FF3A68]">
          Failed to load transactions. Please try again later.
        </div>
      </div>
    );
  }

  return (
    <div className="p-2">
      <RecentTransactionTable
        transactions={sortedTransactions}
        loading={state.loading}
        hasMore={state.hasMore}
        fetchMoreData={fetchMoreData}
      />
    </div>
  );
};

export default RecentTransactions;
