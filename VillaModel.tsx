import type { ProjectConfig, TimeOfDay } from '@/types';
import { VillaArchitecture } from './VillaArchitecture';
import { SiteEnvironment } from './SiteEnvironment';
import { useVillaMaterials } from './materials';
import { NordModel } from './models/NordModel';
import { VistaModel } from './models/VistaModel';
import { AuraModel } from './models/AuraModel';

interface VillaModelProps {
  config: ProjectConfig;
  timeOfDay: TimeOfDay;
  active: boolean;
  mode: 'island' | 'landscape';
  projectId?: string;
}

export function VillaModel({ config, timeOfDay, active, mode, projectId = 'monolith-01' }: VillaModelProps) {
  const materials = useVillaMaterials(config, timeOfDay);

  return (
    <group>
      {projectId !== 'monolith-01' && (
        <mesh position={[0, 0.01, 1.5]} rotation={[-Math.PI / 2, 0, 0]} material={materials.shadow}>
          <planeGeometry args={[30, 24]} />
        </mesh>
      )}
      {projectId === 'monolith-01' && (
        <VillaArchitecture m={materials} config={config} timeOfDay={timeOfDay} />
      )}
      {projectId === 'nord-02' && <NordModel m={materials} config={config} />}
      {projectId === 'vista-03' && <VistaModel m={materials} config={config} />}
      {projectId === 'aura-04' && <AuraModel m={materials} config={config} />}

      <SiteEnvironment
        m={materials}
        config={config}
        timeOfDay={timeOfDay}
        active={active}
        mode={mode}
        projectId={projectId}
      />
    </group>
  );
}
