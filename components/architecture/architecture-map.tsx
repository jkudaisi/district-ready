"use client";

import {
  Background,
  Controls,
  Handle,
  Position,
  ReactFlow,
  type Edge,
  type Node,
  type NodeProps,
  useEdgesState,
  useNodesState,
  useReactFlow,
} from "@xyflow/react";
import {
  Building2,
  GraduationCap,
  KeyRound,
  Laptop,
  Server,
  Shield,
  Users,
  Waypoints,
  type LucideIcon,
} from "lucide-react";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { FadeSwap } from "@/components/fade-swap";
import { useAudience } from "@/components/providers";
import { ARCH_DETAILS, ARCH_EDGES, ARCH_NODES, neighborIds, type ArchIcon, type ArchNodeData } from "@/lib/architecture";
import { cn } from "@/lib/cn";
import "@xyflow/react/dist/style.css";

type ArchNode = Node<ArchNodeData, "campus">;

const DiagramContext = createContext<{ selected: string | null; neighbors: Set<string> }>({
  selected: null,
  neighbors: new Set<string>(),
});

const ICONS: Record<ArchIcon, LucideIcon> = {
  district: Building2,
  identity: KeyRound,
  mdm: Server,
  devices: Laptop,
  suite: Waypoints,
  admin: Shield,
  teacher: GraduationCap,
  roster: Users,
};

function CampusNode({ id, data, selected }: NodeProps<ArchNode>) {
  const diagram = useContext(DiagramContext);
  const dimmed = diagram.selected !== null && !diagram.neighbors.has(id);
  const Icon = ICONS[data.icon];
  return (
    <div
      className={cn(
        "w-[200px] rounded-xl border bg-white px-3 py-2.5 shadow-sm transition-opacity",
        selected ? "border-[#0D9488] ring-2 ring-[#0D9488]/30" : "border-slate-200",
        dimmed && "opacity-60",
      )}
    >
      <Handle id="in-left" type="target" position={Position.Left} className="!h-2 !w-2 !border-0 !bg-[#0D9488]" />
      <Handle id="out-left" type="source" position={Position.Left} style={{ top: "70%" }} className="!h-2 !w-2 !border-0 !bg-[#2563EB]" />
      <Handle id="out-right" type="source" position={Position.Right} className="!h-2 !w-2 !border-0 !bg-[#0D9488]" />
      <Handle id="in-right" type="target" position={Position.Right} style={{ top: "70%" }} className="!h-2 !w-2 !border-0 !bg-[#2563EB]" />
      <Handle id="in-top" type="target" position={Position.Top} className="!h-2 !w-2 !border-0 !bg-[#0D9488]" />
      <Handle id="out-bottom" type="source" position={Position.Bottom} className="!h-2 !w-2 !border-0 !bg-[#0D9488]" />
      <div className="flex items-start gap-2">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#0B192C] text-[#14B8A6]">
          <Icon className="h-4 w-4" aria-hidden />
        </span>
        <span>
          <span className="block text-sm font-semibold text-[#0B192C]">{data.title}</span>
          <span className="block text-xs text-slate-500">{data.subtitle}</span>
        </span>
      </div>
    </div>
  );
}

const nodeTypes = { campus: CampusNode };

function FrameDiagram() {
  const { fitView } = useReactFlow();
  useEffect(() => {
    const id = window.setTimeout(() => {
      void fitView({ padding: "8%" });
    }, 50);
    return () => window.clearTimeout(id);
  }, [fitView]);
  return null;
}

