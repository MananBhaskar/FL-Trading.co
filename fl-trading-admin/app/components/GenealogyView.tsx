'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  GitFork,
  Network,
  Search,
  Users
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { Associate, Order } from '../types';
import { BackendRankTier } from '../services/withdrawalService';
import { memberService } from '../services/memberService';
import { TablePagination } from './TablePagination';
import { CustomSelect } from './CustomSelect';

const TREE_PAGE_SIZE = 5;
const MAX_TREE_DEPTH = 8;

const DEFAULT_LEVEL_RATES: Record<number, number> = {
  1: 300,
  2: 100,
  3: 48,
  4: 48,
  5: 48,
  6: 48,
  7: 48,
  8: 51
};

interface BuiltTreeNode {
  key: string;
  memberCode: string;
  name: string;
  status: 'Active' | 'Inactive';
  isActive: boolean;
  level: number;
  directGeneratedAmount: number;
  branchGeneratedAmount: number;
  totalDescendants: number;
  children: BuiltTreeNode[];
}

function formatCurrency(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  if (Math.abs(safe - Math.round(safe)) < 0.005) {
    return Math.round(safe).toLocaleString('en-IN');
  }
  return safe.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function isAssociateActive(a: Associate): boolean {
  return Boolean(a.isActivated) || String(a.status || '').toUpperCase() === 'ACTIVE';
}

function getMemberCode(a: Associate): string {
  return (a.referralCode || a.id || '').trim() || String(a.dbId ?? '');
}

function getLevelRate(level: number, ranksList: BackendRankTier[]): number {
  const match = ranksList.find((r) => r.level === level);
  if (match) {
    const val = Number(match.perEntryAmount);
    if (Number.isFinite(val) && val > 0) return val;
  }
  return DEFAULT_LEVEL_RATES[level] || 0;
}

function getDirectChildren(node: Associate | undefined, list: Associate[]): Associate[] {
  if (!node) return [];
  const keys = new Set(
    [node.id, node.referralCode || '', node.dbId !== undefined ? String(node.dbId) : '']
      .map((k) => k.trim().toLowerCase())
      .filter(Boolean)
  );
  return list.filter((item) => {
    if (item.id === node.id) return false;
    const parentMatrixKey =
      item.parentMatrixId !== undefined ? String(item.parentMatrixId).trim().toLowerCase() : '';
    const sponsorKey = (item.sponsorId || '').trim().toLowerCase();
    return (parentMatrixKey && keys.has(parentMatrixKey)) || (sponsorKey && keys.has(sponsorKey));
  });
}

function getDesktopGridCols(count: number): string {
  if (count <= 1) return 'lg:grid-cols-1 max-w-xs mx-auto';
  if (count === 2) return 'lg:grid-cols-2 max-w-2xl mx-auto';
  if (count === 3) return 'lg:grid-cols-3 max-w-4xl mx-auto';
  if (count === 4) return 'lg:grid-cols-4 max-w-6xl mx-auto';
  return 'lg:grid-cols-5';
}

function getRepurchaseBonusForAssociate(
  node: Associate,
  repurchaseByMemberKey: Map<string, number>
): number {
  const keys = [
    node.id,
    node.referralCode || '',
    node.dbId !== undefined ? String(node.dbId) : ''
  ]
    .map((k) => k.trim().toLowerCase())
    .filter(Boolean);

  for (const key of keys) {
    const val = repurchaseByMemberKey.get(key);
    if (val !== undefined && val > 0) return val;
  }
  return 0;
}

function buildSubtree(
  node: Associate,
  level: number,
  allAssociates: Associate[],
  ranksList: BackendRankTier[],
  repurchaseByMemberKey: Map<string, number>,
  rootIsActive: boolean,
  visited: Set<string>
): BuiltTreeNode {
  const nodeKey = String(node.dbId ?? node.referralCode ?? node.id);
  const nextVisited = new Set(visited);
  nextVisited.add(node.id);

  const active = isAssociateActive(node);
  const activationAmount = active ? getLevelRate(level, ranksList) : 0;
  const repurchaseAmount =
    rootIsActive && active ? getRepurchaseBonusForAssociate(node, repurchaseByMemberKey) : 0;
  const directGeneratedAmount = Number((activationAmount + repurchaseAmount).toFixed(2));

  const children: BuiltTreeNode[] =
    level < MAX_TREE_DEPTH
      ? getDirectChildren(node, allAssociates)
        .filter((child) => !nextVisited.has(child.id))
        .map((child) =>
          buildSubtree(
            child,
            level + 1,
            allAssociates,
            ranksList,
            repurchaseByMemberKey,
            rootIsActive,
            nextVisited
          )
        )
      : [];

  const branchGeneratedAmount = Number(
    (
      directGeneratedAmount +
      children.reduce((sum, c) => sum + c.branchGeneratedAmount, 0)
    ).toFixed(2)
  );
  const totalDescendants =
    children.length + children.reduce((sum, c) => sum + c.totalDescendants, 0);

  return {
    key: nodeKey,
    memberCode: getMemberCode(node),
    name: node.name || 'Associate',
    status: active ? 'Active' : 'Inactive',
    isActive: active,
    level,
    directGeneratedAmount,
    branchGeneratedAmount,
    totalDescendants,
    children
  };
}

export const GenealogyView: React.FC = () => {
  const { associates, orders, ranksList, t, tr } = useAdmin();

  const [searchTerm, setSearchTerm] = useState('');
  const [unifiedFilter, setUnifiedFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Tree viewer state (renders inside Admin layout so Sidebar & Navbar remain visible)
  const [selectedRootId, setSelectedRootId] = useState<string | null>(null);
  const [expandedPath, setExpandedPath] = useState<string[]>([]);
  const [pageByDepth, setPageByDepth] = useState<Record<number, number>>({});
  const latestLayerRef = useRef<HTMLDivElement | null>(null);

  // Close full-screen tree with Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedRootId) {
        setSelectedRootId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedRootId]);

  // Precompute paid REPURCHASE commission (8% of BV) per associate from orders
  const repurchaseByMemberKey = useMemo(() => {
    const byKey = new Map<string, number>();
    const seenOrders = new Set<string>();

    (orders as Order[]).forEach((o) => {
      const uniqueKey = String(o.id ?? o.orderNo ?? o.orderId ?? '');
      if (uniqueKey) {
        if (seenOrders.has(uniqueKey)) return;
        seenOrders.add(uniqueKey);
      }

      const orderType = String(o.orderType || o.type || '').toUpperCase();
      if (orderType !== 'REPURCHASE') return;

      const isPaid =
        o.paymentStatus === 'Paid' || String(o.status || '').toUpperCase() === 'PAID';
      const isCancelled =
        o.fulfillmentStatus === 'Cancelled' ||
        String(o.dispatchStatus || '').toUpperCase() === 'CANCELLED' ||
        String(o.status || '').toUpperCase() === 'CANCELLED';
      if (!isPaid || isCancelled) return;

      const orderBv = Number(o.totalBv ?? o.bv ?? 0) || 0;
      const bonus = Number((orderBv * 0.08).toFixed(2));
      if (bonus <= 0) return;

      const memberKeys = [
        o.userId !== undefined ? String(o.userId) : '',
        o.memberId || ''
      ]
        .map((k) => k.trim().toLowerCase())
        .filter(Boolean);

      memberKeys.forEach((key) => {
        byKey.set(key, Number(((byKey.get(key) || 0) + bonus).toFixed(2)));
      });
    });

    return byKey;
  }, [orders]);

  // Backend ledger override for the currently selected root (when backend provides directGeneratedAmount)
  const [backendLedgerByNodeKey, setBackendLedgerByNodeKey] = useState<Map<string, number> | null>(
    null
  );

  // Precompute direct count, 8-level downline count, and generated amount for every user
  const userMetricsMap = useMemo(() => {
    const metrics = new Map<
      string,
      { directsCount: number; totalDownlineCount: number; generatedAmount: number; directNodes: BuiltTreeNode[] }
    >();

    for (const user of associates) {
      const visited = new Set<string>([user.id]);
      const rootIsActive = isAssociateActive(user);
      const directChildren = getDirectChildren(user, associates);
      const directNodes = directChildren.map((child) =>
        buildSubtree(
          child,
          1,
          associates,
          ranksList,
          repurchaseByMemberKey,
          rootIsActive,
          visited
        )
      );
      const treeDownlineCount =
        directNodes.length + directNodes.reduce((sum, n) => sum + n.totalDescendants, 0);
      const directsCount = Math.max(directNodes.length, user.directCount || 0);
      const totalDownlineCount = Math.max(treeDownlineCount, user.teamSize || 0);
      const computedGenerated = Number(
        directNodes.reduce((sum, n) => sum + n.branchGeneratedAmount, 0).toFixed(2)
      );
      const backendMemberGenerated = Number(
        (user as unknown as Record<string, unknown>).totalGeneratedAmount ??
          (user as unknown as Record<string, unknown>).treeGeneratedAmount
      );
      const generatedAmount =
        Number.isFinite(backendMemberGenerated) && backendMemberGenerated >= 0
          ? backendMemberGenerated
          : computedGenerated;

      metrics.set(user.id, {
        directsCount,
        totalDownlineCount,
        generatedAmount,
        directNodes
      });
    }

    return metrics;
  }, [associates, ranksList, repurchaseByMemberKey]);

  // Filtered & paginated users list
  const filteredAssociates = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return associates.filter((a) => {
      const name = (a.name || '').toLowerCase();
      const code = getMemberCode(a).toLowerCase();
      const metrics = userMetricsMap.get(a.id);
      const hasTeam =
        (metrics ? metrics.directsCount > 0 || metrics.totalDownlineCount > 0 : false) ||
        (a.directCount || 0) > 0 ||
        (a.teamSize || 0) > 0;
      const effectiveRank =
        !hasTeam || !a.rank || a.rank === 'Registered Associate' ? 'Unranked' : a.rank;

      const matchesSearch =
        !q ||
        name.includes(q) ||
        code.includes(q) ||
        effectiveRank.toLowerCase().includes(q);

      let matchesFilter = true;
      if (unifiedFilter === 'STATUS_ACTIVE') {
        matchesFilter = isAssociateActive(a);
      } else if (unifiedFilter === 'STATUS_INACTIVE') {
        matchesFilter = !isAssociateActive(a);
      } else if (unifiedFilter === 'RANK_UNRANKED') {
        matchesFilter = effectiveRank === 'Unranked';
      } else if (unifiedFilter.startsWith('RANK_')) {
        matchesFilter = effectiveRank === unifiedFilter.replace('RANK_', '');
      }

      return matchesSearch && matchesFilter;
    });
  }, [associates, searchTerm, unifiedFilter, userMetricsMap]);

  const paginatedAssociates = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredAssociates.slice(start, start + itemsPerPage);
  }, [filteredAssociates, currentPage, itemsPerPage]);

  const selectedRootUser = useMemo(
    () => (selectedRootId ? associates.find((a) => a.id === selectedRootId) || null : null),
    [associates, selectedRootId]
  );

  const [backendRootTeamTotal, setBackendRootTeamTotal] = useState<number | null>(null);

  useEffect(() => {
    if (!selectedRootUser) {
      setBackendLedgerByNodeKey(null);
      setBackendRootTeamTotal(null);
      return;
    }

    let cancelled = false;
    const rootIdentifier = selectedRootUser.dbId ?? getMemberCode(selectedRootUser);
    memberService.getMemberGenealogy(rootIdentifier).then((res) => {
      if (cancelled || !res.success || !res.data) return;

      const byKey = new Map<string, number>();
      let hasLedgerAmounts = false;

      const walk = (node: Record<string, unknown>, depth: number) => {
        if (depth > 0) {
          const rawAmt = node.directGeneratedAmount ?? node.generatedAmount;
          if (rawAmt !== undefined && rawAmt !== null && Number.isFinite(Number(rawAmt))) {
            hasLedgerAmounts = true;
            const amt = Number(rawAmt);
            [node.id, node.referralCode, node.memberCode, node.dbId]
              .map((k) => (k !== undefined && k !== null ? String(k).trim().toLowerCase() : ''))
              .filter(Boolean)
              .forEach((k) => byKey.set(k, amt));
          }
        }
        const children = Array.isArray(node.children) ? node.children : [];
        children.forEach((child) => {
          if (child && typeof child === 'object') {
            walk(child as Record<string, unknown>, depth + 1);
          }
        });
      };

      walk(res.data, 0);
      setBackendLedgerByNodeKey(hasLedgerAmounts ? byKey : null);

      const rawTotal = res.data.totalTeamGenerated;
      setBackendRootTeamTotal(
        rawTotal !== undefined && rawTotal !== null && Number.isFinite(Number(rawTotal))
          ? Number(rawTotal)
          : null
      );
    });

    return () => {
      cancelled = true;
    };
  }, [selectedRootUser]);

  const selectedRootMetrics = useMemo(() => {
    if (!selectedRootUser) return undefined;
    const baseMetrics = userMetricsMap.get(selectedRootUser.id);
    if (!baseMetrics) return undefined;
    if (!backendLedgerByNodeKey) return baseMetrics;

    const applyBackendLedger = (node: BuiltTreeNode): BuiltTreeNode => {
      const children = node.children.map(applyBackendLedger);
      const ledgerAmt =
        backendLedgerByNodeKey.get(node.memberCode.trim().toLowerCase()) ??
        backendLedgerByNodeKey.get(node.key.trim().toLowerCase());
      const directGeneratedAmount =
        ledgerAmt !== undefined ? ledgerAmt : node.directGeneratedAmount;
      const branchGeneratedAmount = Number(
        (
          directGeneratedAmount +
          children.reduce((sum, c) => sum + c.branchGeneratedAmount, 0)
        ).toFixed(2)
      );
      return {
        ...node,
        directGeneratedAmount,
        branchGeneratedAmount,
        children
      };
    };

    const directNodes = baseMetrics.directNodes.map(applyBackendLedger);
    const computedTotal = Number(
      directNodes.reduce((sum, n) => sum + n.branchGeneratedAmount, 0).toFixed(2)
    );
    return {
      ...baseMetrics,
      directNodes,
      generatedAmount: backendRootTeamTotal !== null ? backendRootTeamTotal : computedTotal
    };
  }, [selectedRootUser, userMetricsMap, backendLedgerByNodeKey, backendRootTeamTotal]);

  const topRootUser = useMemo(() => {
    if (associates.length === 0) return null;
    const adminNode = associates.find(
      (a) => getMemberCode(a).toUpperCase() === 'SSH_ADMIN'
    );
    if (adminNode) return adminNode;
    let best = associates[0];
    let bestCount = userMetricsMap.get(best.id)?.totalDownlineCount ?? 0;
    for (const a of associates) {
      const count = userMetricsMap.get(a.id)?.totalDownlineCount ?? 0;
      if (count > bestCount) {
        best = a;
        bestCount = count;
      }
    }
    return best;
  }, [associates, userMetricsMap]);

  const openTreeForUser = (userId: string) => {
    setSelectedRootId(userId);
    setExpandedPath([]);
    setPageByDepth({});
  };

  // Build visible tree layers from expandedPath
  const { layers, breadcrumbNodes } = useMemo(() => {
    if (!selectedRootMetrics) {
      return {
        layers: [] as Array<{ depth: number; parentNode: BuiltTreeNode | null; nodes: BuiltTreeNode[] }>,
        breadcrumbNodes: [] as BuiltTreeNode[]
      };
    }

    const builtLayers: Array<{ depth: number; parentNode: BuiltTreeNode | null; nodes: BuiltTreeNode[] }> = [
      { depth: 0, parentNode: null, nodes: selectedRootMetrics.directNodes }
    ];
    const crumbs: BuiltTreeNode[] = [];

    let currentNodes = selectedRootMetrics.directNodes;
    for (let depth = 0; depth < expandedPath.length; depth++) {
      const selectedKey = expandedPath[depth];
      const match = currentNodes.find((n) => n.key === selectedKey);
      if (!match || match.children.length === 0) break;
      crumbs.push(match);
      builtLayers.push({
        depth: depth + 1,
        parentNode: match,
        nodes: match.children
      });
      currentNodes = match.children;
    }

    return { layers: builtLayers, breadcrumbNodes: crumbs };
  }, [selectedRootMetrics, expandedPath]);

  const handleToggleExpand = (depth: number, nodeKey: string) => {
    const isCollapsing = expandedPath[depth] === nodeKey;
    setExpandedPath((prev) => {
      if (prev[depth] === nodeKey) {
        return prev.slice(0, depth);
      }
      return [...prev.slice(0, depth), nodeKey];
    });
    setPageByDepth((prev) => {
      const next: Record<number, number> = {};
      for (const [k, v] of Object.entries(prev)) {
        if (Number(k) <= depth) next[Number(k)] = v;
      }
      return next;
    });
    if (!isCollapsing) {
      setTimeout(() => {
        latestLayerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 60);
    }
  };

  const handleSetPage = (depth: number, page: number) => {
    setPageByDepth((prev) => ({ ...prev, [depth]: page }));
  };

  if (selectedRootUser && selectedRootMetrics) {
    return (
      <div className="space-y-5 animate-in fade-in-50">
        {/* Top Header Card (Matching Admin Portal Page Design, with Navbar & Sidebar intact) */}
        <header className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-5 sm:p-6 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => setSelectedRootId(null)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-700 hover:text-sky-900 bg-sky-50/80 hover:bg-sky-100/80 border border-sky-200 px-3 py-1.5 rounded-xl transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{t('tree.backToList')}</span>
              </button>

              <div className="flex items-center gap-2.5 flex-wrap pt-1">
                <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                  <Network className="w-5 h-5 text-[#0c4a6e]" />
                  {selectedRootUser.name}
                </h2>
                <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-lg bg-sky-50 text-[#0c4a6e] border border-sky-200">
                  {getMemberCode(selectedRootUser)}
                </span>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                  {selectedRootUser.rank || 'Registered Associate'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs flex-wrap">
              <div className="px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200/90">
                <span className="text-[10px] font-bold text-slate-500 uppercase block">
                  Directs / Total Team
                </span>
                <strong className="font-mono text-sm font-black text-slate-900">
                  {selectedRootMetrics.directsCount} / {selectedRootMetrics.totalDownlineCount}
                </strong>
              </div>
              <div className="px-4 py-2.5 rounded-2xl bg-emerald-50 border border-emerald-200">
                <span className="text-[10px] font-bold text-emerald-700 uppercase block">
                  Total Tree Revenue
                </span>
                <strong className="font-mono text-sm font-black text-emerald-800">
                  ₹{formatCurrency(selectedRootMetrics.generatedAmount)}
                </strong>
              </div>
            </div>
          </div>

          {/* Breadcrumb Trail */}
          <div className="flex items-center gap-1.5 text-xs flex-wrap pt-3 border-t border-slate-100">
            <span className="text-[11px] font-bold text-slate-400 mr-1">Path:</span>
            <button
              type="button"
              onClick={() => {
                setExpandedPath([]);
                setPageByDepth({});
              }}
              className={`px-3 py-1 rounded-xl font-bold transition-colors cursor-pointer ${breadcrumbNodes.length === 0
                ? 'bg-[#0c4a6e] text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
            >
              {selectedRootUser.name} (Root)
            </button>

            {breadcrumbNodes.map((bNode, bIdx) => {
              const isLast = bIdx === breadcrumbNodes.length - 1;
              return (
                <React.Fragment key={bNode.key}>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <button
                    type="button"
                    onClick={() => setExpandedPath((prev) => prev.slice(0, bIdx + 1))}
                    className={`px-3 py-1 rounded-xl font-bold transition-colors cursor-pointer ${isLast
                      ? 'bg-[#0c4a6e] text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                  >
                    {bNode.name} (L{bNode.level})
                  </button>
                </React.Fragment>
              );
            })}
          </div>
        </header>

        {/* Tree Canvas Card */}
        <div className="rounded-3xl bg-white border border-slate-200/80 p-5 sm:p-8 shadow-sm">
          {/* Root Node */}
          <div className="flex flex-col items-center">
            <div className="w-full max-w-md rounded-2xl bg-gradient-to-br from-[#0c4a6e] via-[#0c4a6e] to-[#082f49] text-white p-4 sm:p-5 border-2 border-[#38bdf8]/60 shadow-lg">
              <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-white/15">
                <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#38bdf8]/20 text-[#7dd3fc] border border-[#38bdf8]/40">
                  Root Node
                </span>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-300/30">
                  {selectedRootUser.rank || 'Registered Associate'}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#0c4a6e]/25 border border-[#38bdf8]/50 flex items-center justify-center text-base font-black text-white shrink-0">
                  {(selectedRootUser.name || 'A').charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-black text-white truncate">
                    {selectedRootUser.name}
                  </p>
                  <p className="text-xs font-mono text-[#7dd3fc] truncate">
                    {getMemberCode(selectedRootUser)}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-[10px] text-sky-200/80 block">Directs / Indirect</span>
                  <strong className="text-xs font-black text-white font-mono">
                    {selectedRootMetrics.directsCount} / {selectedRootMetrics.totalDownlineCount}
                  </strong>
                </div>
              </div>

              <div className="mt-3 pt-2.5 border-t border-white/15 flex items-center justify-between text-xs">
                <span className="text-sky-200/85 font-medium">Total Generated by Tree:</span>
                <strong className="font-mono font-black text-emerald-300">
                  ₹{formatCurrency(selectedRootMetrics.generatedAmount)}
                </strong>
              </div>
            </div>

            {/* Trunk Connector */}
            <div className="w-0.5 h-6 bg-[#0c4a6e]/40" />
          </div>

          {/* Layers (5 nodes per batch) */}
          {layers.map((layer, layerIdx) => {
            const totalInLayer = layer.nodes.length;
            const totalPages = Math.max(1, Math.ceil(totalInLayer / TREE_PAGE_SIZE));
            const currentLayerPage = Math.min(pageByDepth[layer.depth] || 0, totalPages - 1);
            const startIdx = currentLayerPage * TREE_PAGE_SIZE;
            const visibleNodes = layer.nodes.slice(startIdx, startIdx + TREE_PAGE_SIZE);
            const endIdx = startIdx + visibleNodes.length;
            const selectedChildKey = expandedPath[layer.depth];
            const isSubLayer = Boolean(layer.depth > 0 && layer.parentNode);
            const isLatestLayer = layerIdx === layers.length - 1 && isSubLayer;

            return (
              <div
                key={layer.parentNode ? `layer-${layer.parentNode.key}` : 'layer-root'}
                ref={isLatestLayer ? latestLayerRef : undefined}
                className={`space-y-4 transition-all ${isSubLayer
                  ? 'mt-4 pt-4 bg-gradient-to-b from-sky-50/60 to-white rounded-2xl p-4 sm:p-5 border-2 border-[#0c4a6e]/50 shadow-sm'
                  : ''
                  }`}
              >
                {/* Sub-layer Header */}
                {isSubLayer && layer.parentNode && (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-sky-200/60">
                    <div className="flex items-center gap-2.5">
                      <span className="px-2.5 py-0.5 rounded-lg bg-[#0c4a6e] text-white text-[10px] font-black font-mono">
                        Level {layer.parentNode.level + 1}
                      </span>
                      <div className="text-xs">
                        <span className="text-slate-500">Joined under </span>
                        <strong className="text-slate-900">{layer.parentNode.name}</strong>{' '}
                        <span className="font-mono text-slate-500">
                          ({layer.parentNode.memberCode})
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 text-xs">
                      <span className="font-bold text-slate-600">
                        Showing {startIdx + 1}–{endIdx} of {totalInLayer}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleToggleExpand(layer.depth - 1, layer.parentNode!.key)}
                        className="text-[11px] font-bold text-slate-500 hover:text-slate-900 px-2.5 py-1 rounded-lg bg-white border border-slate-200 cursor-pointer"
                      >
                        Collapse
                      </button>
                    </div>
                  </div>
                )}

                {/* Node Cards Grid */}
                {visibleNodes.length === 0 ? (
                  <div className="max-w-md mx-auto p-6 rounded-2xl bg-white border border-dashed border-slate-300 text-center space-y-1">
                    <p className="text-sm font-bold text-slate-700">No Direct Members Yet</p>
                    <p className="text-xs text-slate-500">
                      Members who join under {selectedRootUser.name} will appear here.
                    </p>
                  </div>
                ) : (
                  <div
                    className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 ${getDesktopGridCols(
                      visibleNodes.length
                    )}`}
                  >
                    {visibleNodes.map((node, idx) => {
                      const hasChildren = node.children.length > 0;
                      const isExpanded = selectedChildKey === node.key;

                      return (
                        <div key={node.key} className="flex flex-col items-center">
                          {/* Desktop Branch Connectors */}
                          <div className="hidden lg:flex items-center w-full h-5">
                            <div
                              className={`flex-1 h-0.5 ${idx === 0 || visibleNodes.length === 1
                                ? 'bg-transparent'
                                : 'bg-[#0c4a6e]/40'
                                }`}
                            />
                            <div className="w-0.5 h-full bg-[#0c4a6e]/40 shrink-0" />
                            <div
                              className={`flex-1 h-0.5 ${idx === visibleNodes.length - 1 || visibleNodes.length === 1
                                ? 'bg-transparent'
                                : 'bg-[#0c4a6e]/40'
                                }`}
                            />
                          </div>

                          {/* Enhanced Member Node Card */}
                          <div
                            className={`w-full rounded-2xl overflow-hidden flex flex-col justify-between transition-all ${isExpanded
                              ? 'bg-sky-50/70 border-2 border-[#0c4a6e] ring-4 ring-[#0c4a6e]/20 shadow-lg'
                              : node.isActive
                                ? 'bg-white border border-emerald-200/90 hover:border-[#0c4a6e]/60 shadow-xs hover:shadow-md'
                                : 'bg-rose-50/45 border border-rose-200/90 hover:border-rose-300 shadow-xs hover:shadow-md'
                              }`}
                          >
                            {/* Top Status Accent Strip */}
                            <div
                              className={`h-1 w-full ${isExpanded
                                ? 'bg-gradient-to-r from-[#0c4a6e] to-[#38bdf8]'
                                : node.isActive
                                  ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                                  : 'bg-gradient-to-r from-rose-500 to-red-400'
                                }`}
                            />

                            <div className="p-3.5 space-y-3 flex-1 flex flex-col justify-between">
                              {/* Top Meta: Level + Status */}
                              <div className="flex items-center justify-between gap-2">
                                <span
                                  className={`px-2 py-0.5 rounded-md border text-[10px] font-black font-mono ${node.isActive
                                    ? 'bg-sky-50 text-[#0c4a6e] border-sky-200/80'
                                    : 'bg-rose-50 text-rose-700 border-rose-200/80'
                                    }`}
                                >
                                  Level {node.level}
                                </span>
                                <span
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${node.isActive
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : 'bg-rose-100/80 text-rose-700 border border-rose-200'
                                    }`}
                                >
                                  <span
                                    className={`w-1.5 h-1.5 rounded-full ${node.isActive ? 'bg-emerald-500' : 'bg-rose-500'
                                      }`}
                                  />
                                  {node.status}
                                </span>
                              </div>

                              {/* Full Name & Member Code (No Cramped Truncation) */}
                              <div className="flex items-start gap-2.5 min-w-0">
                                <div
                                  className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-black shrink-0 border ${node.isActive
                                    ? 'bg-gradient-to-br from-sky-50 to-emerald-50 text-[#0c4a6e] border-sky-200'
                                    : 'bg-rose-100/80 text-rose-700 border-rose-200'
                                    }`}
                                >
                                  {node.name.charAt(0).toUpperCase()}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p
                                    className="text-[13px] font-extrabold text-slate-900 leading-snug line-clamp-2 break-words min-h-[2.25rem]"
                                    title={node.name}
                                  >
                                    {node.name}
                                  </p>
                                  <p
                                    className={`text-[11px] font-mono font-semibold truncate mt-0.5 ${node.isActive ? 'text-slate-500' : 'text-rose-700/75'
                                      }`}
                                    title={node.memberCode}
                                  >
                                    {node.memberCode}
                                  </p>
                                </div>
                              </div>

                              {/* Consistent Boxed Metrics */}
                              <div
                                className={`rounded-xl border p-2.5 space-y-1.5 ${node.isActive
                                  ? 'bg-slate-50/90 border-slate-200/70'
                                  : 'bg-white/85 border-rose-200/70'
                                  }`}
                              >
                                <div className="flex items-center justify-between gap-2 text-[11px]">
                                  <span className="text-slate-500 font-semibold">Generated</span>
                                  <span
                                    className={`font-mono font-black ${node.directGeneratedAmount > 0 ? 'text-emerald-700' : node.isActive ? 'text-slate-400' : 'text-rose-400'
                                      }`}
                                  >
                                    ₹{formatCurrency(node.directGeneratedAmount)}
                                  </span>
                                </div>
                                <div className="flex items-center justify-between gap-2 text-[11px]">
                                  <span className="text-slate-500 font-semibold">Branch Total</span>
                                  <span
                                    className={`font-mono font-bold ${node.branchGeneratedAmount > node.directGeneratedAmount
                                      ? 'text-sky-700'
                                      : 'text-slate-400'
                                      }`}
                                  >
                                    {node.branchGeneratedAmount > node.directGeneratedAmount
                                      ? `₹${formatCurrency(node.branchGeneratedAmount - node.directGeneratedAmount)}`
                                      : '—'}
                                  </span>
                                </div>
                                <div
                                  className={`flex items-center justify-between gap-2 text-[10px] pt-1 border-t ${node.isActive ? 'border-slate-200/60' : 'border-rose-200/50'
                                    }`}
                                >
                                  <span className="text-slate-400 font-semibold">Downline Team</span>
                                  <span className="font-mono font-bold text-slate-600">
                                    {node.totalDescendants} {node.totalDescendants === 1 ? 'member' : 'members'}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Downward Arrow only if node has joined members */}
                          {hasChildren && (
                            <div className="flex flex-col items-center w-full">
                              <div className="w-0.5 h-2.5 bg-[#0c4a6e]/60" />
                              <button
                                type="button"
                                onClick={() => handleToggleExpand(layer.depth, node.key)}
                                title={
                                  isExpanded
                                    ? `Hide members joined under ${node.name}`
                                    : `Show ${node.children.length} member${node.children.length === 1 ? '' : 's'} joined under ${node.name}`
                                }
                                className={`px-3.5 py-1.5 rounded-full text-[10px] font-extrabold inline-flex items-center gap-1.5 transition-all cursor-pointer border ${isExpanded
                                  ? 'bg-[#0c4a6e] text-white border-[#0c4a6e] ring-2 ring-[#0c4a6e]/40 shadow-md'
                                  : 'bg-sky-50 hover:bg-[#0c4a6e] text-[#0c4a6e] hover:text-white border-sky-300 shadow-xs'
                                  }`}
                              >
                                {isExpanded ? (
                                  <ChevronUp className="w-3.5 h-3.5 shrink-0" />
                                ) : (
                                  <ChevronDown className="w-3.5 h-3.5 shrink-0" />
                                )}
                                <span>
                                  {node.children.length} Joined
                                  {node.totalDescendants > node.children.length
                                    ? ` (${node.totalDescendants} Total)`
                                    : ''}
                                </span>
                              </button>
                              {isExpanded && <div className="w-0.5 h-3 bg-[#0c4a6e]/50" />}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* 5-per-Batch Pagination */}
                {totalInLayer > TREE_PAGE_SIZE && (
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                    <p className="text-xs text-slate-500 font-medium">
                      Page <strong className="text-slate-900">{currentLayerPage + 1}</strong> of{' '}
                      <strong className="text-slate-900">{totalPages}</strong> • Viewing{' '}
                      <strong className="text-slate-900">
                        {startIdx + 1}–{endIdx}
                      </strong>{' '}
                      of <strong className="text-slate-900">{totalInLayer}</strong>
                    </p>

                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSetPage(layer.depth, Math.max(0, currentLayerPage - 1))}
                        disabled={currentLayerPage === 0}
                        className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-bold text-slate-700 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span>Prev 5</span>
                      </button>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {Array.from({ length: totalPages }).map((_, pIdx) => {
                          const batchStart = pIdx * TREE_PAGE_SIZE + 1;
                          const batchEnd = Math.min((pIdx + 1) * TREE_PAGE_SIZE, totalInLayer);
                          const isSelected = pIdx === currentLayerPage;

                          return (
                            <button
                              key={pIdx}
                              type="button"
                              onClick={() => handleSetPage(layer.depth, pIdx)}
                              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold font-mono transition-colors cursor-pointer border ${isSelected
                                ? 'bg-[#0c4a6e] text-white border-[#0c4a6e]'
                                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                                }`}
                            >
                              {batchStart}–{batchEnd}
                            </button>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          handleSetPage(layer.depth, Math.min(totalPages - 1, currentLayerPage + 1))
                        }
                        disabled={currentLayerPage >= totalPages - 1}
                        className="px-3.5 py-2 rounded-xl border border-[#0c4a6e] bg-[#0c4a6e] hover:bg-[#0c4a6e] disabled:opacity-40 disabled:cursor-not-allowed text-xs font-bold text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <span>Next 5</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Default View: Users List Header */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Network className="w-5 h-5 text-[#0c4a6e]" />
            {t('tree.title')}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {t('tree.subtitle')}
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap shrink-0">
          <div className="flex items-center gap-2 bg-sky-50/70 border border-sky-200 px-3.5 py-2 rounded-xl text-xs font-bold text-[#0c4a6e]">
            <Users className="w-4 h-4 text-[#0c4a6e]" />
            <span>{associates.length} {t('tree.totalUsers')}</span>
          </div>

          {topRootUser && (
            <button
              type="button"
              onClick={() => openTreeForUser(topRootUser.id)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#0c4a6e] to-[#0c4a6e] hover:from-[#0c4a6e] hover:to-[#0c4a6e] text-white text-xs font-bold shadow-md transition-all cursor-pointer"
            >
              <GitFork className="w-4 h-4" />
              <span>{tr('Start Tree from Super Administrator')}</span>
            </button>
          )}
        </div>
      </div>

      {/* Users List Table Card */}
      <div className="neu-card p-3.5 sm:p-6 space-y-4 min-w-0 max-w-full">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              placeholder={t('tree.searchPlaceholder')}
              className="w-full pl-9 pr-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#0c4a6e] focus:outline-none transition-all"
            />
          </div>

          <CustomSelect
            value={unifiedFilter}
            onChange={(val) => {
              setUnifiedFilter(val);
              setCurrentPage(1);
            }}
            title="Filter Network Associates"
            className="w-full sm:w-auto sm:min-w-[190px]"
            options={[
              { value: 'all', label: `${t('users.allAssociates')} (${associates.length})` },
              { value: 'STATUS_ACTIVE', label: t('users.activeMembers'), group: t('users.accountKycStatus') },
              { value: 'STATUS_INACTIVE', label: t('users.inactiveMembers'), group: t('users.accountKycStatus') },
              { value: 'RANK_UNRANKED', label: tr('Unranked'), group: t('users.leadershipRanks') },
              ...['Star', 'Silver', 'Gold', 'Ruby', 'Platinum', 'Diamond', 'Crown', 'King'].map((r) => ({
                value: `RANK_${r}`,
                label: r,
                group: t('users.leadershipRanks')
              }))
            ]}
          />
        </div>

        <div className="table-responsive-clean w-full min-w-0">
          <table className="admin-table w-full min-w-[820px]">
            <thead className="bg-[#0c4a6e] text-white uppercase text-[11px] font-bold tracking-wider">
              <tr>
                <th className="w-12 text-center whitespace-nowrap">{tr('SR. NO')}</th>
                <th>{t('tree.colMemberCode')}</th>
                <th className="text-center">{t('tree.colUserName')}</th>
                <th>{t('tree.colRank')}</th>
                <th>{t('tree.colMembersUnder')}</th>
                <th>{t('tree.colGeneratedAmount')}</th>
                <th>{t('tree.colAction')}</th>
              </tr>
            </thead>
            <tbody>
              {paginatedAssociates.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-slate-500 text-xs">
                    {searchTerm
                      ? `No users found matching "${searchTerm}".`
                      : 'No associates available yet.'}
                  </td>
                </tr>
              ) : (
                paginatedAssociates.map((user, idx) => {
                  const active = isAssociateActive(user);
                  const metrics = userMetricsMap.get(user.id) || {
                    directsCount: 0,
                    totalDownlineCount: 0,
                    generatedAmount: 0
                  };
                  const rowNum = (currentPage - 1) * itemsPerPage + idx + 1;

                  return (
                    <tr key={user.id}>
                      <td className="text-center font-mono text-slate-500">{rowNum}</td>
                      <td className="text-center">
                        <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 border border-slate-200">
                          {getMemberCode(user)}
                        </span>
                      </td>
                      <td className="text-center">
                        <p className="font-bold text-slate-900 text-xs truncate">{user.name}</p>
                      </td>
                      <td className="text-center">
                        <span className="inline-block px-2.5 py-1 rounded-full text-[11px] font-bold bg-sky-50 text-[#0c4a6e] border border-sky-200">
                          {(metrics.directsCount === 0 && metrics.totalDownlineCount === 0) ||
                          !user.rank ||
                          user.rank === 'Registered Associate'
                            ? tr('Unranked')
                            : user.rank}
                        </span>
                      </td>
                      <td className="text-center">
                        <div className="inline-flex items-center gap-1.5 text-xs">
                          <span className="font-black text-[#0c4a6e] font-mono">
                            {metrics.directsCount} {t('users.directs')}
                          </span>
                          <span className="text-slate-400">/</span>
                          <span className="font-semibold text-slate-700 font-mono">
                            {metrics.totalDownlineCount} {t('tree.total')}
                          </span>
                        </div>
                      </td>
                      <td className="text-center">
                        <span className="font-mono font-black text-emerald-700 text-xs">
                          ₹{formatCurrency(metrics.generatedAmount)}
                        </span>
                      </td>
                      <td className="text-center">
                        <button
                          type="button"
                          onClick={() => openTreeForUser(user.id)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#0c4a6e] to-[#0c4a6e] hover:from-[#0c4a6e] hover:to-[#0c4a6e] text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
                        >
                          <GitFork className="w-3.5 h-3.5" />
                          <span>{t('tree.viewTree')}</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <TablePagination
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          itemsPerPage={itemsPerPage}
          setItemsPerPage={setItemsPerPage}
          totalItems={filteredAssociates.length}
          itemLabel={t('users.itemLabel')}
        />
      </div>
    </div>
  );
};
