import { AerialLayer } from '../scene/AerialLayer.tsx';
import { PlanLayer } from '../scene/PlanLayer.tsx';
import { SceneLabels } from '../scene/SceneLabels.tsx';
import { SceneMark } from '../scene/SceneMark.tsx';
import { ringsOf } from '../scene/things.ts';
import { FrameLayer } from './FrameLayer.tsx';
import { LineLayer } from './LineLayer.tsx';
import { PlaceLayer } from './PlaceLayer.tsx';
import { RiderLayer } from './RiderLayer.tsx';
import { TileLayer } from './TileLayer.tsx';

import type { Sites, ViewId } from '../scene/views.ts';
import type { Camera, Size } from './camera.ts';
import type { Selection } from './InfoCard.tsx';
import type { Line, Place } from '@urbarium/data';
import type { Scene } from '@urbarium/scene';

export interface MapContent {
    view: Exclude<ViewId, 'schraeg' | 'wirtschaft'>;
    sites: Sites;
    /** Undefined until it is loaded, and on the map, which does not need it. */
    scene: Scene | undefined;
    places: readonly Place[];
    lines: readonly Line[];
    selected: Selection | undefined;
    /** The ground is estimated, so it goes when only attested things are shown. */
    showGround: boolean;
    onSelect: (selection: Selection) => void;
}

interface MapLayersProps extends MapContent {
    camera: Camera;
    size: Size;
}

function SceneLayers({ view, sites, scene, selected, camera, size }: MapLayersProps) {
    const mark = scene && (
        <SceneMark
            camera={camera}
            rings={ringsOf(scene, selected)}
        />
    );
    if (view === 'plan') {
        return (
            scene && (
                <>
                    {mark}
                    <PlanLayer
                        camera={camera}
                        scene={scene}
                    />
                </>
            )
        );
    }
    return (
        <>
            <AerialLayer
                camera={camera}
                sites={sites}
                size={size}
            />
            {mark}
            {scene && (
                <SceneLabels
                    camera={camera}
                    scene={scene}
                />
            )}
        </>
    );
}

/** What lies on the ground in each view, from below to above. */
export function MapLayers(props: MapLayersProps) {
    const { view, camera, size, places, lines, selected, showGround, onSelect } = props;
    if (view !== 'karte') return <SceneLayers {...props} />;
    return (
        <>
            {showGround && (
                <TileLayer
                    camera={camera}
                    size={size}
                />
            )}
            <LineLayer
                camera={camera}
                lines={lines}
                selected={selected?.kind === 'line' ? selected.id : undefined}
            />
            <RiderLayer
                camera={camera}
                lines={lines}
            />
            <FrameLayer camera={camera} />
            <PlaceLayer
                camera={camera}
                onSelect={id => onSelect({ kind: 'place', id })}
                places={places}
                selected={selected?.kind === 'place' ? selected.id : undefined}
            />
        </>
    );
}
