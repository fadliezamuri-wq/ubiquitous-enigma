import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { DoaHarian } from "./doa/DoaHarian";
import { FPS, H, JUMLAH, W } from "./doa/util";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <Composition id="DoaHarian" component={DoaHarian} durationInFrames={JUMLAH} fps={FPS} width={W} height={H} />
    </>
  );
};
