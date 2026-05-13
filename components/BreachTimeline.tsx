"use client";

import { ChainNode } from "./ChainNode";
import type { BreachChain } from "@/types/security";

interface BreachTimelineProps {
  chain: BreachChain;
}

export function BreachTimeline({ chain }: BreachTimelineProps) {
  const { nodes, edges, pivotBreachId } = chain;

  return (
    <div className="space-y-0">
      <style>{`
        @keyframes chainNodeAppear {
          from { opacity: 0; transform: translateX(-12px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        .chain-node-appear {
          opacity: 0;
          animation: chainNodeAppear 0.5s ease forwards;
        }
      `}</style>

      {nodes.map((node, i) => (
        <ChainNode
          key={node.breach.id}
          node={node}
          incomingEdges={edges.filter((e) => e.targetBreachId === node.breach.id)}
          outgoingEdges={edges.filter((e) => e.sourceBreachId === node.breach.id)}
          isPivot={node.breach.id === pivotBreachId}
          isFirst={i === 0}
          isLast={i === nodes.length - 1}
          animDelay={i * 80}
        />
      ))}
    </div>
  );
}