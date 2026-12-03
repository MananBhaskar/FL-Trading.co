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
import { Associate } from '../types';
import { BackendRankTier } from '../services/withdrawalService';
import { TablePagination } from './TablePagination';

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

function buildSubtree(
  node: Associate,
  level: number,
  allAssociates: Associate[],
  ranksList: BackendRankTier[],
  repurchaseRevenueByKey: Map<string, number>,
  visited: Set<string>
): BuiltTreeNode {
  const nodeKey = String(node.dbId ?? node.referralCode ?? node.id);
  const nextVisited = new Set(visited);
  nextVisited.add(node.id);

  const active = isAssociateActive(node);
  const levelCommission = active ? getLevelRate(level, ranksList) : 0;

  const lookupKeys = [
    node.id,
    node.referralCode || '',
    node.dbId !== undefined ? String(node.dbId) : ''
  ]
    .map((k) => k.trim().toLowerCase())
    .filter(Boolean);

  let repurchaseAmt = 0;
  for (const k of lookupKeys) {
    const found = repurchaseRevenueByKey.get(k);
    if (found) {
      repurchaseAmt = found;
      break;
    }
  }

  const directGeneratedAmount = levelCommission + repurchaseAmt;

  const children: BuiltTreeNode[] =
    level < MAX_TREE_DEPTH
      ? getDirectChildren(node, allAssociates)
        .filter((child) => !nextVisited.has(child.id))
        .map((child) =>
          buildSubtree(child, level + 1, allAssociates, ranksList, repurchaseRevenueByKey, nextVisited)
        )
      : [];

  const branchGeneratedAmount =
    directGeneratedAmount + children.reduce((sum, c) => sum + c.branchGeneratedAmount, 0);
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
  const { associates, orders, ranksList, t } = useAdmin();

  const [searchTerm, setSearchTerm] = useState('');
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

  // Map paid repurchase order revenue by member identifier
  const repurchaseRevenueByKey = useMemo(() => {
    const map = new Map<string, number>();
    for (const order of orders) {
      if (order.paymentStatus !== 'Paid' || order.fulfillmentStatus === 'Cancelled') continue;
      const typeStr = String(order.orderType || order.type || '').toUpperCase();
      if (typeStr && typeStr !== 'REPURCHASE') continue;

      const amt = Number(order.amount || order.totalAmount || 0);
      if (!Number.isFinite(amt) || amt <= 0) continue;

      const keys = [
        order.memberId || '',
        order.userId !== undefined ? String(order.userId) : ''
      ]
        .map((k) => k.trim().toLowerCase())
        .filter(Boolean);

      for (const k of keys) {
        map.set(k, (map.get(k) || 0) + amt);
      }
    }
    return map;
  }, [orders]);

  // Precompute direct count, 8-level downline count, and generated amount for every user
  const userMetricsMap = useMemo(() => {
    const metrics = new Map<
      string,
      { directsCount: number; totalDownlineCount: number; generatedAmount: number; directNodes: BuiltTreeNode[] }
    >();

    for (const user of associates) {
      const visited = new Set<string>([user.id]);
      const directChildren = getDirectChildren(user, associates);
      const directNodes = directChildren.map((child) =>
        buildSubtree(child, 1, associates, ranksList, repurchaseRevenueByKey, visited)
      );
      const totalDownlineCount =
        directNodes.length + directNodes.reduce((sum, n) => sum + n.totalDescendants, 0);
      const generatedAmount = directNodes.reduce((sum, n) => sum + n.branchGeneratedAmount, 0);

      metrics.set(user.id, {
        directsCount: directNodes.length,
        totalDownlineCount,
        generatedAmount,
        directNodes
      });
    }

    return metrics;
  }, [associates, ranksList, repurchaseRevenueByKey]);

  // Filtered & paginated users list
  const filteredAssociates = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return associates;
    return associates.filter((a) => {
      const name = (a.name || '').toLowerCase();
      const code = getMemberCode(a).toLowerCase();
      const rank = (a.rank || '').toLowerCase();
      return name.includes(q) || code.includes(q) || rank.includes(q);
    });
  }, [associates, searchTerm]);

  const paginatedAssociates = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredAssociates.slice(start, start + itemsPerPage);
  }, [filteredAssociates, currentPage, itemsPerPage]);

  const selectedRootUser = useMemo(
    () => (selectedRootId ? associates.find((a) => a.id === selectedRootId) || null : null),
    [associates, selectedRootId]
  );

  const selectedRootMetrics = useMemo(
    () => (selectedRootUser ? userMetricsMap.get(selectedRootUser.id) : undefined),
    [selectedRootUser, userMetricsMap]
  );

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
                className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 hover:text-teal-900 bg-teal-50/80 hover:bg-teal-100/80 border border-teal-200 px-3 py-1.5 rounded-xl transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{t('tree.backToList')}</span>
              </button>

              <div className="flex items-center gap-2.5 flex-wrap pt-1">
                <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                  <Network className="w-5 h-5 text-[#0d9488]" />
                  {selectedRootUser.name}
                </h2>
                <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-lg bg-teal-50 text-[#04433d] border border-teal-200">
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
                ? 'bg-[#04433d] text-white shadow-xs'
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
                      ? 'bg-[#04433d] text-white shadow-xs'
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
            <div className="w-full max-w-md rounded-2xl bg-gradient-to-br from-[#022421] via-[#04433d] to-[#022e28] text-white p-4 sm:p-5 border-2 border-[#2dd4bf]/60 shadow-lg">
              <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-white/15">
                <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#2dd4bf]/20 text-[#5eead4] border border-[#2dd4bf]/40">
                  Root Node
                </span>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-300/30">
                  {selectedRootUser.rank || 'Registered Associate'}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#14b8a6]/25 border border-[#2dd4bf]/50 flex items-center justify-center text-base font-black text-white shrink-0">
                  {(selectedRootUser.name || 'A').charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-black text-white truncate">
                    {selectedRootUser.name}
                  </p>
                  <p className="text-xs font-mono text-[#5eead4] truncate">
                    {getMemberCode(selectedRootUser)}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-[10px] text-teal-200/80 block">Directs / Indirect</span>
                  <strong className="text-xs font-black text-white font-mono">
                    {selectedRootMetrics.directsCount} / {selectedRootMetrics.totalDownlineCount}
                  </strong>
                </div>
              </div>

              <div className="mt-3 pt-2.5 border-t border-white/15 flex items-center justify-between text-xs">
                <span className="text-teal-200/85 font-medium">Total Generated by Tree:</span>
                <strong className="font-mono font-black text-emerald-300">
                  ₹{formatCurrency(selectedRootMetrics.generatedAmount)}
                </strong>
              </div>
            </div>

            {/* Trunk Connector */}
            <div className="w-0.5 h-6 bg-[#0d9488]/40" />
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
                  ? 'mt-4 pt-4 bg-gradient-to-b from-teal-50/60 to-white rounded-2xl p-4 sm:p-5 border-2 border-[#0d9488]/50 shadow-sm'
                  : ''
                  }`}
              >
                {/* Sub-layer Header */}
                {isSubLayer && layer.parentNode && (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-teal-200/60">
                    <div className="flex items-center gap-2.5">
                      <span className="px-2.5 py-0.5 rounded-lg bg-[#04433d] text-white text-[10px] font-black font-mono">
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
                                : 'bg-[#0d9488]/40'
                                }`}
                            />
                            <div className="w-0.5 h-full bg-[#0d9488]/40 shrink-0" />
                            <div
                              className={`flex-1 h-0.5 ${idx === visibleNodes.length - 1 || visibleNodes.length === 1
                                ? 'bg-transparent'
                                : 'bg-[#0d9488]/40'
                                }`}
                            />
                          </div>

                          {/* Compact Member Node Card */}
                          <div
                            className={`w-full min-h-[112px] flex flex-col justify-between rounded-2xl p-3.5 transition-all space-y-2 ${isExpanded
                              ? 'bg-teal-50/80 border-2 border-[#04433d] ring-4 ring-[#14b8a6]/30 shadow-lg'
                              : node.isActive
                                ? 'bg-white border border-emerald-200 hover:border-[#0d9488] shadow-xs hover:shadow-md'
                                : 'bg-white border border-slate-200 hover:border-slate-300 shadow-xs hover:shadow-md'
                              }`}
                          >
                            <div className="flex items-center justify-between gap-2 min-w-0">
                              <div className="flex items-center gap-2 min-w-0">
                                <div
                                  className={`w-7 h-7 rounded-lg flex items-center justify-center text-[11px] font-black shrink-0 border ${node.isActive
                                    ? 'bg-teal-50 text-[#04433d] border-teal-200'
                                    : 'bg-slate-100 text-slate-600 border-slate-200'
                                    }`}
                                >
                                  {node.name.charAt(0).toUpperCase()}
                                </div>
                                <div className="min-w-0">
                                  <p
                                    className="text-xs font-black text-slate-900 truncate leading-tight"
                                    title={node.name}
                                  >
                                    {node.name}
                                  </p>
                                  <p
                                    className="text-[10px] font-mono text-slate-500 truncate"
                                    title={node.memberCode}
                                  >
                                    {node.memberCode}
                                  </p>
                                </div>
                              </div>

                              <span
                                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-bold shrink-0 ${node.isActive
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-slate-100 text-slate-600 border border-slate-200'
                                  }`}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${node.isActive ? 'bg-emerald-500' : 'bg-slate-400'
                                    }`}
                                />
                                {node.status}
                              </span>
                            </div>

                            <div className="pt-1.5 border-t border-slate-100 space-y-0.5">
                              <div className="flex items-center justify-between gap-2 text-[11px]">
                                <span className="text-slate-500 font-medium">Generated</span>
                                <span className="font-mono font-black text-emerald-700">
                                  ₹{formatCurrency(node.directGeneratedAmount)}
                                </span>
                              </div>
                              {node.branchGeneratedAmount > node.directGeneratedAmount && (
                                <div className="flex items-center justify-between gap-2 text-[10px]">
                                  <span className="text-slate-400 font-medium">Branch Total</span>
                                  <span className="font-mono font-bold text-teal-700">
                                    ₹{formatCurrency(node.branchGeneratedAmount - node.directGeneratedAmount)}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Downward Arrow only if node has joined members */}
                          {hasChildren && (
                            <div className="flex flex-col items-center w-full">
                              <div className="w-0.5 h-2.5 bg-[#0d9488]/60" />
                              <button
                                type="button"
                                onClick={() => handleToggleExpand(layer.depth, node.key)}
                                title={
                                  isExpanded
                                    ? `Hide members joined under ${node.name}`
                                    : `Show ${node.children.length} member${node.children.length === 1 ? '' : 's'} joined under ${node.name}`
                                }
                                className={`px-3.5 py-1.5 rounded-full text-[10px] font-extrabold inline-flex items-center gap-1.5 transition-all cursor-pointer border ${isExpanded
                                  ? 'bg-[#04433d] text-white border-[#04433d] ring-2 ring-[#14b8a6]/40 shadow-md'
                                  : 'bg-teal-50 hover:bg-[#04433d] text-[#04433d] hover:text-white border-teal-300 shadow-xs'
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
                              {isExpanded && <div className="w-0.5 h-3 bg-[#0d9488]/50" />}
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
                                ? 'bg-[#04433d] text-white border-[#04433d]'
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
                        className="px-3.5 py-2 rounded-xl border border-[#04433d] bg-[#04433d] hover:bg-[#065b53] disabled:opacity-40 disabled:cursor-not-allowed text-xs font-bold text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer"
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
            <Network className="w-5 h-5 text-[#0d9488]" />
            {t('tree.title')}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {t('tree.subtitle')}
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap shrink-0">
          <div className="flex items-center gap-2 bg-teal-50/70 border border-teal-200 px-3.5 py-2 rounded-xl text-xs font-bold text-[#04433d]">
            <Users className="w-4 h-4 text-[#0d9488]" />
            <span>{associates.length} {t('tree.totalUsers')}</span>
          </div>

          {topRootUser && (
            <button
              type="button"
              onClick={() => openTreeForUser(topRootUser.id)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#04433d] to-[#0d9488] hover:from-[#032e29] hover:to-[#0f766e] text-white text-xs font-bold shadow-md transition-all cursor-pointer"
            >
              <GitFork className="w-4 h-4" />
              <span>{t('tree.startTree')} ({topRootUser.name})</span>
            </button>
          )}
        </div>
      </div>

      {/* Users List Table Card */}
      <div className="neu-card p-3.5 sm:p-6 space-y-4 min-w-0 max-w-full">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="font-bold text-slate-800 text-sm">{t('tree.directory')}</h3>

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
              className="w-full pl-9 pr-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#0d9488] focus:outline-none transition-all"
            />
          </div>
        </div>

        <div className="table-responsive-clean w-full min-w-0">
          <table className="admin-table w-full min-w-[820px]">
            <thead>
              <tr>
                <th>#</th>
                <th className="text-left!">{t('tree.colUserName')}</th>
                <th>{t('tree.colMemberCode')}</th>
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
                      <td>
                        <div className="flex items-center gap-2.5">
                          <div className="relative shrink-0">
                            <div
                              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black border ${active
                                ? 'bg-teal-50 text-[#04433d] border-teal-200'
                                : 'bg-slate-100 text-slate-500 border-slate-200'
                                }`}
                            >
                              {(user.name || 'A').charAt(0).toUpperCase()}
                            </div>
                            <span
                              title={active ? 'Active' : 'Inactive'}
                              className={`w-2.5 h-2.5 rounded-full border-2 border-white absolute -bottom-0.5 -right-0.5 ${active ? 'bg-emerald-500' : 'bg-slate-400'
                                }`}
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 text-xs truncate">{user.name}</p>
                            <span
                              className={`text-[10px] font-semibold ${active ? 'text-emerald-700' : 'text-slate-400'
                                }`}
                            >
                              {active ? 'Active' : 'Inactive'}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="text-center">
                        <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 border border-slate-200">
                          {getMemberCode(user)}
                        </span>
                      </td>
                      <td className="text-center">
                        <span className="inline-block px-2.5 py-1 rounded-full text-[11px] font-bold bg-teal-50 text-[#04433d] border border-teal-200">
                          {user.rank || 'Registered Associate'}
                        </span>
                      </td>
                      <td className="text-center">
                        <div className="inline-flex items-center gap-1.5 text-xs">
                          <span className="font-black text-[#04433d] font-mono">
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
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#04433d] to-[#0d9488] hover:from-[#032e29] hover:to-[#0f766e] text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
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
