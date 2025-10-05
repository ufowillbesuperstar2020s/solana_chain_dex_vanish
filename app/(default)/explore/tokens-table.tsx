'use client';

import { useState, useCallback, useMemo, memo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-toastify';
import { SiSolana } from 'react-icons/si';
import DexSelect from './dex-select';
import AmountSetting from './amount-setting';
import TrendingFilter from './trending-filter';
import DropDownFilter, { DropdownFilterValues } from './dropdown-filter';
import { TrendQueryParams } from './page';
import Icons from '@/components/ui/icons';
import Tooltip from '@/components/ui/tooltip';
import { DexOptions } from '@/utils/mock';
import useCopyToClipboard from '@/hooks/useCopyToClipboard';
import { formatLongNumber, formatPercent, truncateAddress } from '@/utils';
import { ExploreTokenInfo } from '@/types/api';

type ViewMode = 'default' | 'gainers' | 'losers';
type SubViewMode = 'trending' | 'new-pairs';

const defaultHeaders = [
  {
    key: 'token',
    label: 'Token',
    type: 'group',
    minWidth: '320px',
    width: '20%',
    align: 'left'
  },
  {
    key: 'mc',
    label: 'MC',
    type: 'text',
    minWidth: '100px',
    width: '14%',
    align: 'center'
  },
  {
    key: 'price',
    label: 'Price',
    type: 'text',
    minWidth: '100px',
    width: '15%',
    align: 'center'
  },
  {
    key: 'volume_24h_usd',
    label: '24H Volume',
    type: 'text',
    minWidth: '100px',
    width: '14%',
    align: 'center'
  },
  {
    key: 'audit',
    label: 'Audit',
    type: 'group',
    minWidth: '100px',
    width: '14%',
    align: 'center'
  },
  {
    key: 'h24_apy',
    label: '24H APY',
    type: 'text',
    minWidth: '100px',
    width: '14%',
    align: 'center'
  },
  {
    key: 'h24_rewards',
    label: '24H Rewards',
    type: 'text',
    minWidth: '100px',
    width: '5%',
    align: 'center'
  },
  {
    key: 'action',
    label: '',
    type: 'action',
    minWidth: '100px',
    width: '5%',
    align: 'center'
  }
];

// Audit criteria configuration
const auditCriteria = [
  {
    key: 'mintAuthorityDisabled',
    tooltip: 'Mint Auth',
    isValid: (audit: any) => audit?.mintAuthorityDisabled,
    getValue: () => undefined
  },
  {
    key: 'freezeAuthorityDisabled',
    tooltip: 'Freeze Auth',
    isValid: (audit: any) => audit?.freezeAuthorityDisabled,
    getValue: () => undefined
  },
  {
    key: 'isSus',
    tooltip: 'LP Burned',
    isValid: (audit: any) => audit?.isSus,
    getValue: () => undefined
  },
  {
    key: 'topHoldersPercentage',
    tooltip: 'Top 10 Holders',
    isValid: (audit: any) => audit?.topHoldersPercentage < 10,
    getValue: (audit: any) => `${formatPercent(audit?.topHoldersPercentage ? audit.topHoldersPercentage : 0)}%`
  }
];

// Reusable audit indicator component
const AuditIndicator = memo(({ isValid, tooltip, value }: { isValid: boolean, tooltip: string, value?: string }) => (
  <Tooltip
    header={
      <div
        className={`flex h-5 w-5 items-center justify-center rounded-full border-[1px] cursor-help ${isValid
          ? 'border-[#3DFF74] text-[#3DFF74]'
          : 'border-[#FF3A68] text-[#FF3A68]'
          }`}
      >
        {isValid ? <Icons icon="check" size={14} /> : <>!</>}
      </div>
    }
    bg="dark"
    size="sm"
    position="bottom"
  >
    <div className="px-2 py-1 text-xs text-gray-200">
      {tooltip}{value && `: ${value}`}
    </div>
  </Tooltip>
));

const traderHeaders = [
  {
    key: 'trader',
    label: 'TRADER',
    type: 'group',
    minWidth: '400px',
    width: '30%',
    align: 'center'
  },
  {
    key: 'pnl',
    label: 'PnL',
    type: 'text',
    minWidth: '100px',
    width: '20%',
    align: 'center'
  },
  {
    key: 'volume',
    label: 'VOLUME',
    type: 'text',
    minWidth: '100px',
    width: '20%',
    align: 'center'
  },
  {
    key: 'trades',
    label: 'TRADES',
    type: 'text',
    minWidth: '100px',
    width: '20%',
    align: 'center'
  }
];

interface TokenTableProps {
  tokens: ExploreTokenInfo[];
  fetchNewPairs: (offset?: number) => void;
  fetchTrendPairs: (query: TrendQueryParams) => void;
  offset: number;
  limit: number;
  isLoading: boolean;
  filters: DropdownFilterValues;
  onFiltersChange: (filters: DropdownFilterValues) => void;
}

const Table = memo(
  ({
    headers,
    rows,
    viewMode = 'default',
    loading
  }: {
    headers: any;
    rows: ExploreTokenInfo[];
    viewMode?: 'default' | 'gainers' | 'losers';
    loading?: boolean;
  }) => {
    const { copyToClipboard, isCopied, clipboardText } = useCopyToClipboard();
    const router = useRouter();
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

    const handleRowClick = useCallback(
      (token: any) => {
        const targetAddress = token.address || '6ydBLn9Y21a6rp4ktuvyri8TeFX1dr4XyruqD7gspump';
        router.push(`/token/${targetAddress}`);
      },
      [router]
    );

    const onCopyAddress = useCallback((e: React.MouseEvent, address: any) => {
      e.stopPropagation();
      copyToClipboard({
        text: address,
        onSuccess: () => {
          toast.success('Address copied to clipboard');
        }
      });
    }, []);

    return (
      <div className="flex h-full flex-col rounded-[4px] bg-black-800 font-mono shadow-sm">
        {/* Table Header - Fixed */}
        <div
          ref={headerRef}
          onScroll={handleHeaderScroll}
          className={`flex border-b text-xs font-semibold uppercase ${viewMode === 'gainers' ? 'text-green-400' : viewMode === 'losers' ? 'text-red-400' : 'text-black-100'
            } flex-shrink-0 overflow-x-auto border-black-400 px-4`}
        >
          {headers?.map((header: any, index: number) => (
            <div
              key={index}
              className="flex items-center whitespace-nowrap py-3 text-xs"
              style={{ width: header.width, minWidth: header.minWidth, justifyContent: header.align }}
            >
              {header.label}
            </div>
          ))}
        </div>

        {/* Table Body - Scrollable */}
        <div ref={bodyRef} onScroll={handleBodyScroll} className="flex-1 overflow-auto text-sm">
          {loading ? (
            <div className="flex h-full items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-transparent"></div>
            </div>
          ) : (
            <>
              {rows?.map((row: any, idx1: number) => (
                <div
                  onClick={() => handleRowClick(row)}
                  key={idx1}
                  className="min-w-max cursor-pointer hover:bg-black-700"
                >
                  <div className="mx-4 flex items-center whitespace-nowrap border-b-[1px] border-black-400">
                    {headers?.map((header: any, idx2: number) => (
                      <div
                        key={idx2}
                        className="flex items-center py-2 text-xs"
                        style={{
                          width: header.width,
                          minWidth: header.minWidth,
                          justifyContent:
                            header.key === 'name' || header.key === 'trader'
                              ? 'left'
                              : 'center',
                          textAlign: header.align
                        }}
                      >
                        {header.key === 'token' ? (
                          <div className="flex w-full items-center justify-between gap-2">
                            <div className="flex items-center gap-8">
                              <div
                                className={`relative rounded-full bg-cover bg-center ${idx1 < 2 ? (idx1 % 2 > 0 ? 'border-[2px] border-[#CFB317]' : 'border-[1px] border-[#42FFFC]') : ''}`}
                                style={{
                                  width: '40px',
                                  height: '40px',
                                  backgroundImage: `url(${row.image || '/images/FallbackCoin.webp'})`,
                                  boxShadow: `${idx1 < 2 ? `0px 0px 4px 0px ${idx1 % 2 > 0 ? '#CFB317' : '#42FFFC'}` : ''}`
                                }}
                              >
                                {/* <div className="absolute left-[28px] top-0 flex items-center">
                                  <div className="flex h-[16px] w-[16px] items-center justify-center rounded-full bg-black-800">
                                    <Icons icon="snake" size={12} className="text-gray-200" />
                                  </div>
                                  <p className="font-consolas text-xs font-bold text-[#42FFFC]">86%</p>
                                </div> */}
                              </div>
                              <div className="flex flex-col truncate font-medium">
                                <div className="flex items-center gap-1">
                                  <p className="text-left text-sm text-gray-200">{row.tokenSymbol}</p>
                                  <div className="flex items-center gap-1 text-black-100 hover:text-gray-200">
                                    <p className="font-mono text-xs" title={row.address}>
                                      {truncateAddress(row.address)}
                                    </p>
                                    <button
                                      className="hover:text-gray-200"
                                      onClick={(e) => onCopyAddress(e, row.address)}
                                    >
                                      <Icons
                                        icon={isCopied && clipboardText === row.address ? 'doubleCheck' : 'copy'}
                                        size={14}
                                      />
                                    </button>
                                  </div>
                                </div>
                                <p
                                  className="max-w-[150px] truncate text-left text-xs text-black-100"
                                  title={row.tokenName}
                                >
                                  {row.tokenName}
                                </p>
                              </div>
                            </div>
                            <button
                              className={`flex items-center gap-1 rounded-[4px] border-[1px] px-2 py-0.5 font-bold ${idx1 < 2 ? (idx1 % 2 > 0 ? 'border-[#CFB317] text-gray-200' : 'border-[#42FFFC] text-[#42FFFC]') : 'border-gray-200 text-gray-200'}`}
                              style={{
                                boxShadow: `0px 0px 4px 0px ${idx1 < 2 ? (idx1 % 2 > 0 ? '#CFB317' : '#42FFFC') : '#E5E7EB'}`
                              }}
                              onClick={(e) => e.stopPropagation()}
                            >
                              <Icons icon="snake" size={12} />
                              BONUS
                            </button>
                          </div>
                        ) : header.key === 'mc' ? (
                          <div className="flex flex-col">
                            <p className="text-gray-200">${row.mc}</p>
                            <p className={row?.percent?.startsWith('-') ? 'text-[#FF3A68]' : 'text-[#3DFF74]'}>
                              {row.percent}%
                            </p>
                          </div>
                        ) : header.key === 'audit' ? (
                          <div className="flex items-center gap-1">
                            {auditCriteria.map((criteria) => (
                              <AuditIndicator
                                key={criteria.key}
                                isValid={criteria.isValid(row.audit)}
                                tooltip={criteria.tooltip}
                                value={criteria.getValue(row.audit) as string}
                              />
                            ))}
                          </div>
                        ) : header.key === 'h24_apy' ? (
                          <span className={row.h24_apy > 100 ? 'text-[#42FFFC]' : 'text-gray-200'}>{row.h24_apy}%</span>
                        ) : header.key === 'h24_rewards' ? (
                          <div
                            className={`flex h-[24px] w-[70px] items-center justify-center gap-0.5 rounded-[4px] border-[1px] border-black-400 ${row.h24_rewards > 100 ? 'text-[#42FFFC]' : 'text-gray-200'}`}
                          >
                            <SiSolana width={12} />
                            <span>{row.h24_rewards}</span>
                          </div>
                        ) : header.key === 'action' ? (
                          <button
                            onClick={(e) => e.stopPropagation()}
                            className="flex h-[24px] w-[48px] items-center justify-center rounded-[4px] border border-cyan-300/40 bg-black-800 hover:border-[#42FFFC] hover:bg-black-400"
                            style={{
                              boxShadow: '0px 1px 2px 0px rgba(3, 7, 18, 0.02)'
                            }}
                          >
                            <Icons icon="lightning" className="text-gray-200" size={12} />
                          </button>
                        ) : (
                          <span className="text-gray-200">
                            {header.key === 'price' || header.key === 'volume' ? '$' : ''}
                            {header.key === 'price' ? <>{formatLongNumber(row[header.key], 'jsx')}</> : row[header.key]}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      </div >
    );
  }
);

const TokenTable = memo(
  ({
    tokens,
    fetchNewPairs,
    fetchTrendPairs,
    offset,
    limit,
    isLoading,
    setIsLoading,
    filters,
    onFiltersChange
  }: TokenTableProps & { setIsLoading: (loading: boolean) => void }) => {
    const [viewMode, setViewMode] = useState<ViewMode>('default');
    const [subViewMode, setSubViewMode] = useState<SubViewMode>('trending');
    const dexOptions = useMemo(() => DexOptions, []);
    const [selectedDex, setSelectedDex] = useState(dexOptions[0]);
    const [selectedDate] = useState<number>(2);

    const handleFilterApply = useCallback((newFilters: DropdownFilterValues) => {
      onFiltersChange(newFilters);
    }, [onFiltersChange]);

    return (
      <div className="grid h-full grid-rows-[auto_1fr] gap-4 rounded-xl font-mono shadow-sm">
        {/* Filters - Fixed height */}
        <div className="flex flex-wrap-reverse items-center justify-end gap-4 md:justify-between">
          <div className="flex gap-2">
            <DexSelect options={dexOptions} onChange={setSelectedDex} />
            <TrendingFilter
              onFetchNewPairs={() => {
                setIsLoading(true);
                fetchNewPairs(offset);
              }}
              onFetchTrending={() => {
                setIsLoading(true);
                fetchTrendPairs({
                  market: selectedDex.value,
                  date: selectedDate,
                  offset,
                  limit,
                  ...filters
                });
              }}
              viewMode={viewMode}
              subViewMode={subViewMode}
              setViewMode={setViewMode}
              setSubViewMode={setSubViewMode}
            />
          </div>
          <div className="flex items-center gap-2">
            <DropDownFilter onApply={handleFilterApply} />
            <AmountSetting />
          </div>
        </div>

        {/* Table - Takes remaining space */}
        <div className="min-h-0 overflow-hidden">
          <Table
            headers={viewMode === 'default' ? defaultHeaders : traderHeaders}
            rows={tokens}
            viewMode={viewMode}
            loading={isLoading}
          />
        </div>
      </div>
    );
  }
);

export default TokenTable;
