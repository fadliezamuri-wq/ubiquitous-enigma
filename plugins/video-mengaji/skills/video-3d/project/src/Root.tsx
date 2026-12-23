import React from 'react';
import {Composition} from 'remotion';
import {Sujud} from './Sujud';
import {Kapal} from './Kapal';
import {Insaf} from './Insaf';
import data from '../public/data.json';
import insaf from '../public/insaf.json';
const N = Math.ceil(((data as any).dur ?? 38) * 30);
export const Root: React.FC = () => (
  <>
    <Composition id="Sujud" component={Sujud} durationInFrames={N} fps={30} width={1080} height={1920} />
    <Composition id="Kapal" component={Kapal} durationInFrames={N} fps={30} width={1080} height={1920} />
    <Composition id="Insaf" component={Insaf} durationInFrames={Math.ceil(((insaf as any).dur ?? 76.75) * 30)} fps={30} width={1080} height={1920} />
  </>
);
