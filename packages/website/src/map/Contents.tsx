import { EconomyPanel } from '../economy/EconomyPanel.tsx';
import { ScenePanel } from '../scene/ScenePanel.tsx';
import { isSceneView } from '../scene/views.ts';
import { StatisticsPanel } from '../statistics/StatisticsPanel.tsx';
import { AttestedSwitch } from './AttestedSwitch.tsx';
import { Entries } from './Entries.tsx';
import { LayerSwitches } from './LayerSwitches.tsx';
import { Notes } from './Notes.tsx';

import type { ViewId } from '../scene/views.ts';
import type { Directory } from './directory.ts';
import type { MapAppProps, VillageSite } from './MapApp.tsx';
import type { useSelection } from './useSelection.ts';
import type { Scene } from '@urbarium/scene';

interface ContentsProps extends MapAppProps {
    view: ViewId;
    site: VillageSite;
    scene: Scene | undefined;
    hasFailed: boolean;
    directory: Directory;
    map: ReturnType<typeof useSelection>;
}

/** What the map is, what it shows and everything one can open from a list. */
export function Contents(props: ContentsProps) {
    const { view, scene, hasFailed, directory, map } = props;
    const { landUse, places, lines, corrections, sources, methods } = props;
    const isMap = view === 'karte';
    return (
        <>
            <h1>urbarium</h1>
            <p>Wie es 1303 gewesen sein könnte, mit Belegen von 1250 bis 1350.</p>
            {view === 'wirtschaft' && <EconomyPanel />}
            {view === 'statistik' && (
                <StatisticsPanel
                    almanac={props.almanac}
                    onSelect={map.open}
                />
            )}
            {isSceneView(view) && (
                <ScenePanel
                    hasFailed={hasFailed}
                    onGo={map.goTo}
                    onSelect={map.open}
                    almanac={props.almanac}
                    scene={scene}
                    sources={sources}
                    attestedOnly={map.attestedOnly}
                    onToggleAttested={map.toggleAttested}
                    view={view}
                    witnesses={props.site.witnesses}
                />
            )}
            {isMap && (
                <>
                    <Entries
                        directory={directory}
                        lines={lines}
                        places={places}
                        residents={map.attestedOnly ? [] : props.residents}
                        sites={props.sites}
                    >
                        <LayerSwitches
                            hidden={map.hidden}
                            lines={lines}
                            onToggle={map.toggleLayer}
                        />
                        <AttestedSwitch
                            checked={map.attestedOnly}
                            lines={lines}
                            onToggle={map.toggleAttested}
                            places={places}
                        />
                    </Entries>
                    <Notes
                        corrections={corrections}
                        methods={methods}
                        landUse={landUse}
                        sources={sources}
                    />
                </>
            )}
        </>
    );
}
