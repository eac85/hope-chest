import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { useNavigate } from "react-router-dom";
import { FabricSwatch } from "../components/FabricSwatch";
import { PageTitle, SectionTitle } from "../components/PageTitle";
import { Button } from "../components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { formatYards, longestPiece, totalYards } from "../lib/format";
import { useStore } from "../store";
import type { CanvasItem, Fabric, Pattern } from "../types";

const PIECE_WIDTH = 168;
const PIECE_HEIGHT = 168;

type PaletteDrag = {
  kind: CanvasItem["kind"];
  refId: string;
  x: number;
  y: number;
  startX: number;
  startY: number;
};

type MoveDrag = {
  id: string;
  offsetX: number;
  offsetY: number;
};

export function PlanPage() {
  const store = useStore();
  const navigate = useNavigate();
  const canvasRef = useRef<HTMLDivElement>(null);
  const [paletteDrag, setPaletteDrag] = useState<PaletteDrag | null>(null);
  const [moveDrag, setMoveDrag] = useState<MoveDrag | null>(null);
  const [draft, setDraft] = useState<CanvasItem[] | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });

  const items = (draft ?? store.canvas).map((item) => {
    if (!canvasSize.width || !canvasSize.height) return item;
    return {
      ...item,
      x: clamp(item.x, 8, Math.max(8, canvasSize.width - PIECE_WIDTH - 8)),
      y: clamp(item.y, 8, Math.max(8, canvasSize.height - PIECE_HEIGHT - 8)),
    };
  });
  const fabricsOnCanvas = items
    .filter((item) => item.kind === "fabric")
    .map((item) => store.fabrics.find((fabric) => fabric.id === item.refId))
    .filter((fabric): fabric is Fabric => Boolean(fabric));
  const patternsOnCanvas = items
    .filter((item) => item.kind === "pattern")
    .map((item) => store.patterns.find((pattern) => pattern.id === item.refId))
    .filter((pattern): pattern is Pattern => Boolean(pattern));

  useEffect(() => {
    const node = canvasRef.current;
    if (!node) return;
    const update = () => {
      setCanvasSize({ width: node.clientWidth, height: node.clientHeight });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const pairings = useMemo(() => {
    return patternsOnCanvas.flatMap((pattern) =>
      fabricsOnCanvas.map((fabric) => ({
        pattern,
        fabric,
        fits: patternFits(fabric, pattern),
      })),
    );
  }, [fabricsOnCanvas, patternsOnCanvas]);

  function canvasPoint(clientX: number, clientY: number) {
    const box = canvasRef.current?.getBoundingClientRect();
    if (!box) return null;
    return {
      x: clamp(clientX - box.left - PIECE_WIDTH / 2, 8, Math.max(8, box.width - PIECE_WIDTH - 8)),
      y: clamp(clientY - box.top - 24, 8, Math.max(8, box.height - PIECE_HEIGHT - 8)),
      inside:
        clientX >= box.left &&
        clientX <= box.right &&
        clientY >= box.top &&
        clientY <= box.bottom,
    };
  }

  function startPaletteDrag(
    event: PointerEvent<HTMLButtonElement>,
    kind: CanvasItem["kind"],
    refId: string,
  ) {
    event.currentTarget.setPointerCapture(event.pointerId);
    setPaletteDrag({
      kind,
      refId,
      x: event.clientX,
      y: event.clientY,
      startX: event.clientX,
      startY: event.clientY,
    });
  }

  function movePaletteDrag(event: PointerEvent<HTMLButtonElement>) {
    if (!paletteDrag) return;
    setPaletteDrag({ ...paletteDrag, x: event.clientX, y: event.clientY });
  }

  async function endPaletteDrag(event: PointerEvent<HTMLButtonElement>) {
    if (!paletteDrag) return;
    const moved = Math.hypot(event.clientX - paletteDrag.startX, event.clientY - paletteDrag.startY);
    if (moved < 8) {
      try {
        await addFromPalette(paletteDrag.kind, paletteDrag.refId);
      } catch {
        setPaletteDrag(null);
        return;
      }
      setPaletteDrag(null);
      return;
    }
    const point = canvasPoint(event.clientX, event.clientY);
    if (point?.inside) {
      try {
        const item = await store.addCanvasItem(paletteDrag.kind, paletteDrag.refId, point.x, point.y);
        setSelectedId(item.id);
      } catch {
        setPaletteDrag(null);
        return;
      }
    }
    setPaletteDrag(null);
  }

  async function addFromPalette(kind: CanvasItem["kind"], refId: string) {
    const offset = (store.canvas.length % 5) * 18;
    try {
      const item = await store.addCanvasItem(kind, refId, 24 + offset, 24 + offset);
      setSelectedId(item.id);
    } catch {
      return;
    }
  }

  function startMove(event: PointerEvent<HTMLDivElement>, item: CanvasItem) {
    event.currentTarget.setPointerCapture(event.pointerId);
    const box = event.currentTarget.getBoundingClientRect();
    setSelectedId(item.id);
    setMoveDrag({
      id: item.id,
      offsetX: event.clientX - box.left,
      offsetY: event.clientY - box.top,
    });
    setDraft(store.canvas);
  }

  function movePiece(event: PointerEvent<HTMLDivElement>) {
    if (!moveDrag || !draft) return;
    const box = canvasRef.current?.getBoundingClientRect();
    if (!box) return;
    const x = clamp(event.clientX - box.left - moveDrag.offsetX, 8, Math.max(8, box.width - PIECE_WIDTH - 8));
    const y = clamp(event.clientY - box.top - moveDrag.offsetY, 8, Math.max(8, box.height - PIECE_HEIGHT - 8));
    setDraft(draft.map((item) => (item.id === moveDrag.id ? { ...item, x, y } : item)));
  }

  function endMove() {
    if (!moveDrag || !draft) return;
    const moved = draft.find((item) => item.id === moveDrag.id);
    if (moved) store.moveCanvasItem(moved.id, moved.x, moved.y);
    setMoveDrag(null);
    setDraft(null);
  }

  async function makePair(fabric: Fabric, pattern: Pattern) {
    try {
      const project = await store.addProject(`${fabric.name} ${pattern.name.toLowerCase()}`, {
        fabricId: fabric.id,
        patternId: pattern.id,
        yardsNeeded: pattern.yardage,
        stage: "Planning",
      });
      navigate(`/projects/${project.id}`);
    } catch {
      return;
    }
  }

  const ghostFabric =
    paletteDrag?.kind === "fabric"
      ? store.fabrics.find((fabric) => fabric.id === paletteDrag.refId)
      : null;
  const ghostPattern =
    paletteDrag?.kind === "pattern"
      ? store.patterns.find((pattern) => pattern.id === paletteDrag.refId)
      : null;

  return (
    <>
      <PageTitle>What should I make?</PageTitle>
      <p className="plan-lead">Pull a swatch or a pattern onto the table, then see what fits.</p>
      <div className="plan-layout">
        <aside className="plan-palette">
          <SectionTitle>Swatches</SectionTitle>
          <div className="plan-tray">
            {store.fabrics.map((fabric) => (
              <button
                key={fabric.id}
                type="button"
                className="plan-chip"
                onPointerDown={(event) => startPaletteDrag(event, "fabric", fabric.id)}
                onPointerMove={movePaletteDrag}
                onPointerUp={endPaletteDrag}
                onPointerCancel={() => setPaletteDrag(null)}
              >
                <FabricSwatch fabric={fabric} className="plan-chip-swatch" />
                <span>{fabric.name}</span>
              </button>
            ))}
          </div>
          <SectionTitle>Patterns</SectionTitle>
          <div className="plan-tray">
            {store.patterns.map((pattern) => (
              <button
                key={pattern.id}
                type="button"
                className="plan-chip plan-chip-pattern"
                onPointerDown={(event) => startPaletteDrag(event, "pattern", pattern.id)}
                onPointerMove={movePaletteDrag}
                onPointerUp={endPaletteDrag}
                onPointerCancel={() => setPaletteDrag(null)}
              >
                <strong>{pattern.name}</strong>
                <span>
                  {formatYards(pattern.yardage)} yd, {pattern.widthIn} in
                </span>
              </button>
            ))}
          </div>
        </aside>

        <div className="plan-stage">
          <div
            ref={canvasRef}
            className={`plan-canvas${paletteDrag ? " is-ready" : ""}`}
            tabIndex={0}
          >
            {items.length === 0 ? (
              <p className="plan-empty">Drop swatches and patterns here.</p>
            ) : null}
            {items.map((item) => {
              const fabric = item.kind === "fabric" ? store.fabrics.find((entry) => entry.id === item.refId) : null;
              const pattern = item.kind === "pattern" ? store.patterns.find((entry) => entry.id === item.refId) : null;
              if (!fabric && !pattern) return null;
              return (
                <div
                  key={item.id}
                  className={`plan-piece${selectedId === item.id ? " is-selected" : ""}`}
                  style={{ left: item.x, top: item.y }}
                  onPointerDown={(event) => startMove(event, item)}
                  onPointerMove={movePiece}
                  onPointerUp={endMove}
                  onPointerCancel={endMove}
                >
                  {fabric ? (
                    <Card size="sm" className="bg-secondary-background overflow-hidden pt-0">
                      <FabricSwatch fabric={fabric} className="plan-piece-swatch" />
                      <CardHeader>
                        <CardTitle>{fabric.name}</CardTitle>
                        <CardDescription>{formatYards(totalYards(fabric.pieces))} yd free</CardDescription>
                      </CardHeader>
                    </Card>
                  ) : null}
                  {pattern ? (
                    <Card size="sm" className="bg-secondary-background">
                      <CardHeader>
                        <CardTitle>{pattern.name}</CardTitle>
                        <CardDescription>
                          {formatYards(pattern.yardage)} yd, {pattern.widthIn} in, {pattern.kind}
                        </CardDescription>
                      </CardHeader>
                    </Card>
                  ) : null}
                  {selectedId === item.id ? (
                    <Button
                      type="button"
                      size="xs"
                      variant="neutral"
                      className="plan-remove"
                      onPointerDown={(event) => event.stopPropagation()}
                      onClick={() => {
                        store.removeCanvasItem(item.id);
                        setSelectedId(null);
                      }}
                    >
                      Take off
                    </Button>
                  ) : null}
                </div>
              );
            })}
          </div>

          <div className="stack">
            <SectionTitle>What fits</SectionTitle>
            {pairings.length === 0 ? (
              <p className="muted">Put at least one swatch and one pattern on the table.</p>
            ) : (
              pairings.map(({ fabric, pattern, fits }) => (
                <Card key={`${fabric.id}-${pattern.id}`} size="sm" className="bg-secondary-background">
                  <CardHeader>
                    <CardTitle>
                      {pattern.name} in {fabric.name}
                    </CardTitle>
                    <CardDescription>
                      {fits
                        ? `${formatYards(pattern.yardage)} yd of ${fabric.name.toLowerCase()} will work.`
                        : unfitReason(fabric, pattern)}
                    </CardDescription>
                  </CardHeader>
                  {fits ? (
                    <div className="px-(--card-spacing)">
                      <Button type="button" size="sm" onClick={() => makePair(fabric, pattern)}>
                        Make this
                      </Button>
                    </div>
                  ) : null}
                </Card>
              ))
            )}
          </div>
        </div>
      </div>

      {paletteDrag && (ghostFabric || ghostPattern) ? (
        <div className="plan-ghost" style={{ left: paletteDrag.x, top: paletteDrag.y }}>
          {ghostFabric ? (
            <>
              <FabricSwatch fabric={ghostFabric} className="plan-chip-swatch" />
              <span>{ghostFabric.name}</span>
            </>
          ) : null}
          {ghostPattern ? <strong>{ghostPattern.name}</strong> : null}
        </div>
      ) : null}
    </>
  );
}

function patternFits(fabric: Fabric, pattern: Pattern) {
  return (
    pattern.kind === fabric.kind &&
    pattern.widthIn <= fabric.widthIn &&
    pattern.yardage <= longestPiece(fabric.pieces)
  );
}

function unfitReason(fabric: Fabric, pattern: Pattern) {
  if (pattern.kind !== fabric.kind) return `${pattern.name} wants ${pattern.kind} cloth.`;
  if (pattern.widthIn > fabric.widthIn) {
    return `${fabric.name} is ${fabric.widthIn} in wide, and ${pattern.name} needs ${pattern.widthIn} in.`;
  }
  return `${fabric.name} does not have a ${formatYards(pattern.yardage)} yd piece.`;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}
