import { BaseEdge, type EdgeProps, getBezierPath } from '@xyflow/react';

export const DoubleEdge = ({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    style = {},
    markerEnd,
}: EdgeProps) => {
    const [edgePath] = getBezierPath({
        sourceX,
        sourceY,
        sourcePosition,
        targetX,
        targetY,
        targetPosition,
    });

    return (
        <>
            <BaseEdge path={edgePath} style={{ ...style, strokeWidth: 4, stroke: 'transparent' }} />
            <BaseEdge path={edgePath} style={{ ...style, strokeWidth: 1, transform: 'translate(2px, 2px)' }} markerEnd={markerEnd} />
            <BaseEdge path={edgePath} style={{ ...style, strokeWidth: 1, transform: 'translate(-2px, -2px)' }} />
        </>
    );
};