export function ArchitectureMap() {
  const { audience } = useAudience();
  const [nodes, , onNodesChange] = useNodesState<ArchNode>(ARCH_NODES);
  const [edges] = useEdgesState(ARCH_EDGES);
  const [selected, setSelected] = useState<string | null>("suite");
  const neighbors = useMemo(() => (selected ? neighborIds(selected) : new Set<string>()), [selected]);
  const detail = selected ? ARCH_DETAILS[selected] : null;
  const selectedNode = nodes.find((node) => node.id === selected);

  const styledEdges: Edge[] = edges.map((edge) => {
    const hot = selected !== null && (edge.source === selected || edge.target === selected);
    return {
      ...edge,
      animated: hot,
      labelStyle: { fill: "#475569", fontSize: 11, fontWeight: 600 },
      labelBgStyle: { fill: "#F4F7FB", fillOpacity: 0.9 },
      labelBgPadding: [6, 3] as [number, number],
      type: "smoothstep",
      style: {
        stroke: hot ? "#0D9488" : "#94A3B8",
        strokeWidth: hot ? 2.2 : 1.4,
        opacity: selected && !hot ? 0.25 : 1,
      },
    };
  });

  return (
    <div className="space-y-4">
      <p className="max-w-3xl text-sm leading-relaxed text-slate-600">
        {audience === "principal"
          ? "Click a box to see what it is for, what usually goes wrong, and what teachers should expect. The lines are the path from the district account to filtering and the classroom."
          : "Click a node to inspect the documented integration notes. Highlighted lines are the connections that node depends on. Rostering feeds Teacher. Devices reach GoGuardian through the extension or The GoGuardian App."}
      </p>
      <div className="grid gap-4 2xl:grid-cols-[minmax(0,1fr)_360px]">
        <DiagramContext.Provider value={{ selected, neighbors }}>
          <div className="h-[640px] overflow-hidden rounded-2xl border border-slate-200 bg-[#F8FAFC]">
            <ReactFlow
              nodes={nodes}
              edges={styledEdges}
              onNodesChange={onNodesChange}
              nodeTypes={nodeTypes}
              onNodeClick={(_, node) => setSelected(node.id)}
              onPaneClick={() => setSelected(null)}
              onInit={(instance) => {
                void instance.fitView({ padding: "8%" });
              }}
              fitView
              fitViewOptions={{ padding: "8%" }}
              minZoom={0.5}
              maxZoom={1.5}
              proOptions={{ hideAttribution: false }}
              nodesConnectable={false}
            >
              <FrameDiagram />
              <Background color="#CBD5E1" gap={18} />
              <Controls showInteractive={false} />
            </ReactFlow>
          </div>
        </DiagramContext.Provider>
        <aside className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          {detail && selectedNode ? (
            <FadeSwap id={`${selected}-${audience}`}>
              <p className="text-[11px] font-semibold tracking-[0.16em] text-[#0F766E] uppercase">Inspection</p>
              <h2 className="mt-1 text-lg font-semibold text-[#0B192C]">{selectedNode.data.title}</h2>
              <p className="text-sm text-slate-500">{selectedNode.data.subtitle}</p>
              <DetailBlock title="Purpose" body={detail.purpose[audience]} />
              <DetailList title="Key configuration" items={detail.configuration.map((item) => item[audience])} />
              <DetailList title="Documented integration notes" items={detail.notes.map((item) => item[audience])} />
              <DetailList title="Common failure points" items={detail.failures.map((item) => item[audience])} />
              <ul className="mt-4 space-y-1 text-sm">
                {detail.sources.map((source) => (
                  <li key={source.href}>
                    <a className="text-[#0F766E] hover:underline" href={source.href} target="_blank" rel="noreferrer">
                      {source.label}
                    </a>
                  </li>
                ))}
              </ul>
            </FadeSwap>
          ) : (
            <p className="text-sm text-slate-600">Select a node to read its purpose, configuration, and the failures that show up in the lab.</p>
          )}
        </aside>
      </div>
    </div>
  );
}

function DetailBlock({ title, body }: { title: string; body: string }) {
  return (
    <section className="mt-4">
      <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">{title}</h3>
      <p className="mt-1 text-sm leading-relaxed text-slate-700">{body}</p>
    </section>
  );
}

function DetailList({ title, items }: { title: string; items: string[] }) {
  return (
    <section className="mt-4">
      <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">{title}</h3>
      <ul className="mt-1 space-y-2">
        {items.map((item) => (
          <li key={item} className="text-sm leading-relaxed text-slate-700">
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}
