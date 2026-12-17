'use client';

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  GitFork,
  IndianRupee,
  Users,
} from 'lucide-react';
import { isActiveAssociate } from '@/data/genealogyLevels';
import { RANKS_DATA } from '@/data/planData';

interface MemberMatrixTreeProps {
  rootUser: {
    id?: string;
    name?: string;
    rank?: string;
  };
  directs: any[];
  allMembers: any[];
  networkTreeData?: any;
  teamTreeData?: any;
  dashboardData?: any;
  earningsData?: any;
  earningsTransactions?: any[];
  walletData?: any;
  activeDirectsCount: number;
  activeTeamCount: number;
  isMockMode?: boolean;
}

interface BuiltTreeNode {
  key: string;
  memberCode: string;
  name: string;
  status: string;
  isActive: boolean;
  level: number;
  bv: number;
  joinedDate: string;
  directGeneratedAmount: number;
  ownEarned: number;
  branchGeneratedAmount: number;
  totalDescendants: number;
  children: BuiltTreeNode[];
}

const PAGE_SIZE = 5;

function toFiniteNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return null;
}

function formatCurrency(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  if (Math.abs(safe - Math.round(safe)) < 0.005) {
    return Math.round(safe).toLocaleString('en-IN');
  }
  return safe.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function getOfficialLevelRate(level: number): number {
  const rank = RANKS_DATA.find((r) => r.level === level);
  return rank ? Number(rank.perEntry) || 0 : 0;
}

/**
 * Interactive multi-level network tree showing the logged-in user at the top,
 * 5 child nodes per batch at every layer, a downward expand arrow under any
 * member with downlines, and revenue generated for the user on every card.
 */
export function MemberMatrixTree({
  rootUser,
  directs,
  allMembers,
  networkTreeData,
  teamTreeData,
  dashboardData,
  earningsData,
  earningsTransactions,
  walletData,
  activeDirectsCount,
  activeTeamCount,
  isMockMode = false,
}: MemberMatrixTreeProps) {
  const [expandedPath, setExpandedPath] = useState<string[]>([]);
  const [pageByDepth, setPageByDepth] = useState<Record<number, number>>({});

  // Build map of attributable ledger commission amounts strictly by unique associate code (single source, no name collision)
  const ledgerByCode = useMemo(() => {
    const byCode = new Map<string, number>();
    const seenIds = new Set<string>();

    const recordAmount = (codeRaw: unknown, amtRaw: unknown, entryId?: string) => {
      if (entryId) {
        if (seenIds.has(entryId)) return;
        seenIds.add(entryId);
      }
      const amt = Number(amtRaw) || 0;
      if (amt <= 0) return;

      const code = String(codeRaw || '').trim().toUpperCase();
      if (
        code &&
        code !== '—' &&
        code !== 'TEAM MEMBER' &&
        code !== 'SSH-DIRECT' &&
        code !== 'FLT-DIRECT' &&
        code !== 'DOWNLINE MEMBER'
      ) {
        byCode.set(code, (byCode.get(code) || 0) + amt);
      }
    };

    const extractCodeFromText = (text: unknown): string => {
      const m = String(text || '').match(/\b((?:SSH|FLT)-?\d{3,})\b/i);
      return m ? m[1].toUpperCase() : '';
    };

    const fullEarningsTxns = Array.isArray(earningsTransactions) ? earningsTransactions : [];
    const walletTxns = Array.isArray(walletData?.recentTransactions)
      ? walletData.recentTransactions
      : [];
    const earningsRecentTxns = Array.isArray(earningsData?.recentTransactions)
      ? earningsData.recentTransactions
      : [];
    const recentGen = Array.isArray(dashboardData?.recentGenerationEntries)
      ? dashboardData.recentGenerationEntries
      : [];

    const recentById = new Map<string, any>(
      recentGen.filter((e: any) => e?.id !== undefined).map((e: any) => [String(e.id), e])
    );

    // Use a single authoritative transaction list to avoid double-counting across endpoints
    const primaryTxns =
      fullEarningsTxns.length > 0
        ? fullEarningsTxns
        : walletTxns.length > 0
        ? walletTxns
        : earningsRecentTxns;
    if (primaryTxns.length > 0) {
      primaryTxns.forEach((t: any) => {
        const typeLower = String(t?.type || '').toLowerCase();
        if (
          typeLower.includes('withdraw') ||
          typeLower.includes('order_payment') ||
          typeLower.includes('wallet order') ||
          typeLower.includes('debit')
        ) {
          return;
        }
        const matchedDash = t?.id !== undefined ? recentById.get(String(t.id)) : undefined;
        const resolvedCode =
          matchedDash?.memberId ||
          t?.fromAssociate ||
          t?.memberId ||
          t?.associateId ||
          t?.sourceMemberId ||
          t?.sourceMemberCode ||
          t?.fromMemberId ||
          t?.fromMemberCode ||
          t?.sourceUserId ||
          t?.fromUserId ||
          extractCodeFromText(t?.description);
        recordAmount(resolvedCode, t?.amount, t?.id ? String(t.id) : undefined);
      });
    } else {
      recentGen.forEach((e: any) => {
        const resolvedCode =
          e?.memberId ||
          e?.fromAssociate ||
          e?.sourceMemberId ||
          extractCodeFromText(e?.description);
        recordAmount(resolvedCode, e?.commission ?? e?.amount, e?.id ? String(e.id) : undefined);
      });
    }

    return byCode;
  }, [dashboardData, earningsData, earningsTransactions, walletData]);

  // Build complete hierarchy tree across all levels (1..8)
  const { rootChildren, totalTreeRevenue, nodeLookup } = useMemo(() => {
    const memberByCode = new Map<string, any>();
    [...allMembers, ...directs].forEach((m: any) => {
      if (m?.id) memberByCode.set(String(m.id).trim().toUpperCase(), m);
    });

    const nodesByKey = new Map<string, BuiltTreeNode>();
    const parentByKey = new Map<string, string>();
    const rootKeys: string[] = [];

    const networkNodes: any[] = Array.isArray(networkTreeData?.nodes) ? networkTreeData.nodes : [];
    const networkRootId =
      networkTreeData?.root?.id !== undefined ? String(networkTreeData.root.id) : null;

    if (networkNodes.length > 0) {
      networkNodes.forEach((n: any) => {
        const key = String(n.id);
        const code = String(n.memberCode || n.id || '');
        const enriched = memberByCode.get(code.toUpperCase());
        const level = Number(n.relativeLevel || enriched?.generation || enriched?.level || 1);
        const statusRaw = enriched?.status || n.status || 'Inactive';
        const active =
          String(statusRaw).toUpperCase() === 'ACTIVE' || isActiveAssociate({ status: statusRaw });

        nodesByKey.set(key, {
          key,
          memberCode: code,
          name: n.fullName || enriched?.name || 'Associate',
          status: active ? 'Active' : 'Inactive',
          isActive: active,
          level,
          bv: Number(enriched?.personalBV ?? 100),
          joinedDate:
            enriched?.joinedDate ||
            (n.activatedAt ? new Date(n.activatedAt).toLocaleDateString('en-GB') : '—'),
          directGeneratedAmount: Number(
            (n as any).directGeneratedAmount ??
              (n as any).contributed ??
              (n as any).commissionGenerated ??
              (n as any).generatedAmount ??
              enriched?.directGeneratedAmount ??
              enriched?.contributed ??
              0
          ),
          ownEarned: Number((n as any).totalEarned ?? (n as any).ownEarned ?? 0),
          branchGeneratedAmount: 0,
          totalDescendants: 0,
          children: [],
        });

        const rawSponsor = n.sponsorId ?? n.parentMatrixId;
        parentByKey.set(
          key,
          rawSponsor !== undefined && rawSponsor !== null ? String(rawSponsor) : networkRootId || 'ROOT'
        );
      });

      nodesByKey.forEach((node, key) => {
        const pKey = parentByKey.get(key) || 'ROOT';
        if (pKey === networkRootId || pKey === 'ROOT' || !nodesByKey.has(pKey)) {
          rootKeys.push(key);
        } else {
          nodesByKey.get(pKey)!.children.push(node);
        }
      });
    } else if (allMembers.length > 0 || directs.length > 0) {
      const combined: any[] = [];
      const seenCodes = new Set<string>();
      [...directs, ...allMembers].forEach((m: any) => {
        const k = String(m?.id || '');
        if (!k || seenCodes.has(k)) return;
        seenCodes.add(k);
        combined.push(m);
      });

      combined.forEach((m: any) => {
        const key = String(m.id);
        const active = isActiveAssociate(m);
        nodesByKey.set(key, {
          key,
          memberCode: key,
          name: m.name || 'Associate',
          status: active ? 'Active' : 'Inactive',
          isActive: active,
          level: Number(m.generation || m.level || 1),
          bv: Number(m.personalBV ?? 100),
          joinedDate: m.joinedDate || '—',
          directGeneratedAmount: Number(
            (m as any).directGeneratedAmount ??
              (m as any).contributed ??
              (m as any).commissionGenerated ??
              (m as any).generatedAmount ??
              0
          ),
          ownEarned: Number((m as any).totalEarned ?? (m as any).ownEarned ?? 0),
          branchGeneratedAmount: 0,
          totalDescendants: 0,
          children: [],
        });
        parentByKey.set(key, String(m.sponsorId || 'ROOT'));
      });

      // If mock teamTreeData provides explicit nested links, index parent mappings from it too
      const walkMockTree = (parentNode: any) => {
        const children = Array.isArray(parentNode?.children) ? parentNode.children : [];
        children.forEach((child: any) => {
          const cKey = String(child?.id || '');
          if (cKey && nodesByKey.has(cKey) && parentNode?.id) {
            parentByKey.set(cKey, String(parentNode.id));
          }
          walkMockTree(child);
        });
      };
      if (teamTreeData) walkMockTree(teamTreeData);

      const rootIdUpper = String(rootUser?.id || '').trim().toUpperCase();
      nodesByKey.forEach((node, key) => {
        const pKey = parentByKey.get(key) || 'ROOT';
        const isRootChild =
          pKey === 'ROOT' ||
          pKey.toUpperCase() === rootIdUpper ||
          !nodesByKey.has(pKey) ||
          node.level === 1;
        if (isRootChild && node.level === 1) {
          rootKeys.push(key);
        } else if (!isRootChild && nodesByKey.has(pKey) && pKey !== key) {
          nodesByKey.get(pKey)!.children.push(node);
        } else {
          rootKeys.push(key);
        }
      });
    }

    // Assign directGeneratedAmount strictly from backend node fields or backend ledger records (never average on frontend)
    const nodesByLevel = new Map<number, BuiltTreeNode[]>();
    nodesByKey.forEach((node) => {
      const list = nodesByLevel.get(node.level) || [];
      list.push(node);
      nodesByLevel.set(node.level, list);
    });

    nodesByLevel.forEach((levelNodes, lvl) => {
      const activeNodes = levelNodes.filter((n) => n.isActive);
      const unmatchedActive: BuiltTreeNode[] = [];

      activeNodes.forEach((node) => {
        if (node.directGeneratedAmount > 0) {
          return;
        }
        const codeUpper = node.memberCode.toUpperCase();
        const keyUpper = node.key.toUpperCase();
        const ledgerAmt = ledgerByCode.get(codeUpper) ?? ledgerByCode.get(keyUpper) ?? 0;

        if (ledgerAmt > 0) {
          node.directGeneratedAmount = ledgerAmt;
        } else {
          unmatchedActive.push(node);
        }
      });

      if (isMockMode && unmatchedActive.length > 0) {
        const rate = getOfficialLevelRate(lvl);
        unmatchedActive.forEach((node) => {
          node.directGeneratedAmount = rate;
        });
      }
    });

    // Bottom-up compute branchGeneratedAmount and totalDescendants safely (cycle-guarded)
    const visiting = new Set<string>();
    const visited = new Set<string>();
    const computeSubtreeTotals = (node: BuiltTreeNode) => {
      if (visited.has(node.key) || visiting.has(node.key)) return;
      visiting.add(node.key);
      node.children.sort((a, b) => a.level - b.level || a.name.localeCompare(b.name));

      let descCount = 0;
      let childRevenue = 0;
      node.children.forEach((child) => {
        computeSubtreeTotals(child);
        descCount += 1 + child.totalDescendants;
        childRevenue += child.branchGeneratedAmount;
      });

      node.totalDescendants = descCount;
      node.branchGeneratedAmount = Number((node.directGeneratedAmount + childRevenue).toFixed(2));
      visiting.delete(node.key);
      visited.add(node.key);
    };

    const topNodes = rootKeys
      .map((k) => nodesByKey.get(k)!)
      .filter(Boolean)
      .sort((a, b) => a.level - b.level || a.name.localeCompare(b.name));

    topNodes.forEach(computeSubtreeTotals);

    const genBreakdownTotal =
      Array.isArray(earningsData?.generationBreakdown) && earningsData.generationBreakdown.length > 0
        ? earningsData.generationBreakdown.reduce(
            (sum: number, g: any) => sum + (Number(g?.totalEarned) || 0),
            0
          )
        : null;

    const backendTeamEarnings =
      genBreakdownTotal ??
      toFiniteNumber(earningsData?.breakdown?.generationEarnings) ??
      toFiniteNumber(walletData?.currentWeek?.generationAmount) ??
      toFiniteNumber(walletData?.walletOverview?.generationWallet) ??
      toFiniteNumber(dashboardData?.kpis?.generationWallet) ??
      toFiniteNumber(earningsData?.wallet?.generationWallet) ??
      toFiniteNumber(earningsData?.breakdown?.totalEarned) ??
      toFiniteNumber(walletData?.walletOverview?.totalEarned) ??
      toFiniteNumber(dashboardData?.kpis?.totalEarned) ??
      0;

    return {
      rootChildren: topNodes,
      totalTreeRevenue: backendTeamEarnings,
      nodeLookup: nodesByKey,
    };
  }, [
    allMembers,
    directs,
    networkTreeData,
    teamTreeData,
    rootUser?.id,
    ledgerByCode,
    earningsData,
    walletData,
    dashboardData,
    isMockMode,
  ]);

  // Reset invalid expansion keys if team data refreshes
  useEffect(() => {
    setExpandedPath((prev) => prev.filter((k) => nodeLookup.has(k)));
  }, [nodeLookup]);

  // Construct layers array: Layer 0 = Root's children (L1), Layer 1 = expanded L1 node's children, ...
  const layers = useMemo(() => {
    const result: Array<{
      depth: number;
      parentNode: BuiltTreeNode | null;
      nodes: BuiltTreeNode[];
    }> = [{ depth: 0, parentNode: null, nodes: rootChildren }];

    for (let i = 0; i < expandedPath.length; i++) {
      const selectedKey = expandedPath[i];
      const currentLayerNodes = result[i]?.nodes || [];
      const parentNode = currentLayerNodes.find((n) => n.key === selectedKey);
      if (!parentNode || parentNode.children.length === 0) break;
      result.push({
        depth: i + 1,
        parentNode,
        nodes: parentNode.children,
      });
    }
    return result;
  }, [rootChildren, expandedPath]);

  const handleToggleExpand = (depth: number, nodeKey: string) => {
    setExpandedPath((prev) => {
      if (prev[depth] === nodeKey) {
        return prev.slice(0, depth);
      }
      return [...prev.slice(0, depth), nodeKey];
    });
    setPageByDepth((prev) => {
      const next: Record<number, number> = {};
      Object.keys(prev).forEach((k) => {
        const d = Number(k);
        if (d <= depth) next[d] = prev[d];
      });
      next[depth + 1] = 0;
      return next;
    });
  };

  const handleSetPage = (depth: number, nextPage: number) => {
    setPageByDepth((prev) => ({ ...prev, [depth]: nextPage }));
  };

  const canvasRef = useRef<HTMLDivElement | null>(null);
  const expandedBtnRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const connectorRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const [connectorCoords, setConnectorCoords] = useState<
    Record<number, { sourceX: number; targetX: number; width: number }>
  >({});

  const rootName = rootUser?.name || 'Associate';
  const rootId = rootUser?.id || '—';
  const rootRank = rootUser?.rank || 'Associate';

  const measureConnectors = useCallback(() => {
    const next: Record<number, { sourceX: number; targetX: number; width: number }> = {};
    for (let d = 0; d < layers.length - 1; d++) {
      const btnEl = expandedBtnRefs.current[d];
      const connEl = connectorRefs.current[d];
      if (!btnEl || !connEl) continue;
      const btnRect = btnEl.getBoundingClientRect();
      const connRect = connEl.getBoundingClientRect();
      if (connRect.width <= 0) continue;
      next[d] = {
        sourceX: btnRect.left + btnRect.width / 2 - connRect.left,
        targetX: connRect.width / 2,
        width: connRect.width,
      };
    }
    setConnectorCoords(next);
  }, [layers]);

  useLayoutEffect(() => {
    measureConnectors();
    const el = canvasRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => measureConnectors());
    ro.observe(el);
    return () => ro.disconnect();
  }, [measureConnectors, expandedPath, pageByDepth]);

  const getDesktopGridCols = (count: number) => {
    if (count <= 1) return 'lg:grid-cols-1 lg:max-w-[220px] lg:mx-auto';
    if (count === 2) return 'lg:grid-cols-2 lg:max-w-[460px] lg:mx-auto';
    if (count === 3) return 'lg:grid-cols-3 lg:max-w-3xl lg:mx-auto';
    if (count === 4) return 'lg:grid-cols-4 lg:max-w-5xl lg:mx-auto';
    return 'lg:grid-cols-5';
  };

  return (
    <section className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-6 shadow-xs space-y-4">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
        <div>
          <h4 className="text-lg font-black text-slate-900 flex items-center gap-2">
            <GitFork className="w-4 h-4 text-[#0c4a6e]" />
            <span>Your Team Tree</span>
          </h4>
          <p className="text-xs text-slate-500 mt-0.5">
            Click the arrow under any person to see who they invited.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-[#0c4a6e]" />
            <span>
              {rootChildren.length} Direct • {activeTeamCount} Total
            </span>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800 flex items-center gap-1">
            <IndianRupee className="w-3.5 h-3.5 text-emerald-600" />
            <span>Earned: ₹{formatCurrency(totalTreeRevenue)}</span>
          </div>
        </div>
      </div>

      {/* Expandable Tree Path Breadcrumb */}
      {layers.length > 1 && (
        <div className="flex flex-wrap items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-50/70 border border-sky-200/80 text-xs">
          <button
            type="button"
            onClick={() => setExpandedPath([])}
            className="font-bold text-[#0c4a6e] hover:underline cursor-pointer"
          >
            {rootName} (You)
          </button>
          {layers.slice(1).map((layer, idx) => {
            const pNode = layer.parentNode;
            if (!pNode) return null;
            return (
              <React.Fragment key={pNode.key}>
                <ChevronRight className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                <button
                  type="button"
                  onClick={() => setExpandedPath((prev) => prev.slice(0, idx + 1))}
                  className={`cursor-pointer hover:underline ${
                    idx === layers.length - 2
                      ? 'font-black text-[#0c4a6e]'
                      : 'font-semibold text-sky-800'
                  }`}
                >
                  {pNode.name} (L{pNode.level})
                </button>
              </React.Fragment>
            );
          })}
        </div>
      )}

      {/* Tree Canvas */}
      <div
        ref={canvasRef}
        className="rounded-2xl bg-gradient-to-b from-slate-50/80 to-white border border-slate-200/80 p-4 sm:p-6"
      >
        {/* Top Pagination Bar for Level 1 when >5 directs (kept above root so tree connectors stay unbroken) */}
        {rootChildren.length > PAGE_SIZE && (() => {
          const totalInRoot = rootChildren.length;
          const totalRootPages = Math.max(1, Math.ceil(totalInRoot / PAGE_SIZE));
          const currentRootPage = Math.min(pageByDepth[0] || 0, totalRootPages - 1);
          const rootStart = currentRootPage * PAGE_SIZE + 1;
          const rootEnd = Math.min((currentRootPage + 1) * PAGE_SIZE, totalInRoot);

          return (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 px-3.5 py-2 mb-5 rounded-xl bg-sky-50/80 border border-sky-200/80 text-xs">
              <span className="text-[#0c4a6e] font-bold">
                Level 1: Viewing <strong className="font-mono">{rootStart}–{rootEnd}</strong> of{' '}
                <strong className="font-mono">{totalInRoot}</strong> direct members
              </span>

              <div className="flex flex-wrap items-center justify-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleSetPage(0, Math.max(0, currentRootPage - 1))}
                  disabled={currentRootPage === 0}
                  className="px-2.5 py-1 rounded-lg border border-sky-200 bg-white hover:bg-sky-50 disabled:opacity-40 disabled:cursor-not-allowed text-[11px] font-bold text-[#0c4a6e] inline-flex items-center gap-1 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Prev 5</span>
                </button>

                {Array.from({ length: totalRootPages }).map((_, pIdx) => {
                  const batchStart = pIdx * PAGE_SIZE + 1;
                  const batchEnd = Math.min((pIdx + 1) * PAGE_SIZE, totalInRoot);
                  const isSelected = pIdx === currentRootPage;
                  return (
                    <button
                      key={pIdx}
                      type="button"
                      onClick={() => handleSetPage(0, pIdx)}
                      className={`px-2 py-1 rounded-lg text-[11px] font-bold font-mono transition-colors cursor-pointer border ${
                        isSelected
                          ? 'bg-[#0c4a6e] text-white border-[#0c4a6e]'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {batchStart}–{batchEnd}
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => handleSetPage(0, Math.min(totalRootPages - 1, currentRootPage + 1))}
                  disabled={currentRootPage >= totalRootPages - 1}
                  className="px-2.5 py-1 rounded-lg border border-[#0c4a6e] bg-[#0c4a6e] hover:bg-[#0c4a6e] disabled:opacity-40 disabled:cursor-not-allowed text-[11px] font-bold text-white inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Next 5</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })()}

        {/* Top Root Node (Logged-in User) */}
        <div className="flex flex-col items-center">
          <div className="w-full max-w-md rounded-2xl bg-gradient-to-br from-[#0c4a6e] via-[#0c4a6e] to-[#082f49] text-white p-4 border-2 border-[#38bdf8]/60 shadow-lg relative">
            <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-white/15">
              <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#38bdf8]/20 text-[#7dd3fc] border border-[#38bdf8]/40">
                You
              </span>
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-300/30">
                {rootRank}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#0c4a6e]/25 border border-[#38bdf8]/50 flex items-center justify-center text-sm font-black text-white shrink-0">
                {rootName.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-black text-white truncate">{rootName}</p>
                <p className="text-xs font-mono text-[#7dd3fc] truncate">{rootId}</p>
              </div>
              <div className="text-right shrink-0">
                <span className="text-[10px] text-sky-200/80 block">Direct / Team</span>
                <strong className="text-xs font-black text-white font-mono">
                  {activeDirectsCount} / {activeTeamCount}
                </strong>
              </div>
            </div>

            <div className="mt-2.5 pt-2 border-t border-white/15 flex items-center justify-between text-xs">
              <span className="text-sky-200/85 font-medium">Total Earned from Team:</span>
              <strong className="font-mono font-black text-emerald-300">
                ₹{formatCurrency(totalTreeRevenue)}
              </strong>
            </div>
          </div>

          {/* Vertical Trunk Connector from Root */}
          <div className="w-0.5 h-6 bg-[#0c4a6e]/50" />
        </div>

        {/* Layers (Layer 0 = Directs; Deeper Layers appear when downward arrow is clicked) */}
        {layers.map((layer, layerIdx) => {
          const totalInLayer = layer.nodes.length;
          const totalPages = Math.max(1, Math.ceil(totalInLayer / PAGE_SIZE));
          const currentPage = Math.min(pageByDepth[layer.depth] || 0, totalPages - 1);
          const startIdx = currentPage * PAGE_SIZE;
          const visibleNodes = layer.nodes.slice(startIdx, startIdx + PAGE_SIZE);
          const endIdx = startIdx + visibleNodes.length;
          const selectedChildKey = expandedPath[layer.depth];
          const isSubLayer = layer.depth > 0 && layer.parentNode;
          const hasNextLayer = layerIdx < layers.length - 1;
          const coords = connectorCoords[layer.depth];

          return (
            <React.Fragment key={layer.parentNode ? `layer-${layer.parentNode.key}` : 'layer-root'}>
              <div
                className={
                  isSubLayer
                    ? 'bg-sky-50/25 rounded-2xl px-4 pb-4 sm:px-5 sm:pb-5 pt-0 border border-[#0c4a6e]/30 shadow-xs'
                    : ''
                }
              >
                {/* Continuous Vertical Entry Stem + Sub-layer Header */}
                {isSubLayer && layer.parentNode && (
                  <div className="flex flex-col items-center">
                    <div className="w-0.5 h-3 bg-[#0c4a6e]/50" />
                    <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-white/90 border border-sky-200/80 shadow-2xs">
                      <div className="flex items-center gap-2.5">
                        <span className="px-2.5 py-0.5 rounded-lg bg-[#0c4a6e] text-white text-[10px] font-black font-mono">
                          Level {layer.parentNode.level + 1}
                        </span>
                        <div className="text-xs">
                          <span className="text-slate-500">Joined under </span>
                          <strong className="text-slate-900">{layer.parentNode.name}</strong>{' '}
                          <span className="font-mono text-slate-500">({layer.parentNode.memberCode})</span>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-bold text-slate-600">
                          Showing {startIdx + 1}–{endIdx} of {totalInLayer}
                        </span>
                        {totalInLayer > PAGE_SIZE && (
                          <div className="flex items-center gap-1">
                            {Array.from({ length: totalPages }).map((_, pIdx) => {
                              const batchStart = pIdx * PAGE_SIZE + 1;
                              const batchEnd = Math.min((pIdx + 1) * PAGE_SIZE, totalInLayer);
                              const isSelected = pIdx === currentPage;
                              return (
                                <button
                                  key={pIdx}
                                  type="button"
                                  onClick={() => handleSetPage(layer.depth, pIdx)}
                                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold font-mono transition-colors cursor-pointer border ${
                                    isSelected
                                      ? 'bg-[#0c4a6e] text-white border-[#0c4a6e]'
                                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                                  }`}
                                >
                                  {batchStart}–{batchEnd}
                                </button>
                              );
                            })}
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => handleToggleExpand(layer.depth - 1, layer.parentNode!.key)}
                          className="text-[11px] font-bold text-slate-500 hover:text-slate-900 px-2.5 py-1 rounded-lg bg-white border border-slate-200 cursor-pointer"
                        >
                          Collapse
                        </button>
                      </div>
                    </div>
                    <div className="w-0.5 h-4 bg-[#0c4a6e]/50" />
                  </div>
                )}

                {/* Node Cards Row */}
                {visibleNodes.length === 0 ? (
                  <div className="max-w-md mx-auto p-5 rounded-2xl bg-white border border-dashed border-slate-300 text-center space-y-1">
                    <p className="text-sm font-bold text-slate-700">No Team Members Yet</p>
                    <p className="text-xs text-slate-500">
                      People who join using your referral link will show up here.
                    </p>
                  </div>
                ) : (
                  <div className="flex items-start gap-2 sm:gap-3">
                    {totalInLayer > PAGE_SIZE && (
                      <button
                        type="button"
                        onClick={() => handleSetPage(layer.depth, Math.max(0, currentPage - 1))}
                        disabled={currentPage === 0}
                        title="See previous 5 people"
                        aria-label="See previous 5 people"
                        className="hidden lg:flex flex-col items-center justify-center w-11 h-24 mt-5 rounded-2xl border border-slate-200 bg-white hover:bg-sky-50 hover:border-[#0c4a6e] text-slate-700 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed shadow-xs transition-all cursor-pointer shrink-0"
                      >
                        <ChevronLeft className="w-5 h-5" />
                        <span className="text-[10px] font-bold mt-0.5">Prev</span>
                      </button>
                    )}

                    <div
                      className={`flex-1 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 lg:gap-0 ${getDesktopGridCols(
                        visibleNodes.length
                      )}`}
                    >
                      {visibleNodes.map((node, idx) => {
                        const hasChildren = node.children.length > 0;
                        const isExpanded = selectedChildKey === node.key;

                        return (
                          <div key={node.key} className="flex flex-col items-center">
                            {/* Continuous Desktop Tree Branch Connectors */}
                            <div className="hidden lg:block relative w-full h-5">
                              {visibleNodes.length > 1 && idx > 0 && (
                                <div className="absolute top-0 left-0 right-1/2 h-0.5 bg-[#0c4a6e]/50" />
                              )}
                              {visibleNodes.length > 1 && idx < visibleNodes.length - 1 && (
                                <div className="absolute top-0 left-1/2 right-0 h-0.5 bg-[#0c4a6e]/50" />
                              )}
                              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-0.5 h-full bg-[#0c4a6e]/50" />
                            </div>

                            {/* Enhanced Member Node Card */}
                            <div className="w-full lg:px-2">
                              <div
                                className={`w-full rounded-2xl overflow-hidden flex flex-col justify-between transition-all ${
                                  isExpanded
                                    ? 'bg-sky-50/70 border-2 border-[#0c4a6e] ring-4 ring-[#0c4a6e]/20 shadow-lg'
                                    : node.isActive
                                    ? 'bg-white border border-emerald-200/90 hover:border-[#0c4a6e]/60 shadow-xs hover:shadow-md'
                                    : 'bg-rose-50/45 border border-rose-200/90 hover:border-rose-300 shadow-xs hover:shadow-md'
                                }`}
                              >
                                {/* Top Status Accent Strip */}
                                <div
                                  className={`h-1 w-full ${
                                    isExpanded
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
                                      className={`px-2 py-0.5 rounded-md border text-[10px] font-black font-mono ${
                                        node.isActive
                                          ? 'bg-sky-50 text-[#0c4a6e] border-sky-200/80'
                                          : 'bg-rose-50 text-rose-700 border-rose-200/80'
                                      }`}
                                    >
                                      Level {node.level}
                                    </span>
                                    <span
                                      title={node.status}
                                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                                        node.isActive
                                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                          : 'bg-rose-100/80 text-rose-700 border border-rose-200'
                                      }`}
                                    >
                                      <span
                                        className={`w-1.5 h-1.5 rounded-full ${
                                          node.isActive ? 'bg-emerald-500' : 'bg-rose-500'
                                        }`}
                                      />
                                      {node.status}
                                    </span>
                                  </div>

                                  {/* Full Name & Member Code */}
                                  <div className="flex items-start gap-2.5 min-w-0">
                                    <div
                                      className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-black shrink-0 border ${
                                        node.isActive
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
                                        className={`text-[11px] font-mono font-semibold truncate mt-0.5 ${
                                          node.isActive ? 'text-slate-500' : 'text-rose-700/75'
                                        }`}
                                        title={node.memberCode}
                                      >
                                        {node.memberCode}
                                      </p>
                                    </div>
                                  </div>

                                  {/* Consistent Boxed Metrics */}
                                  <div
                                    className={`rounded-xl border p-2.5 space-y-1.5 ${
                                      node.isActive
                                        ? 'bg-slate-50/90 border-slate-200/70'
                                        : 'bg-white/85 border-rose-200/70'
                                    }`}
                                  >
                                    <div className="flex items-center justify-between gap-2 text-[11px]">
                                      <span className="text-slate-500 font-semibold">Contributed</span>
                                      <span
                                        className={`font-mono font-black ${
                                          node.directGeneratedAmount > 0
                                            ? 'text-emerald-700'
                                            : node.isActive
                                            ? 'text-slate-400'
                                            : 'text-rose-400'
                                        }`}
                                      >
                                        ₹{formatCurrency(node.directGeneratedAmount)}
                                      </span>
                                    </div>
                                    <div className="flex items-center justify-between gap-2 text-[11px]">
                                      <span className="text-slate-500 font-semibold">Own Earned</span>
                                      <span
                                        className={`font-mono font-bold ${
                                          node.ownEarned > 0 ? 'text-slate-800' : 'text-slate-400'
                                        }`}
                                      >
                                        ₹{formatCurrency(node.ownEarned)}
                                      </span>
                                    </div>
                                    <div
                                      className={`flex items-center justify-between gap-2 text-[10px] pt-1 border-t ${
                                        node.isActive ? 'border-slate-200/60' : 'border-rose-200/50'
                                      }`}
                                    >
                                      <span className="text-slate-400 font-semibold">Team Total</span>
                                      <span
                                        className={`font-mono font-bold ${
                                          node.branchGeneratedAmount > node.directGeneratedAmount
                                            ? 'text-sky-700'
                                            : 'text-slate-400'
                                        }`}
                                      >
                                        {node.branchGeneratedAmount > node.directGeneratedAmount
                                          ? `₹${formatCurrency(node.branchGeneratedAmount)}`
                                          : '—'}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Downward Arrow under members who joined further members */}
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
                                  className={`px-3 py-1 rounded-full text-[10px] font-extrabold inline-flex items-center gap-1 transition-all cursor-pointer border shadow-xs ${
                                    isExpanded
                                      ? 'bg-[#0c4a6e] text-white border-[#0c4a6e]'
                                      : 'bg-sky-50 hover:bg-[#0c4a6e] text-[#0c4a6e] hover:text-white border-sky-300'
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
                                {isExpanded && (
                                  <div
                                    ref={(el) => {
                                      expandedBtnRefs.current[layer.depth] = el;
                                    }}
                                    className="w-0.5 h-3 bg-[#0c4a6e]/60"
                                  />
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {totalInLayer > PAGE_SIZE && (
                      <button
                        type="button"
                        onClick={() => handleSetPage(layer.depth, Math.min(totalPages - 1, currentPage + 1))}
                        disabled={currentPage >= totalPages - 1}
                        title="See next 5 people"
                        aria-label="See next 5 people"
                        className="hidden lg:flex flex-col items-center justify-center w-11 h-24 mt-5 rounded-2xl border border-[#0c4a6e] bg-[#0c4a6e] hover:bg-[#0c4a6e] text-white disabled:opacity-30 disabled:bg-slate-200 disabled:border-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed shadow-sm transition-all cursor-pointer shrink-0"
                      >
                        <ChevronRight className="w-5 h-5" />
                        <span className="text-[10px] font-bold mt-0.5">
                          {totalInLayer - endIdx > 0 ? `+${totalInLayer - endIdx}` : 'Next'}
                        </span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Continuous Orthogonal Connector Bridge to Next Expanded Sub-layer */}
              {hasNextLayer && (
                <>
                  <div
                    ref={(el) => {
                      connectorRefs.current[layer.depth] = el;
                    }}
                    className="hidden lg:block relative w-full h-8 pointer-events-none"
                  >
                    {coords && (
                      <svg
                        width={coords.width}
                        height={32}
                        className="block overflow-visible"
                      >
                        <path
                          d={
                            Math.abs(coords.sourceX - coords.targetX) < 1
                              ? `M ${coords.targetX} 0 V 32`
                              : `M ${coords.sourceX} 0 V 16 H ${coords.targetX} V 32`
                          }
                          fill="none"
                          stroke="rgba(13, 148, 136, 0.5)"
                          strokeWidth="2"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </div>
                  <div className="lg:hidden w-0.5 h-5 bg-[#0c4a6e]/50 mx-auto" />
                </>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </section>
  );
}
